use serde::{Deserialize, Serialize};
use chrono::{DateTime, Utc};
use uuid::Uuid;
use std::collections::HashMap;

pub mod archive_service;
pub mod task_ledger;
pub mod plan_service;
pub mod codebase_profile;
pub mod context_synthesizer;
pub mod semantic_indexer;

pub use semantic_indexer::SemanticIndexer;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NeuralKnowledgeItem {
    pub id: Uuid,
    pub topic: String,
    pub content: String,
    pub tags: Vec<String>,
    pub timestamp: DateTime<Utc>,
    pub source_session_id: Option<String>,
    pub weight: f32, // 1.0 = standard, reduces over time (Neural Decay)
}

impl NeuralKnowledgeItem {
    pub fn new(topic: String, content: String, tags: Vec<String>, session_id: Option<String>) -> Self {
        Self {
            id: Uuid::new_v4(),
            topic,
            content,
            tags,
            timestamp: Utc::now(),
            source_session_id: session_id,
            weight: 1.0,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct NeuralArchive {
    pub items: Vec<NeuralKnowledgeItem>,
    pub metadata: HashMap<String, String>,
}

impl NeuralArchive {
    pub fn add_item(&mut self, item: NeuralKnowledgeItem) {
        // Prevent duplicate knowledge by topic/content similarity in future
        self.items.push(item);
    }

    pub fn get_relevant(&self, query: &str, limit: usize) -> Vec<NeuralKnowledgeItem> {
        let mut scored_items: Vec<(f32, &NeuralKnowledgeItem)> = self.items.iter()
            .map(|item| {
                let mut score = 0.0;
                let query_lower = query.to_lowercase();
                
                // Simple keyword matching for semantic weight
                if item.topic.to_lowercase().contains(&query_lower) { score += 5.0; }
                for tag in &item.tags {
                    if query_lower.contains(&tag.to_lowercase()) { score += 2.0; }
                }
                if item.content.to_lowercase().contains(&query_lower) { score += 1.0; }
                
                // Neural Decay calculation (age penalty)
                let age_days = (Utc::now() - item.timestamp).num_days() as f32;
                let decay = (-age_days / 30.0).exp(); // 30 day half-life
                
                (score * item.weight * decay, item)
            })
            .filter(|(score, _)| *score > 0.1)
            .collect();

        scored_items.sort_by(|a, b| b.0.partial_cmp(&a.0).unwrap());
        scored_items.into_iter().take(limit).map(|(_, item)| item.clone()).collect()
    }
}
