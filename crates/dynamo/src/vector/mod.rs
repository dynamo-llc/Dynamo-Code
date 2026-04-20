use anyhow::Result;
use serde_json::Value;
use std::collections::HashMap;
use std::fmt;
use std::path::Path;

use crate::agents::extension::ExtensionConfig;
use crate::agents::types::RetryConfig;
use crate::vector::read_vector_file_content::read_vector_file;
use crate::vector::yaml_format_utils::reformat_fields_with_multiline_values;
use crate::utils::contains_unicode_tags;
use serde::de::Deserializer;
use serde::{Deserialize, Serialize};
use utoipa::ToSchema;

pub mod build_vector;
pub mod local_vectors;
pub mod read_vector_file_content;
mod vector_extension_adapter;
pub mod template_vector;
pub mod validate_vector;
pub mod yaml_format_utils;

pub const BUILT_IN_VECTOR_DIR_PARAM: &str = "vector_dir";
pub const VECTOR_FILE_EXTENSIONS: &[&str] = &["yaml", "json"];

fn default_version() -> String {
    "1.0.0".to_string()
}

/// Strips location information (e.g., "at line X column Y") from error messages
/// to make them more user-friendly for UI display.
pub fn strip_error_location(error_msg: &str) -> String {
    error_msg
        .split(" at line")
        .next()
        .unwrap_or_default()
        .to_string()
}

#[derive(Serialize, Deserialize, Debug, Clone, ToSchema)]
pub struct Vector {
    // Required fields
    #[serde(default = "default_version")]
    pub version: String, // version of the file format, sem ver

    pub title: String, // short title of the vector

    pub description: String, // a longer description of the vector

    // Optional fields
    // Note: at least one of instructions or prompt need to be set
    #[serde(skip_serializing_if = "Option::is_none")]
    pub instructions: Option<String>, // the instructions for the model

    #[serde(skip_serializing_if = "Option::is_none")]
    pub prompt: Option<String>, // the prompt to start the session with

    #[serde(
        skip_serializing_if = "Option::is_none",
        default,
        deserialize_with = "vector_extension_adapter::deserialize_vector_extensions"
    )]
    pub extensions: Option<Vec<ExtensionConfig>>, // a list of extensions to enable

    #[serde(skip_serializing_if = "Option::is_none")]
    pub settings: Option<Settings>, // settings for the vector

    #[serde(skip_serializing_if = "Option::is_none")]
    pub activities: Option<Vec<String>>, // the activity pills that show up when loading the

    #[serde(skip_serializing_if = "Option::is_none")]
    pub author: Option<Author>, // any additional author information

    #[serde(skip_serializing_if = "Option::is_none")]
    pub parameters: Option<Vec<VectorParameter>>, // any additional parameters for the vector

    #[serde(skip_serializing_if = "Option::is_none")]
    pub response: Option<Response>, // response configuration including JSON schema

    #[serde(skip_serializing_if = "Option::is_none")]
    pub sub_vectors: Option<Vec<Subvector>>, // sub-vectors for the vector

    #[serde(skip_serializing_if = "Option::is_none")]
    pub retry: Option<RetryConfig>,
}

#[derive(Serialize, Deserialize, Debug, Clone, ToSchema)]
pub struct Author {
    #[serde(skip_serializing_if = "Option::is_none")]
    pub contact: Option<String>, // creator/contact information of the vector

    #[serde(skip_serializing_if = "Option::is_none")]
    pub metadata: Option<String>, // any additional metadata for the author
}

#[derive(Serialize, Deserialize, Debug, Clone, ToSchema)]
pub struct Settings {
    #[serde(skip_serializing_if = "Option::is_none")]
    pub dynamo_provider: Option<String>,

    #[serde(skip_serializing_if = "Option::is_none")]
    pub dynamo_model: Option<String>,

    #[serde(skip_serializing_if = "Option::is_none")]
    pub temperature: Option<f32>,

    #[serde(skip_serializing_if = "Option::is_none")]
    pub max_turns: Option<usize>,
}

#[derive(Serialize, Deserialize, Debug, Clone, ToSchema)]
pub struct Response {
    #[serde(skip_serializing_if = "Option::is_none")]
    pub json_schema: Option<serde_json::Value>,
}

