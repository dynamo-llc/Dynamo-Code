use anyhow::Result;
use dynamo_cli::cli::cli;

#[tokio::main]
async fn main() -> Result<()> {
    if let Err(e) = dynamo_cli::logging::setup_logging(None) {
        eprintln!("Warning: Failed to initialize logging: {}", e);
    }

    let result = cli().await;

    #[cfg(feature = "otel")]
    if dynamo::otel::otlp::is_otlp_initialized() {
        tokio::time::sleep(tokio::time::Duration::from_millis(100)).await;
        dynamo::otel::otlp::shutdown_otlp();
    }

    result
}


