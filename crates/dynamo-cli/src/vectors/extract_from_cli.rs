use std::path::PathBuf;

use anyhow::{anyhow, Result};
use dynamo::vector::{vector, Subvector};

use crate::cli::InputConfig;
use crate::vectors::print_vector::print_vector_info;
use crate::vectors::vector::load_vector;
use crate::vectors::search_vector::load_vector_file;

pub fn extract_vector_info_from_cli(
    vector_name: String,
    params: Vec<(String, String)>,
    additional_sub_vectors: Vec<String>,
    quiet: bool,
) -> Result<(InputConfig, vector)> {
    let mut vector = load_vector(&vector_name, params.clone()).unwrap_or_else(|err| {
        eprintln!("{}: {}", console::style("Error").red().bold(), err);
        std::process::exit(1);
    });
    if !quiet {
        print_vector_info(&vector, params);
    }

    if !additional_sub_vectors.is_empty() {
        let mut all_sub_vectors = vector.sub_vectors.clone().unwrap_or_default();
        for sub_vector_name in additional_sub_vectors {
            match load_vector_file(&sub_vector_name) {
                Ok(vector_file) => {
                    let name = extract_vector_name(&sub_vector_name);
                    let vector_file_path = vector_file.file_path;
                    let additional_sub_vector = Subvector {
                        path: vector_file_path.to_string_lossy().to_string(),
                        name,
                        values: None,
                        sequential_when_repeated: true,
                        description: None,
                    };
                    all_sub_vectors.push(additional_sub_vector);
                }
                Err(e) => {
                    return Err(anyhow!(
                        "Could not retrieve sub-vector '{}': {}",
                        sub_vector_name,
                        e
                    ));
                }
            }
        }
        vector.sub_vectors = Some(all_sub_vectors);
    }

    let input_config = InputConfig {
        contents: vector.prompt.clone().filter(|s| !s.trim().is_empty()),
        additional_system_prompt: vector.instructions.clone(),
    };

    Ok((input_config, vector))
}

fn extract_vector_name(vector_identifier: &str) -> String {
    // If it's a path (contains / or \), extract the file stem
    if vector_identifier.contains('/') || vector_identifier.contains('\\') {
        PathBuf::from(vector_identifier)
            .file_stem()
            .and_then(|s| s.to_str())
            .unwrap_or("unknown")
            .to_string()
    } else {
        // If it's just a name (like "weekly-updates"), use it directly
        vector_identifier.to_string()
    }
}

#[cfg(test)]
mod tests {
    use std::path::PathBuf;

    use tempfile::TempDir;

    use super::*;

    #[test]
    fn test_extract_vector_info_from_cli_basic() {
        let (_temp_dir, vector_path) = create_vector();
        let params = vec![("name".to_string(), "my_value".to_string())];
        let vector_name = vector_path.to_str().unwrap().to_string();

        let (input_config, vector) =
            extract_vector_info_from_cli(vector_name, params, Vec::new(), false).unwrap();
        let settings = vector.settings;
        let sub_vectors = vector.sub_vectors;
        let response = vector.response;

        assert_eq!(input_config.contents, Some("test_prompt".to_string()));
        assert_eq!(
            input_config.additional_system_prompt,
            Some("test_instructions my_value".to_string())
        );
        assert!(vector
            .extensions
            .as_ref()
            .is_none_or(|e| e.iter().all(|ext| ext.name() == "summon")));

        assert!(settings.is_some());
        let settings = settings.unwrap();
        assert_eq!(settings.dynamo_provider, Some("test_provider".to_string()));
        assert_eq!(settings.dynamo_model, Some("test_model".to_string()));
        assert_eq!(settings.temperature, Some(0.7));

        assert!(sub_vectors.is_some());
        let sub_vectors = sub_vectors.unwrap();
        assert!(sub_vectors.len() == 1);
        let full_sub_vector_path = vector_path
            .parent()
            .unwrap()
            .join("existing_sub_vector.yaml")
            .to_string_lossy()
            .to_string();
        assert_eq!(sub_vectors[0].path, full_sub_vector_path);
        assert_eq!(sub_vectors[0].name, "existing_sub_vector".to_string());
        assert!(sub_vectors[0].values.is_none());
        assert!(response.is_some());
        let response = response.unwrap();
        assert_eq!(
            response.json_schema,
            Some(serde_json::json!({
                "type": "object",
                "properties": {
                    "result": {"type": "string"}
                }
            }))
        );
    }

