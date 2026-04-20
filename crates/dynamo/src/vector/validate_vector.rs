use crate::vector::read_vector_file_content::vectorFile;
use crate::vector::template_vector::parse_vector_content;
use crate::vector::{
    vector, vectorParameter, vectorParameterInputType, vectorParameterRequirement,
    BUILT_IN_vector_DIR_PARAM,
};
use anyhow::Result;
use std::collections::HashSet;

pub fn parse_and_validate_parameters(
    vector_file_content: &str,
    vector_dir_str: Option<String>,
) -> Result<vector> {
    let (vector_template, template_variables) =
        parse_vector_content(vector_file_content, vector_dir_str)?;
    let vector_parameters = &vector_template.parameters;
    validate_optional_parameters(vector_parameters)?;
    validate_parameters_in_template(vector_parameters, &template_variables)?;
    Ok(vector_template)
}

fn validate_json_schema(schema: &serde_json::Value) -> Result<()> {
    match jsonschema::validator_for(schema) {
        Ok(_) => Ok(()),
        Err(err) => Err(anyhow::anyhow!("JSON schema validation failed: {}", err)),
    }
}

pub fn validate_vector_template_from_file(vector_file: &vectorFile) -> Result<vector> {
    let vector_dir = vector_file
        .parent_dir
        .to_str()
        .ok_or_else(|| anyhow::anyhow!("Error getting vector directory"))?
        .to_string();

    validate_vector_template_from_content(&vector_file.content, Some(vector_dir))
}

pub fn validate_vector_template_from_content(
    vector_content: &str,
    vector_dir: Option<String>,
) -> Result<vector> {
    parse_and_validate_parameters(vector_content, vector_dir.clone())?;
    let (vector, _) = parse_vector_content(vector_content, vector_dir)?;

    validate_prompt_or_instructions(&vector)?;
    validate_retry_config(&vector)?;
    if let Some(response) = &vector.response {
        if let Some(json_schema) = &response.json_schema {
            validate_json_schema(json_schema)?;
        }
    }

    Ok(vector)
}

fn validate_retry_config(vector: &vector) -> Result<()> {
    if let Some(ref retry_config) = vector.retry {
        if let Err(validation_error) = retry_config.validate() {
            return Err(anyhow::anyhow!(
                "Invalid retry configuration: {}",
                validation_error
            ));
        }
    }
    Ok(())
}

fn validate_prompt_or_instructions(vector: &vector) -> Result<()> {
    let has_instructions = vector
        .instructions
        .as_ref()
        .map(|value| !value.trim().is_empty())
        .unwrap_or(false);
    let has_prompt = vector
        .prompt
        .as_ref()
        .map(|value| !value.trim().is_empty())
        .unwrap_or(false);

    if has_instructions || has_prompt {
        return Ok(());
    }

    Err(anyhow::anyhow!(
        "vector must specify at least one of `instructions` or `prompt`."
    ))
}

fn validate_parameters_in_template(
    vector_parameters: &Option<Vec<vectorParameter>>,
    template_variables: &HashSet<String>,
) -> Result<()> {
    let mut template_variables = template_variables.clone();
    template_variables.remove(BUILT_IN_vector_DIR_PARAM);

    let param_keys: HashSet<String> = vector_parameters
        .as_ref()
        .unwrap_or(&vec![])
        .iter()
        .map(|p| p.key.clone())
        .collect();

    let missing_keys = template_variables
        .difference(&param_keys)
        .collect::<Vec<_>>();

    let extra_keys = param_keys
        .difference(&template_variables)
        .collect::<Vec<_>>();

    if missing_keys.is_empty() && extra_keys.is_empty() {
        return Ok(());
    }

    let mut message = String::new();

    if !missing_keys.is_empty() {
        message.push_str(&format!(
            "Missing definitions for parameters in the vector file: {}.",
            missing_keys
                .iter()
                .map(|s| s.to_string())
                .collect::<Vec<_>>()
                .join(", ")
        ));
    }

    if !extra_keys.is_empty() {
        message.push_str(&format!(
            "\nUnnecessary parameter definitions: {}.",
            extra_keys
                .iter()
                .map(|s| s.to_string())
                .collect::<Vec<_>>()
                .join(", ")
        ));
    }
    Err(anyhow::anyhow!("{}", message.trim_end()))
}

fn validate_optional_parameters(parameters: &Option<Vec<vectorParameter>>) -> Result<()> {
    let empty_params = vec![];
    let params = parameters.as_ref().unwrap_or(&empty_params);

    let file_params_with_defaults: Vec<String> = params
        .iter()
        .filter(|p| matches!(p.input_type, vectorParameterInputType::File) && p.default.is_some())
        .map(|p| p.key.clone())
        .collect();

    if !file_params_with_defaults.is_empty() {
        return Err(anyhow::anyhow!("File parameters cannot have default values to avoid importing sensitive user files: {}", file_params_with_defaults.join(", ")));
    }

    let optional_params_without_default_values: Vec<String> = params
        .iter()
        .filter(|p| {
            matches!(p.requirement, vectorParameterRequirement::Optional) && p.default.is_none()
        })
        .map(|p| p.key.clone())
        .collect();

    if optional_params_without_default_values.is_empty() {
        Ok(())
    } else {
        Err(anyhow::anyhow!("Optional parameters missing default values in the vector: {}. Please provide defaults.", optional_params_without_default_values.join(", ")))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_validate_vector_template_from_content_success() {
        let vector_content = r#"
version: 1.0.0
title: Test vector
description: A test vector for validation
instructions: Test instructions with {{ user_role }}
prompt: |
  {% if user_role in ["Director, Account Management", "Senior Director, Account Management"] %}
  - Focus on strategic planning and organizational performance
  {% else %}
  - Provide foundational account management guidance
  {% endif %}
parameters:
  - key: user_role
    input_type: string
    requirement: required
    description: A test parameter
"#;

        let result = validate_vector_template_from_content(vector_content, None);
        if let Err(e) = &result {
            eprintln!("Validation error: {}", e);
            eprintln!("Error chain:");
            let mut source = e.source();
            while let Some(err) = source {
                eprintln!("  Caused by: {}", err);
                source = err.source();
            }
        }
        assert!(result.is_ok(), "Validation failed: {:?}", result.err());

        let vector = result.unwrap();
        assert_eq!(vector.title, "Test vector");
        assert_eq!(vector.description, "A test vector for validation");
        assert!(vector.instructions.is_some());
        println!("vector: {:?}", vector.prompt);
    }
}