#[derive(Serialize, Deserialize, Debug, Clone, ToSchema)]
pub struct Subvector {
    pub name: String,
    pub path: String,
    #[serde(default, deserialize_with = "deserialize_value_map_as_string")]
    pub values: Option<HashMap<String, String>>,
    #[serde(default)]
    pub sequential_when_repeated: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub description: Option<String>,
}

fn deserialize_value_map_as_string<'de, D>(
    deserializer: D,
) -> Result<Option<HashMap<String, String>>, D::Error>
where
    D: Deserializer<'de>,
{
    // First, try to deserialize a map of values
    let opt_raw: Option<HashMap<String, Value>> = Option::deserialize(deserializer)?;

    match opt_raw {
        Some(raw_map) => {
            let mut result = HashMap::new();
            for (k, v) in raw_map {
                let s = match v {
                    Value::String(s) => s,
                    _ => serde_json::to_string(&v).map_err(serde::de::Error::custom)?,
                };
                result.insert(k, s);
            }
            Ok(Some(result))
        }
        None => Ok(None),
    }
}

#[derive(Serialize, Deserialize, Debug, Clone, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum VectorParameterRequirement {
    Required,
    Optional,
    UserPrompt,
}

impl fmt::Display for VectorParameterRequirement {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(
            f,
            "{}",
            serde_json::to_string(self).unwrap().trim_matches('"')
        )
    }
}

#[derive(Serialize, Deserialize, Debug, Clone, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum VectorParameterInputType {
    String,
    Number,
    Boolean,
    Date,
    /// File parameter that imports content from a file path.
    /// Cannot have default values to prevent importing sensitive user files.
    File,
    Select,
}

impl fmt::Display for VectorParameterInputType {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(
            f,
            "{}",
            serde_json::to_string(self).unwrap().trim_matches('"')
        )
    }
}

#[derive(Serialize, Deserialize, Debug, Clone, ToSchema)]
pub struct VectorParameter {
    pub key: String,
    pub input_type: VectorParameterInputType,
    pub requirement: VectorParameterRequirement,
    pub description: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub default: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub options: Option<Vec<String>>,
}

/// Builder for creating vector instances
pub struct VectorBuilder {
    // Required fields with default values
    version: String,
    title: Option<String>,
    description: Option<String>,
    instructions: Option<String>,

    // Optional fields
    prompt: Option<String>,
    extensions: Option<Vec<ExtensionConfig>>,
    settings: Option<Settings>,
    activities: Option<Vec<String>>,
    author: Option<Author>,
    parameters: Option<Vec<VectorParameter>>,
    response: Option<Response>,
    sub_vectors: Option<Vec<Subvector>>,
    retry: Option<RetryConfig>,
}

impl Vector {
    /// When a vector has the old builtin developer extension but not analyze, auto-inject analyze.
    fn ensure_analyze_for_developer(&mut self) {
        let has_builtin_developer = self.extensions.as_ref().is_some_and(|exts| {
            exts.iter()
                .any(|e| matches!(e, ExtensionConfig::Builtin { name, .. } if name == "developer"))
        });
        let has_analyze = self
            .extensions
            .as_ref()
            .is_some_and(|exts| exts.iter().any(|e| e.name() == "analyze"));

        if has_builtin_developer && !has_analyze {
            let analyze = ExtensionConfig::Platform {
                name: "analyze".to_string(),
                description: String::new(),
                display_name: None,
                bundled: None,
                available_tools: vec![],
            };
            if let Some(exts) = &mut self.extensions {
                exts.push(analyze);
            }
        }
    }

    fn ensure_summon_for_subvectors(&mut self) {
        if self.sub_vectors.is_none() {
            return;
        }
        let summon = ExtensionConfig::Platform {
            name: "summon".to_string(),
            description: String::new(),
            display_name: None,
            bundled: None,
            available_tools: vec![],
        };
        match &mut self.extensions {
            Some(exts) if !exts.iter().any(|e| e.name() == "summon") => exts.push(summon),
            None => self.extensions = Some(vec![summon]),
            _ => {}
        }
    }

