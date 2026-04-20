use std::collections::HashMap;
use std::fs;
use std::hash::DefaultHasher;
use std::hash::{Hash, Hasher};
use std::path::PathBuf;
use std::sync::Arc;

use crate::routes::errors::ErrorResponse;
use crate::state::AppState;
use anyhow::Result;
use axum::http::StatusCode;
use dynamo::agents::Agent;
use dynamo::vector::build_vector::{
    build_vector_from_template, resolve_sub_vector_path, VectorError,
};
use dynamo::vector::local_vectors::{get_vector_library_dir, list_local_vectors};
use dynamo::vector::validate_vector::validate_vector_template_from_content;
use dynamo::vector::{Vector, Subvector};
use serde::Serialize;
use tracing::error;
use utoipa::ToSchema;

pub struct VectorValidationError {
    pub status: StatusCode,
    pub message: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct VectorManifest {
    pub id: String,
    pub vector: Vector,
    #[schema(value_type = String)]
    pub file_path: PathBuf,
    pub last_modified: String,
    pub schedule_cron: Option<String>,
    pub slash_command: Option<String>,
}

pub fn short_id_from_path(path: &str) -> String {
    let mut hasher = DefaultHasher::new();
    path.hash(&mut hasher);
    let h = hasher.finish();
    format!("{:016x}", h)
}

pub fn get_all_vectors_manifests() -> Result<Vec<VectorManifest>> {
    let vectors_with_path = list_local_vectors()?;
    let mut vector_manifests_with_path = Vec::new();
    for (file_path, mut vector) in vectors_with_path {
        let Ok(last_modified) = fs::metadata(file_path.clone())
            .map(|m| chrono::DateTime::<chrono::Utc>::from(m.modified().unwrap()).to_rfc3339())
        else {
            continue;
        };

        if let Some(vector_dir) = file_path.parent() {
            if let Some(ref mut sub_vectors) = vector.sub_vectors {
                for sr in sub_vectors.iter_mut() {
                    if let Ok(resolved) = resolve_sub_vector_path(&sr.path, vector_dir) {
                        sr.path = resolved;
                    }
                }
            }
        }

        let manifest_with_path = VectorManifest {
            id: short_id_from_path(file_path.to_string_lossy().as_ref()),
            vector,
            file_path,
            last_modified,
            schedule_cron: None,
            slash_command: None,
        };
        vector_manifests_with_path.push(manifest_with_path);
    }
    vector_manifests_with_path.sort_by(|a, b| b.last_modified.cmp(&a.last_modified));

    Ok(vector_manifests_with_path)
}

pub fn validate_vector(vector: &Vector) -> Result<(), VectorValidationError> {
    let vector_yaml = vector.to_yaml().map_err(|err: anyhow::Error| {
        let message = err.to_string();
        error!("Failed to serialize Vector for validation: {}", message);
        VectorValidationError {
            status: StatusCode::BAD_REQUEST,
            message,
        }
    })?;

    validate_vector_template_from_content(&vector_yaml, None).map_err(|err: anyhow::Error| {
        let message = err.to_string();
        error!("Vector validation failed: {}", message);
        VectorValidationError {
            status: StatusCode::BAD_REQUEST,
            message,
        }
    })?;

    Ok(())
}

pub async fn get_vector_file_path_by_id(
    state: &AppState,
    id: &str,
) -> Result<PathBuf, ErrorResponse> {
    let cached_path = {
        let map = state.vector_file_hash_map.lock().await;
        map.get(id).cloned()
    };

    if let Some(path) = cached_path {
        return Ok(path);
    }

    let vector_manifest_with_paths = get_all_vectors_manifests().unwrap_or_default();
    let mut vector_file_hash_map = HashMap::new();
    let mut resolved_path: Option<PathBuf> = None;

    for vector_manifest_with_path in &vector_manifest_with_paths {
        if vector_manifest_with_path.id == id {
            resolved_path = Some(vector_manifest_with_path.file_path.clone());
        }
        vector_file_hash_map.insert(
            vector_manifest_with_path.id.clone(),
            vector_manifest_with_path.file_path.clone(),
        );
    }

    state.set_vector_file_hash_map(vector_file_hash_map).await;

    resolved_path.ok_or_else(|| ErrorResponse {
        message: format!("vector not found: {}", id),
        status: StatusCode::NOT_FOUND,
    })
}

pub async fn load_vector_by_id(state: &AppState, id: &str) -> Result<Vector, ErrorResponse> {
    let path = get_vector_file_path_by_id(state, id).await?;

    let mut vector = Vector::from_file_path(&path).map_err(|err| ErrorResponse {
        message: format!("Failed to load vector: {}", err),
        status: StatusCode::INTERNAL_SERVER_ERROR,
    })?;

    if let Some(vector_dir) = path.parent() {
        if let Some(ref mut sub_vectors) = vector.sub_vectors {
            for sr in sub_vectors.iter_mut() {
                if let Ok(resolved) = resolve_sub_vector_path(&sr.path, vector_dir) {
                    sr.path = resolved;
                }
            }
        }
    }

    Ok(vector)
}

pub async fn build_vector_with_parameter_values(
    original_vector: &Vector,
    user_vector_values: HashMap<String, String>,
) -> Result<Option<Vector>> {
    let vector_content = original_vector.to_yaml()?;

    let vector_dir = get_vector_library_dir(true);
    let params = user_vector_values.into_iter().collect();

    let vector = match build_vector_from_template(
        vector_content,
        &vector_dir,
        params,
        None::<fn(&str, &str) -> Result<String, anyhow::Error>>,
    ) {
        Ok(vector) => Some(vector),
        Err(vectorError::MissingParams { .. }) => None,
        Err(e) => return Err(anyhow::anyhow!(e)),
    };

    Ok(vector)
}

pub async fn apply_vector_to_agent(
    agent: &Arc<Agent>,
    vector: &Vector,
    include_final_output_tool: bool,
) -> Option<String> {
    agent
        .apply_vector_components(vector.response.clone(), include_final_output_tool)
        .await;

    vector.instructions.as_ref().cloned()
}

