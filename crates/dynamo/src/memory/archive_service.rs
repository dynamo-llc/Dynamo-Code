use std::path::{Path, PathBuf};
use std::fs;
use anyhow::{Result, Context};
use crate::memory::{NeuralArchive, NeuralKnowledgeItem};
use tracing::{info, warn};

pub struct ArchiveService {
    base_path: PathBuf,
}

impl ArchiveService {
    pub fn new(working_dir: &Path) -> Self {
        let mut base_path = working_dir.to_path_buf();
        base_path.push(".dynamo");
        Self { base_path }
    }

    fn get_archive_path(&self) -> PathBuf {
        let mut path = self.base_path.clone();
        path.push("archive.json");
        path
    }

    pub fn load(&self) -> Result<NeuralArchive> {
        let path = self.get_archive_path();
        if !path.exists() {
            return Ok(NeuralArchive::default());
        }

        let content = fs::read_to_string(&path)
            .context("Failed to read neural archive")?;
        
        serde_json::from_str(&content)
            .context("Failed to parse neural archive JSON")
    }

    pub fn save(&self, archive: &NeuralArchive) -> Result<()> {
        if !self.base_path.exists() {
            fs::create_dir_all(&self.base_path)?;
        }

        let path = self.get_archive_path();
        let content = serde_json::to_string_pretty(archive)
            .context("Failed to serialize neural archive")?;
        
        fs::write(path, content)
            .context("Failed to write neural archive to disk")?;
        
        Ok(())
    }

    /// Primary entry point for adding knowledge
    pub fn extract_and_archive(&self, topic: String, content: String, tags: Vec<String>, session_id: Option<String>) -> Result<()> {
        let mut archive = self.load()?;
        let item = NeuralKnowledgeItem::new(topic.clone(), content, tags, session_id);
        
        info!("Neural Archive: Extracting knowledge on topic '{}'", topic);
        archive.add_item(item);
        self.save(&archive)?;
        
        Ok(())
    }

    /// Retrieve relevant knowledge for a given prompt
    pub fn retrieve(&self, query: &str) -> Result<Vec<NeuralKnowledgeItem>> {
        let archive = self.load()?;
        let results = archive.get_relevant(query, 5);
        
        if !results.is_empty() {
            info!("Neural Archive: Retrieved {} relevant knowledge items for '{}'", results.len(), query);
        }
        
        Ok(results)
    }

    /// Automatic Extraction: Analyzes messages and extracts NKIs
    pub async fn extract_from_messages(
        &self, 
        provider: &dyn crate::providers::base::Provider,
        session_id: &str,
        messages: &[crate::conversation::message::Message]
    ) -> Result<()> {
        if messages.is_empty() { return Ok(()); }

        let formatted_history = messages.iter()
            .map(|m| crate::context_mgmt::format_message_for_compacting(m))
            .collect::<Vec<_>>()
            .join("\n");

        let system_prompt = "You are the Blackwell Neural Extractor. Analyze the conversation and extract:
1. Key project knowledge (KIs) - architect decisions, preferences.
2. Unresolved Tasks (TODOs) - specific actions that remain to be done.

Format Knowledge as: TOPIC: <topic> | CONTENT: <short_description> | TAGS: <tag1,tag2>
Format Tasks as: TASK: <title> | DESC: <description>";

        let user_msg = crate::conversation::message::Message::user()
            .with_text(format!("Extract intelligence and tasks from this history:\n\n{}", formatted_history));

        let (response, _) = provider.complete_fast(session_id, system_prompt, &[user_msg], &[]).await
            .map_err(|e| anyhow::anyhow!("Failed to extract intelligence: {}", e))?;

        if let Some(text) = response.content.iter().find_map(|c| if let crate::conversation::message::MessageContent::Text(t) = c { Some(&t.text) } else { None }) {
            let mut archive = self.load()?;
            let task_service = crate::memory::task_ledger::TaskLedgerService::new(self.base_path.parent().unwrap_or(Path::new(".")));
            let mut ledger = task_service.load().unwrap_or_default();
            let mut items_added = false;

            for line in text.lines() {
                if line.contains("TOPIC:") && line.contains("CONTENT:") {
                    let parts: Vec<&str> = line.split('|').collect();
                    if parts.len() >= 2 {
                        let topic = parts[0].replace("TOPIC:", "").trim().to_string();
                        let content = parts[1].replace("CONTENT:", "").trim().to_string();
                        let tags = parts.get(2).map(|t| t.replace("TAGS:", "").split(',').map(|s| s.trim().to_string()).collect()).unwrap_or_default();
                        archive.add_item(NeuralKnowledgeItem::new(topic, content, tags, Some(session_id.to_string())));
                        items_added = true;
                    }
                } else if line.contains("TASK:") && line.contains("DESC:") {
                    let parts: Vec<&str> = line.split('|').collect();
                    if parts.len() >= 2 {
                        let title = parts[0].replace("TASK:", "").trim().to_string();
                        let desc = parts[1].replace("DESC:", "").trim().to_string();
                        
                        // Only add if not already in ledger (simple de-duplication)
                        if !ledger.tasks.iter().any(|t| t.title == title) {
                            ledger.add_task(crate::memory::task_ledger::NeuralTask::new(title, Some(desc)));
                            items_added = true;
                        }
                    }
                }
            }
            if items_added {
                self.save(&archive)?;
                let _ = task_service.save(&ledger);
            }
        }

        Ok(())
    }
}