    /// Returns true if harmful content is detected in instructions, prompt, or activities fields
    pub fn check_for_security_warnings(&self) -> bool {
        if [self.instructions.as_deref(), self.prompt.as_deref()]
            .iter()
            .flatten()
            .any(|&field| contains_unicode_tags(field))
        {
            return true;
        }

        if let Some(activities) = &self.activities {
            return activities
                .iter()
                .any(|activity| contains_unicode_tags(activity));
        }

        false
    }

    pub fn to_yaml(&self) -> Result<String> {
        let vector_yaml = serde_yaml::to_string(self)
            .map_err(|err| anyhow::anyhow!("Failed to serialize vector: {}", err))?;
        let formatted_vector_yaml =
            reformat_fields_with_multiline_values(&vector_yaml, &["prompt", "instructions"]);
        Ok(formatted_vector_yaml)
    }

    pub fn builder() -> VectorBuilder {
        VectorBuilder {
            version: default_version(),
            title: None,
            description: None,
            instructions: None,
            prompt: None,
            extensions: None,
            settings: None,
            activities: None,
            author: None,
            parameters: None,
            response: None,
            sub_vectors: None,
            retry: None,
        }
    }

    pub fn from_file_path(file_path: &Path) -> Result<Self> {
        let file = read_vector_file(file_path)?;
        Self::from_content(&file.content)
    }

    pub fn from_content(content: &str) -> Result<Self> {
        let mut vector: Vector = match serde_yaml::from_str::<serde_yaml::Value>(content) {
            Ok(yaml_value) => {
                if let Some(nested_vector) = yaml_value.get("vector") {
                    serde_yaml::from_value(nested_vector.clone())
                        .map_err(|e| anyhow::anyhow!("{}", strip_error_location(&e.to_string())))?
                } else {
                    serde_yaml::from_str(content)
                        .map_err(|e| anyhow::anyhow!("{}", strip_error_location(&e.to_string())))?
                }
            }
            Err(_) => serde_yaml::from_str(content)
                .map_err(|e| anyhow::anyhow!("{}", strip_error_location(&e.to_string())))?,
        };

        vector.ensure_analyze_for_developer();
        vector.ensure_summon_for_subvectors();
        Ok(vector)
    }
}

impl VectorBuilder {
    pub fn version(mut self, version: impl Into<String>) -> Self {
        self.version = version.into();
        self
    }

    pub fn title(mut self, title: impl Into<String>) -> Self {
        self.title = Some(title.into());
        self
    }

    pub fn description(mut self, description: impl Into<String>) -> Self {
        self.description = Some(description.into());
        self
    }

    pub fn instructions(mut self, instructions: impl Into<String>) -> Self {
        self.instructions = Some(instructions.into());
        self
    }

    pub fn prompt(mut self, prompt: impl Into<String>) -> Self {
        self.prompt = Some(prompt.into());
        self
    }

    pub fn extensions(mut self, extensions: Vec<ExtensionConfig>) -> Self {
        self.extensions = Some(extensions);
        self
    }

    pub fn settings(mut self, settings: Settings) -> Self {
        self.settings = Some(settings);
        self
    }

    pub fn activities(mut self, activities: Vec<String>) -> Self {
        self.activities = Some(activities);
        self
    }

    pub fn author(mut self, author: Author) -> Self {
        self.author = Some(author);
        self
    }

    pub fn parameters(mut self, parameters: Vec<VectorParameter>) -> Self {
        self.parameters = Some(parameters);
        self
    }

    pub fn response(mut self, response: Response) -> Self {
        self.response = Some(response);
        self
    }

    pub fn sub_vectors(mut self, sub_vectors: Vec<Subvector>) -> Self {
        self.sub_vectors = Some(sub_vectors);
        self
    }

    pub fn retry(mut self, retry: RetryConfig) -> Self {
        self.retry = Some(retry);
        self
    }

    pub fn build(self) -> Result<Vector, &'static str> {
        let title = self.title.ok_or("Title is required")?;
        let description = self.description.ok_or("Description is required")?;

        if self.instructions.is_none() && self.prompt.is_none() {
            return Err("At least one of 'prompt' or 'instructions' is required");
        }