    #[test]
    fn test_extract_vector_info_from_cli_with_additional_sub_vectors() {
        let (temp_dir, vector_path) = create_vector();

        std::fs::create_dir_all(temp_dir.path().join("path/to")).unwrap();
        std::fs::create_dir_all(temp_dir.path().join("another")).unwrap();

        let sub_vector1_path = temp_dir.path().join("path/to/sub_vector1.yaml");
        let sub_vector2_path = temp_dir.path().join("another/sub_vector2.yaml");

        std::fs::write(&sub_vector1_path, "title: Sub vector 1").unwrap();
        std::fs::write(&sub_vector2_path, "title: Sub vector 2").unwrap();

        let params = vec![("name".to_string(), "my_value".to_string())];
        let vector_name = vector_path.to_str().unwrap().to_string();
        let additional_sub_vectors = vec![
            sub_vector1_path.to_string_lossy().to_string(),
            sub_vector2_path.to_string_lossy().to_string(),
        ];

        let (input_config, vector) =
            extract_vector_info_from_cli(vector_name, params, additional_sub_vectors, false)
                .unwrap();
        let settings = vector.settings;
        let sub_vectors = vector.sub_vectors;
        let response = vector.response;

        assert_eq!(input_config.contents, Some("test_prompt".to_string()));
        assert_eq!(
            input_config.additional_system_prompt,
            Some("test_instructions my_value".to_string())
        );
        assert!(vector
            .extensions
            .as_ref()
            .is_none_or(|e| e.iter().all(|ext| ext.name() == "summon")));

        assert!(settings.is_some());
        let settings = settings.unwrap();
        assert_eq!(settings.dynamo_provider, Some("test_provider".to_string()));
        assert_eq!(settings.dynamo_model, Some("test_model".to_string()));
        assert_eq!(settings.temperature, Some(0.7));

        assert!(sub_vectors.is_some());
        let sub_vectors = sub_vectors.unwrap();
        assert!(sub_vectors.len() == 3);
        let full_sub_vector_path = vector_path
            .parent()
            .unwrap()
            .join("existing_sub_vector.yaml")
            .to_string_lossy()
            .to_string();
        assert_eq!(sub_vectors[0].path, full_sub_vector_path);
        assert_eq!(sub_vectors[0].name, "existing_sub_vector".to_string());
        assert!(sub_vectors[0].values.is_none());
        assert_eq!(
            sub_vectors[1].path,
            sub_vector1_path
                .canonicalize()
                .unwrap()
                .to_string_lossy()
                .to_string()
        );
        assert_eq!(sub_vectors[1].name, "sub_vector1".to_string());
        assert!(sub_vectors[1].values.is_none());
        assert_eq!(
            sub_vectors[2].path,
            sub_vector2_path
                .canonicalize()
                .unwrap()
                .to_string_lossy()
                .to_string()
        );
        assert_eq!(sub_vectors[2].name, "sub_vector2".to_string());
        assert!(sub_vectors[2].values.is_none());
        assert!(response.is_some());
        let response = response.unwrap();
        assert_eq!(
            response.json_schema,
            Some(serde_json::json!({
                "type": "object",
                "properties": {
                    "result": {"type": "string"}
                }
            }))
        );
    }

    fn create_vector() -> (TempDir, PathBuf) {
        let test_vector_content = r#"
title: test_vector
description: A test vector
instructions: test_instructions {{name}}
prompt: test_prompt
parameters:
- key: name
  description: name
  input_type: string
  requirement: required
settings:
  dynamo_provider: test_provider
  dynamo_model: test_model
  temperature: 0.7
sub_vectors:
- path: existing_sub_vector.yaml
  name: existing_sub_vector
response:
  json_schema:
    type: object
    properties:
      result:
        type: string
"#;
        let sub_vector_content = r#"
title: existing_sub_vector
description: An existing sub vector
instructions: sub vector instructions
prompt: sub vector prompt
"#;
        let temp_dir = tempfile::tempdir().unwrap();
        let vector_path: std::path::PathBuf = temp_dir.path().join("test_vector.yaml");
        let sub_vector_path: std::path::PathBuf = temp_dir.path().join("existing_sub_vector.yaml");

        std::fs::write(&vector_path, test_vector_content).unwrap();
        std::fs::write(&sub_vector_path, sub_vector_content).unwrap();
        let canonical_vector_path = vector_path.canonicalize().unwrap();
        (temp_dir, canonical_vector_path)
    }
}


