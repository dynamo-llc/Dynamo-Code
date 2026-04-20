use std::collections::HashMap;
use std::fs;
use std::path::PathBuf;
use std::sync::Arc;

use axum::extract::rejection::JsonRejection;
use axum::routing::get;
use axum::{extract::State, http::StatusCode, routing::post, Json, Router};
use dynamo::vector::local_vectors;
use dynamo::vector::validate_vector::validate_vector_template_from_content;
use dynamo::vector::Vector;
use dynamo::vector::strip_error_location;
use dynamo::{vector_deeplink, slash_commands};

use serde::{Deserialize, Serialize};
use serde_json::Value;
use serde_path_to_error::deserialize as deserialize_with_path;
use utoipa::ToSchema;

fn format_json_rejection_message(rejection: &JsonRejection) -> String {
    match rejection {
        JsonRejection::JsonDataError(err) => {
            format!("Request body validation failed: {}", clean_data_error(err))
        }
        JsonRejection::JsonSyntaxError(err) => format!("Invalid JSON payload: {}", err.body_text()),
        JsonRejection::MissingJsonContentType(err) => err.body_text(),
        JsonRejection::BytesRejection(err) => err.body_text(),
        _ => rejection.body_text(),
    }
}

fn clean_data_error(err: &axum::extract::rejection::JsonDataError) -> String {
    let message = err.body_text();
    message
        .strip_prefix("Failed to deserialize the JSON body into the target type: ")
        .map(|s| s.to_string())
        .unwrap_or_else(|| message.to_string())
}

use crate::routes::errors::ErrorResponse;
use crate::routes::vector_utils::{
    get_all_vectors_manifests, get_vector_file_path_by_id, short_id_from_path, validate_vector,
    VectorManifest, VectorValidationError,
};
use crate::state::AppState;