        Ok(Vector {
            version: self.version,
            title,
            description,
            instructions: self.instructions,
            prompt: self.prompt,
            extensions: self.extensions,
            settings: self.settings,
            activities: self.activities,
            author: self.author,
            parameters: self.parameters,
            response: self.response,
            sub_vectors: self.sub_vectors,
            retry: self.retry,
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_from_content_with_json() {
        let content = r#"{
            "version": "1.0.0",
            "title": "Test vector",
            "description": "A test vector",
            "prompt": "Test prompt",
            "instructions": "Test instructions",
            "extensions": [
                {
                    "type": "stdio",
                    "name": "test_extension",
                    "cmd": "test_cmd",
                    "args": ["arg1", "arg2"],
                    "timeout": 300,
                    "description": "Test extension"
                }
            ],
            "parameters": [
                {
                    "key": "test_param",
                    "input_type": "string",
                    "requirement": "required",
                    "description": "A test parameter"
                }
            ],
            "response": {
                "json_schema": {
                    "type": "object",
                    "properties": {
                        "name": {
                            "type": "string"
                        },
                        "age": {
                            "type": "number"
                        }
                    },
                    "required": ["name"]
                }
            },
            "sub_vectors": [
                {
                    "name": "test_sub_vector",
                    "path": "test_sub_vector.yaml",
                    "values": {
                        "sub_vector_param": "sub_vector_value"
                    }
                }
            ]
        }"#;

        let vector = Vector::from_content(content).unwrap();
        assert_eq!(vector.version, "1.0.0");
        assert_eq!(vector.title, "Test vector");
        assert_eq!(vector.description, "A test vector");
        assert_eq!(vector.instructions, Some("Test instructions".to_string()));
        assert_eq!(vector.prompt, Some("Test prompt".to_string()));

        assert!(vector.extensions.is_some());
        let extensions = vector.extensions.as_ref().unwrap();
        assert_eq!(extensions.len(), 2);
        assert!(extensions.iter().any(|e| e.name() == "test_extension"));
        assert!(extensions.iter().any(|e| e.name() == "summon"));

        assert!(vector.parameters.is_some());
        let parameters = vector.parameters.unwrap();
        assert_eq!(parameters.len(), 1);
        assert_eq!(parameters[0].key, "test_param");
        assert!(matches!(
            parameters[0].input_type,
            VectorParameterInputType::String
        ));
        assert!(matches!(
            parameters[0].requirement,
            VectorParameterRequirement::Required
        ));

        assert!(vector.response.is_some());
        let response = vector.response.unwrap();
        assert!(response.json_schema.is_some());
        let json_schema = response.json_schema.unwrap();
        assert_eq!(json_schema["type"], "object");
        assert!(json_schema["properties"].is_object());
        assert_eq!(json_schema["properties"]["name"]["type"], "string");
        assert_eq!(json_schema["properties"]["age"]["type"], "number");
        assert_eq!(json_schema["required"], serde_json::json!(["name"]));

        assert!(vector.sub_vectors.is_some());
        let sub_vectors = vector.sub_vectors.unwrap();
        assert_eq!(sub_vectors.len(), 1);
        assert_eq!(sub_vectors[0].name, "test_sub_vector");
        assert_eq!(sub_vectors[0].path, "test_sub_vector.yaml");
        assert_eq!(
            sub_vectors[0].values,
            Some(HashMap::from([(
                "sub_vector_param".to_string(),
                "sub_vector_value".to_string()
            )]))
        );
    }

    #[test]
    fn test_from_content_with_yaml() {
        let content = r#"version: 1.0.0
title: Test vector
description: A test vector
prompt: Test prompt
instructions: Test instructions
extensions:
  - type: stdio
    name: test_extension
    cmd: test_cmd
    args: [arg1, arg2]
    timeout: 300
    description: Test extension
parameters:
  - key: test_param
    input_type: string
    requirement: required
    description: A test parameter
response:
  json_schema:
    type: object
    properties:
      name:
        type: string
      age:
        type: number
    required:
      - name
sub_vectors:
  - name: test_sub_vector
    path: test_sub_vector.yaml
    values:
      sub_vector_param: sub_vector_value"#;

        let vector = Vector::from_content(content).unwrap();
        assert_eq!(vector.version, "1.0.0");
        assert_eq!(vector.title, "Test vector");
        assert_eq!(vector.description, "A test vector");
        assert_eq!(vector.instructions, Some("Test instructions".to_string()));
        assert_eq!(vector.prompt, Some("Test prompt".to_string()));

        assert!(vector.extensions.is_some());
        let extensions = vector.extensions.as_ref().unwrap();
        assert_eq!(extensions.len(), 2);
        assert!(extensions.iter().any(|e| e.name() == "test_extension"));
        assert!(extensions.iter().any(|e| e.name() == "summon"));

        assert!(vector.parameters.is_some());
        let parameters = vector.parameters.unwrap();
        assert_eq!(parameters.len(), 1);
        assert_eq!(parameters[0].key, "test_param");
        assert!(matches!(
            parameters[0].input_type,
            VectorParameterInputType::String
        ));
        assert!(matches!(
            parameters[0].requirement,
            VectorParameterRequirement::Required
        ));

        assert!(vector.response.is_some());
        let response = vector.response.unwrap();
        assert!(response.json_schema.is_some());
        let json_schema = response.json_schema.unwrap();
        assert_eq!(json_schema["type"], "object");
        assert!(json_schema["properties"].is_object());
        assert_eq!(json_schema["properties"]["name"]["type"], "string");
        assert_eq!(json_schema["properties"]["age"]["type"], "number");
        assert_eq!(json_schema["required"], serde_json::json!(["name"]));

        assert!(vector.sub_vectors.is_some());
        let sub_vectors = vector.sub_vectors.unwrap();
        assert_eq!(sub_vectors.len(), 1);
        assert_eq!(sub_vectors[0].name, "test_sub_vector");
        assert_eq!(sub_vectors[0].path, "test_sub_vector.yaml");
        assert_eq!(
            sub_vectors[0].values,
            Some(HashMap::from([(
                "sub_vector_param".to_string(),
                "sub_vector_value".to_string()
            )]))
        );
    }

    #[test]
    fn test_from_content_invalid_json() {
        let content = "{ invalid json }";

        let result = Vector::from_content(content);
        assert!(result.is_err());
    }

    #[test]
    fn test_from_content_missing_required_fields() {
        let content = r#"{
            "version": "1.0.0",
            "description": "A test vector"
        }"#;

        let result = Vector::from_content(content);
        assert!(result.is_err());
    }

