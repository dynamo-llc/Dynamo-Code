use serde::{Deserialize, Serialize};
use chrono::{DateTime, Utc};
use uuid::Uuid;
use std::path::{Path, PathBuf};
use std::fs;
use anyhow::{Result, Context};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, strum::Display)]
#[serde(rename_all = "lowercase")]
#[strum(serialize_all = "lowercase")]
pub enum TaskStatus {
    Pending,
    InProgress,
    Blocked,
    Completed,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NeuralTask {
    pub id: Uuid,
    pub title: String,
    pub description: Option<String>,
    pub status: TaskStatus,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
    pub metadata: std::collections::HashMap<String, String>,
}

impl NeuralTask {
    pub fn new(title: String, description: Option<String>) -> Self {
        let now = Utc::now();
        Self {
            id: Uuid::new_v4(),
            title,
            description,
            status: TaskStatus::Pending,
            created_at: now,
            updated_at: now,
            metadata: std::collections::HashMap::new(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct TaskLedger {
    pub tasks: Vec<NeuralTask>,
}

impl TaskLedger {
    pub fn add_task(&mut self, task: NeuralTask) {
        self.tasks.push(task);
    }

    pub fn update_task_status(&mut self, id: Uuid, status: TaskStatus) -> bool {
        if let Some(task) = self.tasks.iter_mut().find(|t| t.id == id) {
            task.status = status;
            task.updated_at = Utc::now();
            return true;
        }
        false
    }
}

pub struct TaskLedgerService {
    ledger_path: PathBuf,
}

impl TaskLedgerService {
    pub fn new(working_dir: &Path) -> Self {
        let mut path = working_dir.to_path_buf();
        path.push(".dynamo");
        path.push("tasks.json");
        Self { ledger_path: path }
    }

    pub fn load(&self) -> Result<TaskLedger> {
        if !self.ledger_path.exists() {
            return Ok(TaskLedger::default());
        }

        let content = fs::read_to_string(&self.ledger_path)
            .context("Failed to read task ledger")?;
        
        serde_json::from_str(&content)
            .context("Failed to parse task ledger JSON")
    }

    pub fn save(&self, ledger: &TaskLedger) -> Result<()> {
        if let Some(parent) = self.ledger_path.parent() {
            fs::create_dir_all(parent)?;
        }

        let content = serde_json::to_string_pretty(ledger)
            .context("Failed to serialize task ledger")?;
        
        fs::write(&self.ledger_path, content)
            .context("Failed to write task ledger to disk")?;
        
        Ok(())
    }

    pub fn get_active_tasks(&self) -> Result<Vec<NeuralTask>> {
        let ledger = self.load()?;
        Ok(ledger.tasks.into_iter()
            .filter(|t| t.status != TaskStatus::Completed)
            .collect())
    }
}
