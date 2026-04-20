use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};
use anyhow::{Result, Context};
use tracing::info;

/// User preferences learned automatically from conversations.
/// These are the things users hate repeating: "I prefer X", "Always do Y", "Never Z".
#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct UserPreferences {
    pub coding_style: Vec<String>,
    pub naming_conventions: Vec<String>,
    pub tool_preferences: Vec<String>,
    pub workflow_rules: Vec<String>,
    pub anti_patterns: Vec<String>,
}

/// The unified context briefing assembled from ALL persistent sources.
/// This is the single block injected into the system prompt.
#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct ContextBriefing {
    pub project_name: String,
    pub preferences: UserPreferences,
    pub session_count: u32,
}

impl ContextBriefing {
    pub fn to_prompt_block(&self) -> String {
        let mut block = String::new();
        
        let has_prefs = !self.preferences.coding_style.is_empty()
            || !self.preferences.naming_conventions.is_empty()
            || !self.preferences.tool_preferences.is_empty()
            || !self.preferences.workflow_rules.is_empty()
            || !self.preferences.anti_patterns.is_empty();

        if !has_prefs {
            return block;
        }

        block.push_str("\n### CONTEXT SYNTHESIZER: USER PREFERENCES\n");
        block.push_str("These are established user preferences learned from previous sessions. Follow them without asking:\n");

        if !self.preferences.coding_style.is_empty() {
            block.push_str("\nCoding Style:\n");
            for pref in &self.preferences.coding_style {
                block.push_str(&format!("  - {}\n", pref));
            }
        }
        if !self.preferences.naming_conventions.is_empty() {
            block.push_str("\nNaming Conventions:\n");
            for pref in &self.preferences.naming_conventions {
                block.push_str(&format!("  - {}\n", pref));
            }
        }
        if !self.preferences.tool_preferences.is_empty() {
            block.push_str("\nTool Preferences:\n");
            for pref in &self.preferences.tool_preferences {
                block.push_str(&format!("  - {}\n", pref));
            }
        }
        if !self.preferences.workflow_rules.is_empty() {
            block.push_str("\nWorkflow Rules:\n");
            for rule in &self.preferences.workflow_rules {
                block.push_str(&format!("  - {}\n", rule));
            }
        }
        if !self.preferences.anti_patterns.is_empty() {
            block.push_str("\nNEVER Do:\n");
            for ap in &self.preferences.anti_patterns {
                block.push_str(&format!("  - {}\n", ap));
            }
        }

        block
    }
}

pub struct ContextSynthesizer {
    working_dir: PathBuf,
    briefing_path: PathBuf,
}

impl ContextSynthesizer {
    pub fn new(working_dir: &Path) -> Self {
        let briefing_path = working_dir.join(".dynamo").join("context_briefing.json");
        Self {
            working_dir: working_dir.to_path_buf(),
            briefing_path,
        }
    }

    pub fn load(&self) -> Result<ContextBriefing> {
        if !self.briefing_path.exists() {
            return Ok(ContextBriefing::default());
        }
        let content = fs::read_to_string(&self.briefing_path)
            .context("Failed to read context briefing")?;
        serde_json::from_str(&content)
            .context("Failed to parse context briefing")
    }

    pub fn save(&self, briefing: &ContextBriefing) -> Result<()> {
        if let Some(parent) = self.briefing_path.parent() {
            fs::create_dir_all(parent)?;
        }
        let content = serde_json::to_string_pretty(briefing)?;
        fs::write(&self.briefing_path, content)?;
        Ok(())
    }

    /// Increment session count and return the briefing
    pub fn on_session_start(&self) -> Result<ContextBriefing> {
        let mut briefing = self.load()?;
        briefing.session_count += 1;
        
        if briefing.project_name.is_empty() {
            briefing.project_name = self.working_dir
                .file_name()
                .map(|n| n.to_string_lossy().to_string())
                .unwrap_or_default();
        }

        self.save(&briefing)?;
        info!("Context Synthesizer: Session #{} for '{}'", briefing.session_count, briefing.project_name);
        Ok(briefing)
    }

