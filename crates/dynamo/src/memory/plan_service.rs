use std::path::{Path, PathBuf};
use std::fs;
use anyhow::{Result, Context};
use crate::memory::task_ledger::{TaskLedger, NeuralTask, TaskLedgerService, TaskStatus};
use regex::Regex;

pub struct PlanService {
    working_dir: PathBuf,
}

impl PlanService {
    pub fn new(working_dir: &Path) -> Self {
        Self { working_dir: working_dir.to_path_buf() }
    }

    fn get_plan_path(&self) -> PathBuf {
        self.working_dir.join(".gemini").join("antigravity").join("brain").join("implementation_plan.md")
    }

    /// Parses the implementation_plan.md and syncs it to the TaskLedger
    pub fn sync_from_markdown(&self) -> Result<()> {
        let plan_path = self.get_plan_path();
        if !plan_path.exists() {
            return Ok(());
        }

        let content = fs::read_to_string(&plan_path)
            .context("Failed to read implementation_plan.md")?;
        
        let task_service = TaskLedgerService::new(&self.working_dir);
        let mut ledger = task_service.load().unwrap_or_default();
        
        // Regex to find "#### [MODIFY] [basename](url)" or "- [ ] task"
        let modify_re = Regex::new(r"#### \[(MODIFY|NEW|DELETE)\] \[(.*?)\]\((.*?)\)").unwrap();
        
        let mut steps_found = false;
        for line in content.lines() {
            if let Some(caps) = modify_re.captures(line) {
                let action = caps.get(1).map_or("", |m| m.as_str());
                let file = caps.get(2).map_or("", |m| m.as_str());
                let title = format!("{}: {}", action, file);
                
                // Add to ledger if not exists
                if !ledger.tasks.iter().any(|t| t.title == title) {
                    ledger.add_task(NeuralTask::new(title, Some(format!("Plan step from implementation_plan.md"))));
                    steps_found = true;
                }
            }
        }

        if steps_found {
            task_service.save(&ledger)?;
        }

        Ok(())
    }

    pub fn get_current_step(&self) -> Result<Option<NeuralTask>> {
        let task_service = TaskLedgerService::new(&self.working_dir);
        let ledger = task_service.load()?;
        Ok(ledger.tasks.iter()
            .find(|t| t.status == TaskStatus::InProgress || t.status == TaskStatus::Pending)
            .cloned())
    }
}
