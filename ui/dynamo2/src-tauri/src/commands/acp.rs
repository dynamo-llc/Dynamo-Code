use crate::services::acp::dynamoServeProcess;

#[tauri::command]
pub async fn get_dynamo_serve_url(app_handle: tauri::AppHandle) -> Result<String, String> {
    let process = dynamoServeProcess::get(app_handle).await?;
    Ok(process.ws_url())
}

