use std::sync::Arc;
use anyhow::{anyhow, Result};
use futures::stream::BoxStream;
use tracing::{info, instrument};
use tokio_util::sync::CancellationToken;

use crate::agents::{Agent, AgentConfig, AgentEvent, SessionConfig};
use crate::conversation::message::{Message, MessageContent};
use crate::conversation::Conversation;

/// The CoordinatorAgent manages a swarm of sub-agents to solve complex tasks.
pub struct CoordinatorAgent {
    inner: Arc<Agent>,
}

impl CoordinatorAgent {
    pub fn new(config: AgentConfig) -> Self {
        Self {
            inner: Arc::new(Agent::with_config(config)),
        }
    }

    pub fn with_agent(agent: Arc<Agent>) -> Self {
        Self { inner: agent }
    }

    /// Primary entry point for coordinated swarm execution.
    #[instrument(skip(self, user_message, session_config, cancel_token))]
    pub async fn coordinate(
        &self,
        user_message: Message,
        session_config: SessionConfig,
        cancel_token: Option<CancellationToken>,
    ) -> Result<BoxStream<'_, Result<AgentEvent>>> {
        info!("Swarm Coordination: Commencing mission analysis for session {}", session_config.id);
        
        // Phase 1: Task Decomposition
        // We first query Dynamo to create a structured plan.
        let planner_message = self.build_planner_message(&user_message);
        
        // For now, we will proxy to the inner agent's reply, but in a future iteration
        // this will involve a multi-step planning loop that populates the 3D Mission Radar.
        self.inner.reply(planner_message, session_config, cancel_token).await
    }

    fn build_planner_message(&self, original: &Message) -> Message {
        let text = original.as_concat_text();
        let planner_text = format!(
            "### SYSTEM: SWARM COORDINATION MODE ENABLED\n\
            Analyze the following request and decompose it into a logical sequence of sub-tasks.\n\
            For each task, identify if it requires a 'Researcher', 'Architect', or 'Coder' specialist.\n\n\
            REQUEST:\n{}\n\n\
            PLAN FORMAT:\n\
            1. [Task Name] (Specialist) - Description\n\
            ...",
            text
        );
        Message::user().with_text(planner_text)
    }
}