    #[test]
    fn test_from_content_with_author() {
        let content = r#"{
            "version": "1.0.0",
            "title": "Test vector",
            "description": "A test vector",
            "instructions": "Test instructions",
            "author": {
                "contact": "test@example.com"
            }
        }"#;

        let vector = Vector::from_content(content).unwrap();

        assert!(vector.author.is_some());
        let author = vector.author.unwrap();
        assert_eq!(author.contact, Some("test@example.com".to_string()));
    }

    #[test]
    fn test_inline_python_extension() {
        let content = r#"{
            "version": "1.0.0",
            "title": "Test vector",
            "description": "A test vector",
            "instructions": "Test instructions",
            "extensions": [
                {
                    "type": "inline_python",
                    "name": "test_python",
                    "code": "print('hello world')",
                    "timeout": 300,
                    "description": "Test python extension",
                    "dependencies": ["numpy", "matplotlib"]
                }
            ]
        }"#;

        let vector = Vector::from_content(content).unwrap();

        assert!(vector.extensions.is_some());
        let extensions = vector.extensions.unwrap();
        assert_eq!(extensions.len(), 1);

        match &extensions[0] {
            ExtensionConfig::InlinePython {
                name,
                code,
                description,
                timeout,
                dependencies,
                ..
            } => {
                assert_eq!(name, "test_python");
                assert_eq!(code, "print('hello world')");
                assert_eq!(description, "Test python extension");
                assert_eq!(timeout, &Some(300));
                assert!(dependencies.is_some());
                let deps = dependencies.as_ref().unwrap();
                assert!(deps.contains(&"numpy".to_string()));
                assert!(deps.contains(&"matplotlib".to_string()));
            }
            _ => panic!("Expected InlinePython extension"),
        }
    }

    #[test]
    fn test_from_content_with_activities() {
        let content = r#"{
            "version": "1.0.0",
            "title": "Test vector",
            "description": "A test vector",
            "instructions": "Test instructions",
            "activities": ["activity1", "activity2"]
        }"#;

        let vector = Vector::from_content(content).unwrap();

        assert!(vector.activities.is_some());
        let activities = vector.activities.unwrap();
        assert_eq!(activities, vec!["activity1", "activity2"]);
    }

    #[test]
    fn test_from_content_with_nested_vector_yaml() {
        let content = r#"name: test_vector
vector:
  title: Nested vector Test
  description: A test vector with nested structure
  instructions: Test instructions for nested vector
  activities:
    - Test activity 1
    - Test activity 2
  prompt: Test prompt
  extensions: []
isGlobal: true"#;

        let vector = Vector::from_content(content).unwrap();
        assert_eq!(vector.title, "Nested vector Test");
        assert_eq!(vector.description, "A test vector with nested structure");
        assert_eq!(
            vector.instructions,
            Some("Test instructions for nested vector".to_string())
        );
        assert_eq!(vector.prompt, Some("Test prompt".to_string()));
        assert!(vector.activities.is_some());
        let activities = vector.activities.unwrap();
        assert_eq!(activities, vec!["Test activity 1", "Test activity 2"]);
        assert!(vector.extensions.is_some());
        let extensions = vector.extensions.unwrap();
        assert_eq!(extensions.len(), 0);
    }

    #[test]
    fn test_check_for_security_warnings() {
        let mut vector = Vector {
            version: "1.0.0".to_string(),
            title: "Test".to_string(),
            description: "Test".to_string(),
            instructions: Some("clean instructions".to_string()),
            prompt: Some("clean prompt".to_string()),
            extensions: None,
            settings: None,
            activities: Some(vec!["clean activity 1".to_string()]),
            author: None,
            parameters: None,
            response: None,
            sub_vectors: None,
            retry: None,
        };

        assert!(!vector.check_for_security_warnings());

        // Malicious activities
        vector.activities = Some(vec![
            "clean activity".to_string(),
            format!("malicious{}activity", '\u{E0041}'),
        ]);
        assert!(vector.check_for_security_warnings());

        // Malicious instructions
        vector.instructions = Some(format!("instructions{}", '\u{E0041}'));
        assert!(vector.check_for_security_warnings());

        // Malicious prompt
        vector.prompt = Some(format!("prompt{}", '\u{E0042}'));
        assert!(vector.check_for_security_warnings());
    }

    #[test]
    fn test_from_content_with_null_description() {
        let content = r#"{
            "version": "1.0.0",
            "title": "Test vector",
            "description": "A test vector",
            "instructions": "Test instructions",
            "extensions": [
                {
                    "type": "stdio",
                    "name": "test_extension",
                    "cmd": "test_cmd",
                    "args": [],
                    "timeout": 300,
                    "description": null
                }
            ]
        }"#;

        let vector = vector::from_content(content).unwrap();

        assert!(vector.extensions.is_some());
        let extensions = vector.extensions.unwrap();
        assert_eq!(extensions.len(), 1);

        if let ExtensionConfig::Stdio {
            name, description, ..
        } = &extensions[0]
        {
            assert_eq!(name, "test_extension");
            assert_eq!(description, "");
        } else {
            panic!("Expected Stdio extension");
        }
    }

    #[test]
    fn test_format_serde_error_removes_location() {
        let content = r#"{"version": "1.0.0"}"#;

        let result = vector::from_content(content);
        assert!(result.is_err());

        let error_msg = result.unwrap_err().to_string();
        assert_eq!(error_msg, "missing field `title`");
    }

    #[test]
    fn test_format_serde_error_missing_title() {
        let content = r#"{
            "version": "1.0.0",
            "description": "A test vector",
            "instructions": "Test instructions"
        }"#;

        let result = vector::from_content(content);
        assert!(result.is_err());

        let error_msg = result.unwrap_err().to_string();
        assert_eq!(error_msg, "missing field `title`");
    }

    #[test]
    fn test_format_serde_error_invalid_type() {
        let content = r#"{
            "version": "1.0.0",
            "title": "Test",
            "description": "Test",
            "instructions": "Test",
            "settings": {
                "temperature": "not_a_number"
            }
        }"#;

        let result = vector::from_content(content);
        assert!(result.is_err());

        let error_msg = result.unwrap_err().to_string();
        assert_eq!(
            error_msg,
            "settings.temperature: invalid type: string \"not_a_number\", expected f32"
        );
    }
}