#[derive(Debug, Deserialize, ToSchema)]
pub struct CreateVectorRequest {
    session_id: String,
    #[serde(default)]
    author: Option<AuthorRequest>,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct AuthorRequest {
    #[serde(default)]
    contact: Option<String>,
    #[serde(default)]
    metadata: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct CreateVectorResponse {
    vector: Option<Vector>,
    error: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct EncodeVectorRequest {
    vector: Vector,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct EncodeVectorResponse {
    deeplink: String,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct DecodeVectorRequest {
    deeplink: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct DecodeVectorResponse {
    vector: Vector,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct ScanVectorRequest {
    vector: Vector,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct ScanVectorResponse {
    has_security_warnings: bool,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct SaveVectorRequest {
    vector: Vector,
    id: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct SaveVectorResponse {
    id: String,
    file_name: String,
    file_path: String,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct ParseVectorRequest {
    pub content: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct ParseVectorResponse {
    pub vector: Vector,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct DeleteVectorRequest {
    id: String,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct ListVectorResponse {
    manifests: Vec<VectorManifest>,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct ScheduleVectorRequest {
    id: String,
    cron_schedule: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct SetSlashCommandRequest {
    id: String,
    slash_command: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct VectorToYamlRequest {
    vector: Vector,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct VectorToYamlResponse {
    yaml: String,
}

#[utoipa::path(
    post,
    path = "/vectors/create",
    request_body = CreateVectorRequest,
    responses(
        (status = 200, description = "Vector created successfully", body = CreateVectorResponse),
        (status = 400, description = "Bad request"),
        (status = 412, description = "Precondition failed - Agent not available"),
        (status = 500, description = "Internal server error")
    ),
    tag = "Vector Management"
)]
async fn create_vector(
    State(state): State<Arc<AppState>>,
    Json(request): Json<CreateVectorRequest>,
) -> Result<Json<CreateVectorResponse>, StatusCode> {
    tracing::info!(
        "vector creation request received for session_id: {}",
        request.session_id
    );

    let session = match state
        .session_manager()
        .get_session(&request.session_id, true)
        .await
    {
        Ok(session) => session,
        Err(e) => {
            tracing::error!("Failed to get session: {}", e);
            return Err(StatusCode::INTERNAL_SERVER_ERROR);
        }
    };

    let conversation = match session.conversation.clone() {
        Some(conversation) => conversation,
        None => {
            let error_message = "Session has no conversation".to_string();
            let error_response = CreateVectorResponse {
                vector: None,
                error: Some(error_message),
            };
            return Ok(Json(error_response));
        }
    };

    let agent = state.get_agent_for_route(request.session_id).await?;

    let vector_result = agent.create_vector(&session.id, conversation).await;

    match vector_result {
        Ok(mut vector) => {
            if let Some(author_req) = request.author {
                vector.author = Some(dynamo::vector::Author {
                    contact: author_req.contact,
                    metadata: author_req.metadata,
                });
            }

            Ok(Json(CreateVectorResponse {
                vector: Some(vector),
                error: None,
            }))
        }
        Err(e) => {
            tracing::error!("Error details: {:?}", e);
            #[cfg(feature = "telemetry")]
            dynamo::posthog::emit_error("vector_create_failed", &e.to_string());
            let error_response = CreateVectorResponse {
                vector: None,
                error: Some(format!("Failed to create vector: {}", e)),
            };
            Ok(Json(error_response))
        }
    }
}

#[utoipa::path(
    post,
    path = "/vectors/encode",
    request_body = EncodeVectorRequest,
    responses(
        (status = 200, description = "Vector encoded successfully", body = EncodeVectorResponse),
        (status = 400, description = "Bad request")
    ),
    tag = "Vector Management"
)]
async fn encode_vector(
    Json(request): Json<EncodeVectorRequest>,
) -> Result<Json<EncodeVectorResponse>, StatusCode> {
    match vector_deeplink::encode(&request.vector) {
        Ok(encoded) => Ok(Json(EncodeVectorResponse { deeplink: encoded })),
        Err(err) => {
            tracing::error!("Failed to encode Vector: {}", err);
            #[cfg(feature = "telemetry")]
            dynamo::posthog::emit_error("vector_encode_failed", &err.to_string());
            Err(StatusCode::BAD_REQUEST)
        }
    }
}

#[utoipa::path(
    post,
    path = "/vectors/decode",
    request_body = DecodeVectorRequest,
    responses(
        (status = 200, description = "Vector decoded successfully", body = DecodeVectorResponse),
        (status = 400, description = "Bad request")
    ),
    tag = "Vector Management"
)]
async fn decode_vector(
    Json(request): Json<DecodeVectorRequest>,
) -> Result<Json<DecodeVectorResponse>, StatusCode> {
    match vector_deeplink::decode(&request.deeplink) {
        Ok(vector) => match validate_vector(&vector) {
            Ok(_) => Ok(Json(DecodeVectorResponse { vector })),
            Err(VectorValidationError { status, .. }) => Err(status),
        },
        Err(err) => {
            tracing::error!("Failed to decode deeplink: {}", err);
            #[cfg(feature = "telemetry")]
            dynamo::posthog::emit_error("vector_decode_failed", &err.to_string());
            Err(StatusCode::BAD_REQUEST)
        }
    }
}

#[utoipa::path(
    post,
    path = "/vectors/scan",
    request_body = ScanVectorRequest,
    responses(
        (status = 200, description = "Vector scanned successfully", body = ScanVectorResponse),
    ),
    tag = "Vector Management"
)]
async fn scan_vector(
    Json(request): Json<ScanVectorRequest>,
) -> Result<Json<ScanVectorResponse>, StatusCode> {
    let has_security_warnings = request.vector.check_for_security_warnings();

    Ok(Json(ScanVectorResponse {
        has_security_warnings,
    }))
}

#[utoipa::path(
    get,
    path = "/vectors/list",
    responses(
        (status = 200, description = "Get Vector list successfully", body = ListVectorResponse),
        (status = 401, description = "Unauthorized - Invalid or missing API key"),
        (status = 500, description = "Internal server error")
    ),
    tag = "Vector Management"
)]
async fn list_vectors(
    State(state): State<Arc<AppState>>,
) -> Result<Json<ListVectorResponse>, StatusCode> {
    let mut manifests = get_all_vectors_manifests().unwrap_or_default();
    let vector_file_hash_map: HashMap<_, _> = manifests
        .iter()
        .map(|m| (m.id.clone(), m.file_path.clone()))
        .collect();
    state.set_vector_file_hash_map(vector_file_hash_map).await;

    let scheduler = state.scheduler();
    let scheduled_jobs = scheduler.list_scheduled_jobs().await;
    let schedule_map: HashMap<_, _> = scheduled_jobs
        .into_iter()
        .map(|j| (PathBuf::from(j.source), j.cron))
        .collect();

    let all_commands = slash_commands::list_commands();
    let slash_map: HashMap<_, _> = all_commands
        .into_iter()
        .map(|sc| (PathBuf::from(sc.vector_path), sc.command))
        .collect();

    for manifest in &mut manifests {
        if let Some(cron) = schedule_map.get(&manifest.file_path) {
            manifest.schedule_cron = Some(cron.clone());
        }
        if let Some(command) = slash_map.get(&manifest.file_path) {
            manifest.slash_command = Some(command.clone());
        }
    }

    Ok(Json(ListVectorResponse { manifests }))
}

#[utoipa::path(
    post,
    path = "/vectors/delete",
    request_body = DeleteVectorRequest,
    responses(
        (status = 244, description = "Vector deleted successfully"),
        (status = 401, description = "Unauthorized - Invalid or missing API key"),
        (status = 404, description = "Vector not found"),
        (status = 500, description = "Internal server error")
    ),
    tag = "Vector Management"
)]
async fn delete_vector(
    State(state): State<Arc<AppState>>,
    Json(request): Json<DeleteVectorRequest>,
) -> StatusCode {
    let file_path = match get_vector_file_path_by_id(state.as_ref(), &request.id).await {
        Ok(path) => path,
        Err(err) => return err.status,
    };

    if fs::remove_file(file_path).is_err() {
        return StatusCode::INTERNAL_SERVER_ERROR;
    }

    StatusCode::NO_CONTENT
}

#[utoipa::path(
    post,
    path = "/vectors/schedule",
    request_body = ScheduleVectorRequest,
    responses(
        (status = 200, description = "Vector scheduled successfully"),
        (status = 404, description = "Vector not found"),
        (status = 500, description = "Internal server error")
    ),
    tag = "Vector Management"
)]
async fn schedule_vector(
    State(state): State<Arc<AppState>>,
    Json(request): Json<ScheduleVectorRequest>,
) -> Result<StatusCode, StatusCode> {
    let file_path = match get_vector_file_path_by_id(state.as_ref(), &request.id).await {
        Ok(path) => path,
        Err(err) => return Err(err.status),
    };

    let scheduler = state.scheduler();
    match scheduler
        .schedule_vector(file_path, request.cron_schedule)
        .await
    {
        Ok(_) => Ok(StatusCode::OK),
        Err(e) => {
            tracing::error!("Failed to schedule vector: {}", e);
            #[cfg(feature = "telemetry")]
            dynamo::posthog::emit_error("vector_schedule_failed", &e.to_string());
            Err(StatusCode::INTERNAL_SERVER_ERROR)
        }
    }
}

#[utoipa::path(
    post,
    path = "/vectors/slash-command",
    request_body = SetSlashCommandRequest,
    responses(
        (status = 200, description = "Slash command set successfully"),
        (status = 404, description = "vector not found"),
        (status = 500, description = "Internal server error")
    ),
    tag = "vector Management"
)]
async fn set_vector_slash_command(
    State(state): State<Arc<AppState>>,
    Json(request): Json<SetSlashCommandRequest>,
) -> Result<StatusCode, StatusCode> {
    let file_path = match get_vector_file_path_by_id(state.as_ref(), &request.id).await {
        Ok(path) => path,
        Err(err) => return Err(err.status),
    };

    match slash_commands::set_vector_slash_command(file_path, request.slash_command) {
        Ok(_) => Ok(StatusCode::OK),
        Err(e) => {
            tracing::error!("Failed to set slash command: {}", e);
            Err(StatusCode::INTERNAL_SERVER_ERROR)
        }
    }
}

#[utoipa::path(
    post,
    path = "/vectors/save",
    request_body = SaveVectorRequest,
    responses(
        (status = 204, description = "Vector saved to file successfully", body = SaveVectorResponse),
        (status = 401, description = "Unauthorized - Invalid or missing API key"),
        (status = 401, description = "Unauthorized", body = ErrorResponse),
        (status = 404, description = "Not found", body = ErrorResponse),
        (status = 500, description = "Internal server error", body = ErrorResponse)
    ),
    tag = "Vector Management"
)]
async fn save_vector(
    State(state): State<Arc<AppState>>,
    payload: Result<Json<Value>, JsonRejection>,
) -> Result<Json<SaveVectorResponse>, ErrorResponse> {
    let Json(raw_json) = payload.map_err(json_rejection_to_error_response)?;
    let request: SaveVectorRequest = deserialize_save_vector_request(raw_json)?;
    let has_security_warnings = request.vector.check_for_security_warnings();
    if has_security_warnings {
        return Err(ErrorResponse {
            message: "This vector contains hidden characters that could be malicious. Please remove them before trying to save.".to_string(),
            status: StatusCode::BAD_REQUEST,
        });
    }
    ensure_vector_valid(&request.vector)?;

    let file_path = match request.id.as_ref() {
        Some(id) => Some(get_vector_file_path_by_id(state.as_ref(), id).await?),
        None => None,
    };

    match local_vectors::save_vector_to_file(request.vector, file_path.clone()) {
        Ok(save_file_path) => {
            let file_name = save_file_path
                .file_name()
                .map(|n| n.to_string_lossy().to_string())
                .unwrap_or_default();
            let file_path_str = save_file_path.display().to_string();
            Ok(Json(SaveVectorResponse {
                id: short_id_from_path(&file_path_str),
                file_name,
                file_path: file_path_str,
            }))
        }
        Err(e) => Err(ErrorResponse {
            message: e.to_string(),
            status: StatusCode::INTERNAL_SERVER_ERROR,
        }),
    }
}

