//! Ollama-specific response handling with XML tool call fallback.
//!
//! Some models running through Ollama (notably Qwen3-coder) output XML-style tool calls
//! when given many tools (6+), instead of using the native JSON tool_calls format.
//! This module wraps the standard OpenAI response parsing with XML fallback logic,
//! isolating this behavior to the Ollama provider only.
//!
//! Known affected models:
//! - qwen3-coder
//! - qwen3-coder-32b

use crate::conversation::message::{Message, MessageContent, ThinkingContent as Thinking};
use crate::providers::base::ProviderUsage;
use crate::providers::utils::is_valid_function_name;
use async_stream::try_stream;
use chrono;
use futures::Stream;
use regex::Regex;
use rmcp::model::{object, CallToolRequestParams, ErrorCode, ErrorData, Role};
use serde_json::{json, Value};
use std::borrow::Cow;
use uuid::Uuid;

pub use super::openai::{
    create_request, format_messages, format_tools, get_usage, validate_tool_schemas,
};

/// Parse XML-style tool calls from content (Supporting Qwen, Hermes, Nemotron, and GLM formats).
///
/// Supported Formats:
/// 1. Qwen/Ollama: `<function=name><parameter=key>value</parameter></function>`
/// 2. Hermes/Standard: `<tool_call>{"name": "...", "arguments": {...}}</tool_call>`
/// 3. Nemotron/GLM: `<tool_call name="...">...</tool_call>`
///
/// Returns a tuple of (prefix_text, tool_calls) where prefix_text is any text before the first tool tag.
pub fn parse_xml_tool_calls(content: &str) -> (Option<String>, Vec<MessageContent>) {
    let mut tool_calls = Vec::new();

    // Regex for different formats
    let function_re = Regex::new(r"<function=([^>]+)>([\s\S]*?)</function>").unwrap();
    let tool_call_tag_re = Regex::new(r"<tool_call>([\s\S]*?)</tool_call>").unwrap();
    let tool_call_attr_re = Regex::new(r#"<tool_call name="([^"]+)">([\s\S]*?)</tool_call>|<tool_call name=([^>]+)>([\s\S]*?)</tool_call>"#).unwrap();
    let param_re = Regex::new(r"<parameter=([^>]+)>([\s\S]*?)</parameter>|<([^>]+)>([\s\S]*?)</\3>").unwrap();

    // Find the first occurrence of any tool-related tag to determine prefix
    let first_tag_idx = [
        content.find("<function="),
        content.find("<tool_call>"),
        content.find("<tool_call name="),
    ]
    .iter()
    .filter_map(|&i| i)
    .min();

    let prefix = first_tag_idx
        .and_then(|idx| content.get(..idx))
        .map(|s| s.trim())
        .filter(|s| !s.is_empty())
        .map(|s| s.to_string());

    // 1. Parse Qwen Format
    for func_cap in function_re.captures_iter(content) {
        let function_name = func_cap[1].trim().to_string();
        let function_body = &func_cap[2];
        let arguments = parse_params(function_body, &param_re);
        add_tool_call(&mut tool_calls, function_name, arguments);
    }

    // 2. Parse Hermes/Standard JSON Format
    for cap in tool_call_tag_re.captures_iter(content) {
        let body = cap[1].trim();
        if let Ok(val) = serde_json::from_str::<Value>(body) {
            if let Some(name) = val.get("name").and_then(|v| v.as_str()) {
                let args = val.get("arguments").cloned().unwrap_or(json!({}));
                add_tool_call(&mut tool_calls, name.to_string(), args);
            }
        }
    }

    // 3. Parse Nemotron/GLM Attribute Format
    for cap in tool_call_attr_re.captures_iter(content) {
        let name = cap.get(1).or(cap.get(3)).map(|m| m.as_str().trim()).unwrap_or("");
        let body = cap.get(2).or(cap.get(4)).map(|m| m.as_str()).unwrap_or("");
        let arguments = if body.trim().starts_with('{') {
             serde_json::from_str::<Value>(body).unwrap_or(json!({}))
        } else {
             parse_params(body, &param_re)
        };
        add_tool_call(&mut tool_calls, name.to_string(), arguments);
    }

    (prefix, tool_calls)
}

fn parse_params(body: &str, param_re: &Regex) -> Value {
    let mut arguments = serde_json::Map::new();
    for param_cap in param_re.captures_iter(body) {
        let param_name = param_cap.get(1).or(param_cap.get(3)).map(|m| m.as_str().trim()).unwrap_or("");
        let param_value = param_cap.get(2).or(param_cap.get(4)).map(|m| m.as_str().trim()).unwrap_or("");
        if !param_name.is_empty() {
            arguments.insert(param_name.to_string(), serde_json::Value::String(param_value.to_string()));
        }
    }
    serde_json::Value::Object(arguments)
}

fn add_tool_call(tool_calls: &mut Vec<MessageContent>, name: String, arguments: Value) {
    let id = Uuid::new_v4().to_string();
    if is_valid_function_name(&name) {
        tool_calls.push(MessageContent::tool_request(
            id,
            Ok(CallToolRequestParams::new(name)
                .with_arguments(object(arguments))),
        ));
    } else {
        let error = ErrorData {
            code: ErrorCode::INVALID_REQUEST,
            message: Cow::from(format!(
                "The provided function name '{}' had invalid characters [a-zA-Z0-9_-]+",
                name
            )),
            data: None,
        };
        tool_calls.push(MessageContent::tool_request(id, Err(error)));
    }
}

/// Parse reasoning blocks from content (Supporting DeepSeek, Kimi, Phi, and Nemotron).
///
/// Formats: `<thought>`, `<thinking>`, `<think>`
pub fn parse_reasoning_blocks(content: &str) -> (Option<String>, Option<String>, Option<String>) {
    let thought_re = Regex::new(r"(?s)<thought>(.*?)</thought>|<thinking>(.*?)</thinking>|<think>(.*?)</think>").unwrap();

    if let Some(cap) = thought_re.captures(content) {
        let full_match = cap.get(0).unwrap();
        let thinking = cap.get(1).or(cap.get(2)).or(cap.get(3)).unwrap().as_str().trim().to_string();

        let prefix = content[..full_match.start()].trim();
        let suffix = content[full_match.end()..].trim();

        (
            if prefix.is_empty() { None } else { Some(prefix.to_string()) },
            if thinking.is_empty() { None } else { Some(thinking) },
            if suffix.is_empty() { None } else { Some(suffix.to_string()) },
        )
    } else {
        (Some(content.to_string()), None, None)
    }
}

/// Convert OpenAI's API response to internal Message format, with XML tool call fallback.
///
/// This wraps the standard OpenAI response parsing and adds XML fallback for models
/// like Qwen3-coder that output XML tool calls when given many tools.
pub fn response_to_message(response: &Value) -> anyhow::Result<Message> {
    let message = super::openai::response_to_message(response)?;

    let has_tool_requests = message
        .content
        .iter()
        .any(|c| matches!(c, MessageContent::ToolRequest(_)));

    if has_tool_requests {
        return Ok(message);
    }

    let original = response
        .get("choices")
        .and_then(|c| c.get(0))
        .and_then(|m| m.get("message"));

    if let Some(original) = original {
        if let Some(text) = original.get("content").and_then(|c| c.as_str()) {
            if text.contains("<function=") {
                let (prefix, xml_tool_calls) = parse_xml_tool_calls(text);
                if !xml_tool_calls.is_empty() {
                    let mut content = Vec::new();
                    if let Some(prefix_text) = prefix {
                        content.push(MessageContent::text(prefix_text));
                    }
                    content.extend(xml_tool_calls);

                    return Ok(Message::new(
                        Role::Assistant,
                        chrono::Utc::now().timestamp(),
                        content,
                    ));
                }
            }
        }
    }

    Ok(message)
}

/// Extract text content from a message's content items.
fn extract_text_from_message(message: &Message) -> String {
    message
        .content
        .iter()
        .filter_map(|c| {
            if let MessageContent::Text(text) = c {
                Some(text.text.as_str())
            } else {
                None
            }
        })
        .collect::<Vec<_>>()
        .join("")
}

/// Check if a message contains only text content (no tool requests/responses).
fn is_text_only_message(message: &Message) -> bool {
    message
        .content
        .iter()
        .all(|c| matches!(c, MessageContent::Text(_)))
}

/// Streaming message handler with XML tool call post-processing for Ollama.
///
/// This wraps the standard OpenAI streaming handler and post-processes messages
/// to detect and parse XML tool calls. When XML markers are detected in text
/// messages, it buffers them until the stream completes, then parses and emits
/// the tool calls.
///
/// This approach avoids exposing any internal types from openai.rs.
pub fn response_to_streaming_message_ollama<S>(
    stream: S,
) -> impl Stream<Item = anyhow::Result<(Option<Message>, Option<ProviderUsage>)>> + 'static
where
    S: Stream<Item = anyhow::Result<String>> + Unpin + Send + 'static,
{
    enum State {
        Text,
        MaybeTag(String),
        Thinking(String), // The matched tag
        MaybeEndTag(String, String), // (matched_start_tag, partial_end_tag)
    }

    try_stream! {
        use futures::StreamExt;

        let base_stream = super::openai::response_to_streaming_message(stream);
        let mut base_stream = std::pin::pin!(base_stream);

        let mut state = State::Text;
        let mut accumulated_text = String::new();
        let mut xml_detected = false;
        let mut last_usage: Option<ProviderUsage> = None;

        let start_tags = ["<thought>", "<thinking>", "<think>"];
        let end_tags = ["</thought>", "</thinking>", "</think>"];

        while let Some(result) = base_stream.next().await {
            let (message_opt, usage) = result?;

            if usage.is_some() {
                last_usage = usage.clone();
            }

            if let Some(message) = message_opt {
                if is_text_only_message(&message) {
                    let text = extract_text_from_message(&message);
                    
                    for c in text.chars() {
                        let current_state = state;
                        state = match current_state {
                            State::Text => {
                                if c == '<' {
                                    State::MaybeTag(String::from("<"))
                                } else {
                                    if !xml_detected {
                                        accumulated_text.push(c);
                                        if accumulated_text.contains("<function=") || accumulated_text.contains("<tool_call") {
                                            xml_detected = true;
                                        }
                                    }
                                    if !xml_detected {
                                        yield (Some(Message::new(Role::Assistant, chrono::Utc::now().timestamp(), vec![
                                            MessageContent::text(c.to_string())
                                        ])), usage.clone());
                                    }
                                    State::Text
                                }
                            }
                            State::MaybeTag(mut buffer) => {
                                buffer.push(c);
                                let mut start_tag_matched = None;
                                let mut starts_with_any = false;
                                for tag in start_tags {
                                    if tag == buffer {
                                        start_tag_matched = Some(tag.to_string());
                                        break;
                                    } else if tag.starts_with(buffer.as_str()) {
                                        starts_with_any = true;
                                    }
                                }

                                if let Some(tag) = start_tag_matched {
                                    yield (Some(Message::new(Role::Assistant, chrono::Utc::now().timestamp(), vec![
                                        MessageContent::Thinking(Thinking {
                                            thinking: String::new(),
                                            signature: String::new(),
                                        })
                                    ])), usage.clone());
                                    State::Thinking(tag)
                                } else if starts_with_any {
                                    State::MaybeTag(buffer)
                                } else {
                                    // Not a start tag, flush buffer as text
                                    for bc in buffer.chars() {
                                        yield (Some(Message::new(Role::Assistant, chrono::Utc::now().timestamp(), vec![
                                            MessageContent::text(bc.to_string())
                                        ])), usage.clone());
                                    }
                                    State::Text
                                }
                            }
                            State::Thinking(tag) => {
                                if c == '<' {
                                    State::MaybeEndTag(tag, String::from("<"))
                                } else {
                                    yield (Some(Message::new(Role::Assistant, chrono::Utc::now().timestamp(), vec![
                                        MessageContent::Thinking(Thinking {
                                            thinking: c.to_string(),
                                            signature: String::new(),
                                        })
                                    ])), usage.clone());
                                    State::Thinking(tag)
                                }
                            }
                            State::MaybeEndTag(start_tag, mut buffer) => {
                                buffer.push(c);
                                let mut fully_matched = false;
                                let mut matched = false;
                                for end_tag in end_tags {
                                    if end_tag == buffer {
                                        fully_matched = true;
                                        matched = true;
                                        break;
                                    } else if end_tag.starts_with(buffer.as_str()) {
                                        matched = true;
                                        break;
                                    }
                                }

                                if fully_matched {
                                    State::Text
                                } else if matched {
                                    State::MaybeEndTag(start_tag, buffer)
                                } else {
                                    // Not an end tag, flush buffer as thinking content
                                    for bc in buffer.chars() {
                                        yield (Some(Message::new(Role::Assistant, chrono::Utc::now().timestamp(), vec![
                                            MessageContent::Thinking(Thinking {
                                                thinking: bc.to_string(),
                                                signature: String::new(),
                                            })
                                        ])), usage.clone());
                                    }
                                    State::Thinking(start_tag)
                                }
                            }
                        };
                    }
                    continue;
                }

                yield (Some(message), usage);
            } else {
                yield (None, usage);
            }
        }

        // Final XML flush
        if xml_detected && !accumulated_text.is_empty() {
            let (prefix, xml_tool_calls) = parse_xml_tool_calls(&accumulated_text);
            let mut contents = Vec::new();
            if let Some(p) = prefix {
                contents.push(MessageContent::text(p));
            }
            contents.extend(xml_tool_calls);
            
            if !contents.is_empty() {
                yield (Some(Message::new(Role::Assistant, chrono::Utc::now().timestamp(), contents)), last_usage);
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn test_parse_xml_tool_calls_single() {
        let content = r#"<function=developer__text_editor>
<parameter=command>write</parameter>
<parameter=path>/tmp/test.txt</parameter>
<parameter=file_text>hello world</parameter>
</function>"#;

        let (prefix, tool_calls) = parse_xml_tool_calls(content);

        assert!(prefix.is_none(), "Should have no prefix");
        assert_eq!(tool_calls.len(), 1, "Should have 1 tool call");

        if let MessageContent::ToolRequest(request) = &tool_calls[0] {
            let tool_call = request.tool_call.as_ref().unwrap();
            assert_eq!(tool_call.name, "developer__text_editor");
            let args = tool_call.arguments.as_ref().unwrap();
            assert_eq!(args.get("command").unwrap(), "write");
            assert_eq!(args.get("path").unwrap(), "/tmp/test.txt");
            assert_eq!(args.get("file_text").unwrap(), "hello world");
        } else {
            panic!("Expected ToolRequest content");
        }
    }

    #[test]
    fn test_parse_xml_tool_calls_with_prefix() {
        let content = r#"I'll create the file for you.

<function=developer__text_editor>
<parameter=command>write</parameter>
<parameter=path>/tmp/test.txt</parameter>
</function>"#;

        let (prefix, tool_calls) = parse_xml_tool_calls(content);

        assert_eq!(
            prefix,
            Some("I'll create the file for you.".to_string()),
            "Should have prefix text"
        );
        assert_eq!(tool_calls.len(), 1, "Should have 1 tool call");
    }

    #[test]
    fn test_parse_xml_tool_calls_multiple() {
        let content = r#"<function=developer__shell>
<parameter=command>ls -la</parameter>
</function>
<function=developer__text_editor>
<parameter=command>view</parameter>
<parameter=path>/tmp/test.txt</parameter>
</function>"#;

        let (prefix, tool_calls) = parse_xml_tool_calls(content);

        assert!(prefix.is_none());
        assert_eq!(tool_calls.len(), 2, "Should have 2 tool calls");

        if let MessageContent::ToolRequest(request) = &tool_calls[0] {
            let tool_call = request.tool_call.as_ref().unwrap();
            assert_eq!(tool_call.name, "developer__shell");
        } else {
            panic!("Expected ToolRequest content");
        }

        if let MessageContent::ToolRequest(request) = &tool_calls[1] {
            let tool_call = request.tool_call.as_ref().unwrap();
            assert_eq!(tool_call.name, "developer__text_editor");
        } else {
            panic!("Expected ToolRequest content");
        }
    }

    #[test]
    fn test_parse_xml_tool_calls_no_match() {
        let content = "This is just regular text without any tool calls.";

        let (prefix, tool_calls) = parse_xml_tool_calls(content);

        assert!(prefix.is_none());
        assert!(tool_calls.is_empty(), "Should have no tool calls");
    }

    #[test]
    fn test_parse_xml_tool_calls_qwen_format() {
        // Test the exact format observed from Qwen3-coder via Ollama
        let content = r#"I'll create a file at /tmp/hello.txt with the content "hello".

<function=developer__text_editor>
<parameter=command>
write
</parameter>
<parameter=path>
/tmp/hello.txt
</parameter>
<parameter=file_text>
hello
</parameter>
</function>
</tool_call>"#;

        let (prefix, tool_calls) = parse_xml_tool_calls(content);

        assert!(prefix.is_some(), "Should have prefix");
        assert_eq!(tool_calls.len(), 1, "Should have 1 tool call");

        if let MessageContent::ToolRequest(request) = &tool_calls[0] {
            let tool_call = request.tool_call.as_ref().unwrap();
            assert_eq!(tool_call.name, "developer__text_editor");
            let args = tool_call.arguments.as_ref().unwrap();
            assert_eq!(args.get("command").unwrap(), "write");
            assert_eq!(args.get("path").unwrap(), "/tmp/hello.txt");
            assert_eq!(args.get("file_text").unwrap(), "hello");
        } else {
            panic!("Expected ToolRequest content");
        }
    }

    #[test]
    fn test_response_to_message_xml_fallback() -> anyhow::Result<()> {
        // Test that response_to_message falls back to XML parsing when no JSON tool_calls
        let response = json!({
            "choices": [{
                "message": {
                    "role": "assistant",
                    "content": "<function=developer__shell>\n<parameter=command>ls</parameter>\n</function>"
                }
            }]
        });

        let message = response_to_message(&response)?;

        assert_eq!(message.content.len(), 1);
        if let MessageContent::ToolRequest(request) = &message.content[0] {
            let tool_call = request.tool_call.as_ref().unwrap();
            assert_eq!(tool_call.name, "developer__shell");
        } else {
            panic!("Expected ToolRequest content from XML parsing");
        }

        Ok(())
    }

    #[test]
    fn test_response_to_message_prefers_json_over_xml() -> anyhow::Result<()> {
        // Test that JSON tool_calls take precedence over XML in content
        let response = json!({
            "choices": [{
                "message": {
                    "role": "assistant",
                    "content": "<function=wrong_tool>\n<parameter=x>y</parameter>\n</function>",
                    "tool_calls": [{
                        "id": "call_123",
                        "function": {
                            "name": "correct_tool",
                            "arguments": "{\"a\": \"b\"}"
                        }
                    }]
                }
            }]
        });

        let message = response_to_message(&response)?;

        // Should have both text (from content) and tool request (from tool_calls)
        // The XML in content should NOT be parsed since we have JSON tool_calls
        let tool_requests: Vec<_> = message
            .content
            .iter()
            .filter(|c| matches!(c, MessageContent::ToolRequest(_)))
            .collect();

        assert_eq!(tool_requests.len(), 1);
        if let MessageContent::ToolRequest(request) = tool_requests[0] {
            let tool_call = request.tool_call.as_ref().unwrap();
            assert_eq!(tool_call.name, "correct_tool");
        } else {
            panic!("Expected ToolRequest");
        }

        Ok(())
    }
}
