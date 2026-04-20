use crate::vectors::print_vector::{
    missing_parameters_command_line, print_vector_explanation,
    print_required_parameters_for_template,
};
use crate::vectors::search_vector::load_vector_file;
use crate::vectors::secret_discovery::{discover_vector_secrets, SecretRequirement};
use anyhow::Result;
use dynamo::config::Config;
use dynamo::vector::build_vector::{
    apply_values_to_parameters, build_vector_from_template, vectorError,
};
use dynamo::vector::validate_vector::parse_and_validate_parameters;
use dynamo::vector::vector;

fn create_user_prompt_callback() -> impl Fn(&str, &str) -> Result<String> {
    |key: &str, description: &str| -> Result<String> {
        let input_value =
            cliclack::input(format!("Please enter {} ({})", key, description)).interact()?;
        Ok(input_value)
    }
}

pub fn load_vector(vector_name: &str, params: Vec<(String, String)>) -> Result<vector> {
    let vector_file = load_vector_file(vector_name)?;
    let vector_content = vector_file.content;
    let vector_dir = vector_file.parent_dir;
    match build_vector_from_template(
        vector_content,
        &vector_dir,
        params,
        Some(create_user_prompt_callback()),
    ) {
        Ok(vector) => {
            let secret_requirements = discover_vector_secrets(&vector);
            if let Err(e) = collect_missing_secrets(&secret_requirements) {
                eprintln!(
                    "Warning: Failed to collect some secrets: {}. vector will continue to run.",
                    e
                );
            }
            Ok(vector)
        }
        Err(vectorError::MissingParams { parameters }) => Err(anyhow::anyhow!(
            "Please provide the following parameters in the command line: {}",
            missing_parameters_command_line(parameters)
        )),
        Err(e) => Err(anyhow::anyhow!(e.to_string())),
    }
}

/// Collects missing secrets from the user interactively
///
/// This function checks if each required secret exists in the keyring.
/// For missing secrets, it prompts the user interactively and stores them
/// using the scoped key to prevent collisions.
///
/// # Arguments
/// * `requirements` - Vector of SecretRequirement objects to collect
///
/// # Returns
/// Result indicating success or failure of the collection process
pub fn collect_missing_secrets(requirements: &[SecretRequirement]) -> Result<()> {
    if requirements.is_empty() {
        return Ok(());
    }

    let config = Config::global();
    let mut missing_secrets = Vec::new();

    for req in requirements {
        match config.get_secret::<String>(&req.key) {
            Ok(_) => continue, // Secret exists
            Err(_) => missing_secrets.push(req),
        }
    }

    if missing_secrets.is_empty() {
        return Ok(());
    }

    println!(
        "🔐 This vector uses {} secret(s) that are not yet configured (press ESC to skip any that are optional):",
        missing_secrets.len()
    );

    for req in &missing_secrets {
        println!("\n📋 Extension: {}", req.extension_name);
        println!("🔑 Secret: {}", req.key);

        let value = cliclack::password(format!(
            "Enter {} ({}) - press ESC to skip",
            req.key,
            req.description()
        ))
        .mask('▪')
        .interact()
        .unwrap_or_else(|_| String::new());

        if !value.trim().is_empty() {
            if let Err(e) = config.set_secret(&req.key, &value) {
                println!("⚠️  Failed to store secret in secure storage: {}. Secret available for this session only.", e);
                println!(
                    "   Consider setting {} as an environment variable for future use.",
                    req.key
                );
            } else {
                println!("✅ Secret stored securely for {}", req.extension_name);
            }
        } else {
            println!("⏭️  Skipped {} for {}", req.key, req.extension_name);
        }
    }

    if !missing_secrets.is_empty() {
        println!("\n🎉 Secret collection complete! vector execution will now continue.");
    }

    Ok(())
}

pub fn render_vector_as_yaml(vector_name: &str, params: Vec<(String, String)>) -> Result<()> {
    let vector = load_vector(vector_name, params)?;
    match serde_yaml::to_string(&vector) {
        Ok(yaml_content) => {
            println!("{}", yaml_content);
            Ok(())
        }
        Err(_) => {
            eprintln!("Failed to serialize vector to YAML");
            std::process::exit(1);
        }
    }
}

pub fn explain_vector(vector_name: &str, params: Vec<(String, String)>) -> Result<()> {
    let vector_file = load_vector_file(vector_name)?;
    let vector_dir_str = vector_file.parent_dir.display().to_string();
    let vector_file_content = &vector_file.content;
    let vector_template =
        parse_and_validate_parameters(vector_file_content, Some(vector_dir_str.clone()))?;
    let vector_parameters = vector_template.parameters.clone();

    let (params_for_template, missing_params) = apply_values_to_parameters(
        &params,
        vector_parameters,
        &vector_dir_str,
        None::<fn(&str, &str) -> Result<String>>,
    )?;
    print_vector_explanation(&vector_template);
    print_required_parameters_for_template(params_for_template, missing_params);

    Ok(())
}

#[cfg(test)]
mod tests {
    use dynamo::vector::{vectorParameterInputType, vectorParameterRequirement};

    use crate::vectors::vector::load_vector;

    mod load_vector {
        use super::*;
        #[test]
        fn test_load_vector_success() {
            let vector_content = r#"{
                "version": "1.0.0",
                "title": "Test vector",
                "description": "A test vector",
                "instructions": "Test instructions with {{ my_name }}",
                "parameters": [
                    {
                        "key": "my_name",
                        "input_type": "string",
                        "requirement": "required",
                        "description": "A test parameter"
                    }
                ]
            }"#;
            let temp_dir = tempfile::tempdir().unwrap();
            let vector_path = temp_dir.path().join("test_vector.json");
            std::fs::write(&vector_path, vector_content).unwrap();

            let params = vec![("my_name".to_string(), "value".to_string())];
            let vector = load_vector(vector_path.to_str().unwrap(), params).unwrap();

            assert_eq!(vector.title, "Test vector");
            assert_eq!(vector.description, "A test vector");
            assert_eq!(vector.instructions.unwrap(), "Test instructions with value");
            // Verify parameters match vector definition
            assert_eq!(vector.parameters.as_ref().unwrap().len(), 1);
            let param = &vector.parameters.as_ref().unwrap()[0];
            assert_eq!(param.key, "my_name");
            assert!(matches!(param.input_type, vectorParameterInputType::String));
            assert!(matches!(
                param.requirement,
                vectorParameterRequirement::Required
            ));
            assert_eq!(param.description, "A test parameter");
        }
    }
}