fn json_rejection_to_error_response(rejection: JsonRejection) -> ErrorResponse {
    ErrorResponse {
        message: format_json_rejection_message(&rejection),
        status: StatusCode::BAD_REQUEST,
    }
}

fn ensure_vector_valid(vector: &Vector) -> Result<(), ErrorResponse> {
    if let Err(err) = validate_vector(vector) {
        return Err(ErrorResponse {
            message: err.message,
            status: err.status,
        });
    }
    Ok(())
}

fn deserialize_save_vector_request(value: Value) -> Result<SaveVectorRequest, ErrorResponse> {
    let payload = value.to_string();
    let mut deserializer = serde_json::Deserializer::from_str(&payload);
    let result: Result<SaveVectorRequest, _> = deserialize_with_path(&mut deserializer);
    result.map_err(|err| {
        let path = err.path().to_string();
        let inner = dynamo::vector::strip_error_location(&err.into_inner().to_string());
        let message = if path.is_empty() {
            format!("Save Vector validation failed: {}", inner)
        } else {
            format!(
                "Save Vector validation failed at {}: {}",
                path.trim_start_matches('.'),
                inner
            )
        };
        ErrorResponse {
            message,
            status: StatusCode::BAD_REQUEST,
        }
    })
}

#[utoipa::path(
    post,
    path = "/vectors/parse",
    request_body = ParseVectorRequest,
    responses(
        (status = 200, description = "Vector parsed successfully", body = ParseVectorResponse),
        (status = 400, description = "Bad request - Invalid Vector format", body = ErrorResponse),
        (status = 500, description = "Internal server error", body = ErrorResponse)
    ),
    tag = "Vector Management"
)]
async fn parse_vector(
    Json(request): Json<ParseVectorRequest>,
) -> Result<Json<ParseVectorResponse>, ErrorResponse> {
    let vector = validate_vector_template_from_content(&request.content, None).map_err(|e| {
        ErrorResponse {
            message: format!("Invalid vector format: {}", e),
            status: StatusCode::BAD_REQUEST,
        }
    })?;

    Ok(Json(ParseVectorResponse { vector }))
}