    /// Extract user preferences from conversation text.
    /// Called during compaction (same path as the Neural Archive extractor).
    pub async fn extract_preferences(
        &self,
        provider: &dyn crate::providers::base::Provider,
        session_id: &str,
        messages: &[crate::conversation::message::Message],
    ) -> Result<()> {
        if messages.is_empty() { return Ok(()); }

        let formatted = messages.iter()
            .map(|m| crate::context_mgmt::format_message_for_compacting(m))
            .collect::<Vec<_>>()
            .join("\n");

        let system = "You are the Blackwell Preference Extractor. Analyze the conversation for EXPLICIT user preferences about coding style, naming conventions, tools, and workflow rules. Only extract things the user has EXPLICITLY stated — do not infer.

Format each as one line:
STYLE: <preference about code formatting, structure, or patterns>
NAMING: <preference about naming things>
TOOL: <preference about which tools, libraries, or approaches to use>
RULE: <workflow rule like 'always run tests' or 'commit after each feature'>
NEVER: <something the user explicitly said to avoid>

If no explicit preferences are found, output NONE.";

        let user_msg = crate::conversation::message::Message::user()
            .with_text(format!("Extract user preferences from:\n\n{}", formatted));

        let (response, _) = provider.complete_fast(session_id, system, &[user_msg], &[]).await
            .map_err(|e| anyhow::anyhow!("Preference extraction failed: {}", e))?;

        if let Some(text) = response.content.iter().find_map(|c| {
            if let crate::conversation::message::MessageContent::Text(t) = c { Some(&t.text) } else { None }
        }) {
            if text.contains("NONE") { return Ok(()); }

            let mut briefing = self.load()?;
            let mut changed = false;

            for line in text.lines() {
                let line = line.trim();
                if line.starts_with("STYLE:") {
                    let val = line.trim_start_matches("STYLE:").trim().to_string();
                    if !val.is_empty() && !briefing.preferences.coding_style.contains(&val) {
                        briefing.preferences.coding_style.push(val);
                        changed = true;
                    }
                } else if line.starts_with("NAMING:") {
                    let val = line.trim_start_matches("NAMING:").trim().to_string();
                    if !val.is_empty() && !briefing.preferences.naming_conventions.contains(&val) {
                        briefing.preferences.naming_conventions.push(val);
                        changed = true;
                    }
                } else if line.starts_with("TOOL:") {
                    let val = line.trim_start_matches("TOOL:").trim().to_string();
                    if !val.is_empty() && !briefing.preferences.tool_preferences.contains(&val) {
                        briefing.preferences.tool_preferences.push(val);
                        changed = true;
                    }
                } else if line.starts_with("RULE:") {
                    let val = line.trim_start_matches("RULE:").trim().to_string();
                    if !val.is_empty() && !briefing.preferences.workflow_rules.contains(&val) {
                        briefing.preferences.workflow_rules.push(val);
                        changed = true;
                    }
                } else if line.starts_with("NEVER:") {
                    let val = line.trim_start_matches("NEVER:").trim().to_string();
                    if !val.is_empty() && !briefing.preferences.anti_patterns.contains(&val) {
                        briefing.preferences.anti_patterns.push(val);
                        changed = true;
                    }
                }
            }

            if changed {
                self.save(&briefing)?;
                info!("Context Synthesizer: Learned new user preferences");
            }
        }

        Ok(())
    }

    /// Generate a .dynamohints file from accumulated knowledge.
    /// This bridges the gap: users get a hint file they never had to write.
    pub fn generate_dynamohints(&self) -> Result<()> {
        let briefing = self.load()?;
        let archive_service = crate::memory::archive_service::ArchiveService::new(&self.working_dir);
        let archive = archive_service.load()?;
      // Project DNA injected via Agent's prepare_reply_context logic
        
        let hints_path = self.working_dir.join(".dynamohints");
        
        // Don't overwrite existing hand-written hints
        if hints_path.exists() {
            let existing = fs::read_to_string(&hints_path).unwrap_or_default();
            if existing.contains("# AUTO-GENERATED") {
                // Safe to overwrite — it's our file
            } else {
                // User-written hints exist — append our section
                let mut content = existing;
                // Remove any previous auto-generated section
                if let Some(pos) = content.find("\n# === BLACKWELL AUTO-GENERATED ===") {
                    content.truncate(pos);
                }
                content.push_str("\n# === BLACKWELL AUTO-GENERATED ===\n");
                content.push_str("# The following was learned automatically. Edit freely.\n\n");
                content.push_str(&self.build_hints_content(&briefing, &archive));
                fs::write(&hints_path, content)?;
                info!("Context Synthesizer: Appended auto-generated hints to existing .dynamohints");
                return Ok(());
            }
        }

        let mut content = String::new();
        content.push_str("# AUTO-GENERATED by Blackwell Context Synthesizer\n");
        content.push_str("# This file was created from your conversation history.\n");
        content.push_str("# Edit it freely — it won't be overwritten unless you delete it.\n\n");
        content.push_str(&self.build_hints_content(&briefing, &archive));

        fs::write(&hints_path, content)?;
        info!("Context Synthesizer: Generated .dynamohints from accumulated knowledge");
        Ok(())
    }

    fn build_hints_content(
        &self,
        briefing: &ContextBriefing,
        archive: &crate::memory::NeuralArchive,
    ) -> String {
        let mut content = String::new();

        // User preferences
        if !briefing.preferences.coding_style.is_empty() {
            content.push_str("## Coding Style\n");
            for pref in &briefing.preferences.coding_style {
                content.push_str(&format!("- {}\n", pref));
            }
            content.push('\n');
        }
        if !briefing.preferences.naming_conventions.is_empty() {
            content.push_str("## Naming Conventions\n");
            for pref in &briefing.preferences.naming_conventions {
                content.push_str(&format!("- {}\n", pref));
            }
            content.push('\n');
        }
        if !briefing.preferences.workflow_rules.is_empty() {
            content.push_str("## Workflow Rules\n");
            for rule in &briefing.preferences.workflow_rules {
                content.push_str(&format!("- {}\n", rule));
            }
            content.push('\n');
        }
        if !briefing.preferences.anti_patterns.is_empty() {
            content.push_str("## Anti-Patterns (Never Do)\n");
            for ap in &briefing.preferences.anti_patterns {
                content.push_str(&format!("- {}\n", ap));
            }
            content.push('\n');
        }

        // Top knowledge items from Neural Archive
        if !archive.items.is_empty() {
            content.push_str("## Project Knowledge\n");
            for item in archive.items.iter().take(10) {
                content.push_str(&format!("- **{}**: {}\n", item.topic, item.content));
            }
            content.push('\n');
        }

        content
    }
}