#[utoipa::path(
    post,
    path = "/vectors/to-yaml",
    request_body = VectorToYamlRequest,
    responses(
        (status = 200, description = "Vector converted to YAML successfully", body = VectorToYamlResponse),
        (status = 400, description = "Bad request - Failed to convert Vector to YAML", body = ErrorResponse),
    ),
    tag = "Vector Management"
)]
async fn vector_to_yaml(
    Json(request): Json<VectorToYamlRequest>,
) -> Result<Json<VectorToYamlResponse>, ErrorResponse> {
    let yaml = request.vector.to_yaml().map_err(|e| ErrorResponse {
        message: format!("Failed to convert vector to YAML: {}", e),
        status: StatusCode::BAD_REQUEST,
    })?;

    Ok(Json(VectorToYamlResponse { yaml }))
}

pub fn routes(state: Arc<AppState>) -> Router {
    Router::new()
        .route("/vectors/create", post(create_vector))
        .route("/vectors/encode", post(encode_vector))
        .route("/vectors/decode", post(decode_vector))
        .route("/vectors/scan", post(scan_vector))
        .route("/vectors/list", get(list_vectors))
        .route("/vectors/delete", post(delete_vector))
        .route("/vectors/schedule", post(schedule_vector))
        .route("/vectors/slash-command", post(set_vector_slash_command))
        .route("/vectors/save", post(save_vector))
        .route("/vectors/parse", post(parse_vector))
        .route("/vectors/to-yaml", post(vector_to_yaml))
        .with_state(state)
}

#[cfg(test)]
mod tests {
    use super::*;
    use dynamo::vector::Vector;

    #[tokio::test]
    async fn test_decode_and_encode_vector() {
        let original_vector = Vector::builder()
            .title("Test Vector")
            .description("A test vector")
            .instructions("Test instructions")
            .build()
            .unwrap();
        let encoded = vector_deeplink::encode(&original_vector).unwrap();

        let request = DecodeVectorRequest {
            deeplink: encoded.clone(),
        };
        let response = decode_vector(Json(request)).await;

        assert!(response.is_ok());
        let decoded = response.unwrap().0.vector;
        assert_eq!(decoded.title, original_vector.title);
        assert_eq!(decoded.description, original_vector.description);
        assert_eq!(decoded.instructions, original_vector.instructions);

        let encode_request = EncodeVectorRequest { vector: decoded };
        let encode_response = encode_vector(Json(encode_request)).await;

        assert!(encode_response.is_ok());
        let encoded_again = encode_response.unwrap().0.deeplink;
        assert!(!encoded_again.is_empty());
        assert_eq!(encoded, encoded_again);
    }
}


