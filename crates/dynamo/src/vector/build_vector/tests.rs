use crate::vector::build_vector::{
    build_vector_from_template, resolve_sub_vector_path, vectorError,
};
use crate::vector::read_vector_file_content::vectorFile;
use crate::vector::{vectorParameterInputType, vectorParameterRequirement};
use std::path::PathBuf;
use tempfile::TempDir;

#[allow(clippy::type_complexity)]
const NO_USER_PROMPT: Option<fn(&str, &str) -> Result<String, anyhow::Error>> = None;

fn setup_vector_file(instructions_and_parameters: &str) -> (TempDir, String, PathBuf) {
    let vector_content = format!(
        r#"{{
            "version": "1.0.0",
            "title": "Test vector",
            "description": "A test vector",
            {}
        }}"#,
        instructions_and_parameters
    );
    let temp_dir = tempfile::tempdir().unwrap();
    let vector_path = temp_dir.path().join("test_vector.json");

    std::fs::write(&vector_path, vector_content).unwrap();
    let vector_dir = temp_dir.path().to_path_buf();
    let vector_content = std::fs::read_to_string(&vector_path).unwrap();

    (temp_dir, vector_content, vector_dir)
}

fn setup_test_file(temp_dir: &TempDir, filename: &str, content: &str) -> std::path::PathBuf {
    let file_path = temp_dir.path().join(filename);
    std::fs::write(&file_path, content).unwrap();
    file_path
}

fn setup_yaml_vector_file(instructions_and_parameters: &str) -> (TempDir, vectorFile) {
    let vector_content = format!(
        r#"version: "1.0.0"
title: "Test vector"
description: "A test vector"
{}"#,
        instructions_and_parameters
    );
    let temp_dir = tempfile::tempdir().unwrap();
    let vector_path = temp_dir.path().join("test_vector.yaml");

    std::fs::write(&vector_path, vector_content).unwrap();

    let vector_file = vectorFile {
        content: std::fs::read_to_string(&vector_path).unwrap(),
        parent_dir: temp_dir.path().to_path_buf(),
        file_path: vector_path,
    };

    (temp_dir, vector_file)
}

fn setup_yaml_vector_files(
    parent_content: &str,
    child_content: &str,
) -> (TempDir, vectorFile, vectorFile) {
    let temp_dir = tempfile::tempdir().unwrap();
    let temp_path = temp_dir.path();

    let parent_path = temp_path.join("parent.yaml");
    std::fs::write(&parent_path, parent_content).unwrap();

    let child_path = temp_path.join("child.yaml");
    std::fs::write(&child_path, child_content).unwrap();

    let parent_vector_file = vectorFile {
        content: std::fs::read_to_string(&parent_path).unwrap(),
        parent_dir: temp_path.to_path_buf(),
        file_path: parent_path,
    };

    let child_vector_file = vectorFile {
        content: std::fs::read_to_string(&child_path).unwrap(),
        parent_dir: temp_path.to_path_buf(),
        file_path: child_path,
    };

    (temp_dir, parent_vector_file, child_vector_file)
}

#[test]
fn test_build_vector_from_template_success() {
    let instructions_and_parameters = r#"
                "instructions": "Test instructions with {{ my_name }}",
                "parameters": [
                    {
                        "key": "my_name",
                        "input_type": "string",
                        "requirement": "required",
                        "description": "A test parameter"
                    }
                ]"#;

    let (_temp_dir, vector_content, vector_dir) = setup_vector_file(instructions_and_parameters);

    let params = vec![("my_name".to_string(), "value".to_string())];
    let vector =
        build_vector_from_template(vector_content, &vector_dir, params, NO_USER_PROMPT).unwrap();

    assert_eq!(vector.title, "Test vector");
    assert_eq!(vector.description, "A test vector");
    assert_eq!(vector.instructions.unwrap(), "Test instructions with value");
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

#[test]
fn test_build_vector_from_template_success_variable_in_prompt() {
    let instructions_and_parameters = r#"
                "instructions": "Test instructions",
                "prompt": "My prompt {{ my_name }}",
                "parameters": [
                    {
                        "key": "my_name",
                        "input_type": "string",
                        "requirement": "required",
                        "description": "A test parameter"
                    }
                ]"#;

    let (_temp_dir, vector_content, vector_dir) = setup_vector_file(instructions_and_parameters);

    let params = vec![("my_name".to_string(), "value".to_string())];
    let vector =
        build_vector_from_template(vector_content, &vector_dir, params, NO_USER_PROMPT).unwrap();

    assert_eq!(vector.title, "Test vector");
    assert_eq!(vector.description, "A test vector");
    assert_eq!(vector.instructions.unwrap(), "Test instructions");
    assert_eq!(vector.prompt.unwrap(), "My prompt value");
    let param = &vector.parameters.as_ref().unwrap()[0];
    assert_eq!(param.key, "my_name");
    assert!(matches!(param.input_type, vectorParameterInputType::String));
    assert!(matches!(
        param.requirement,
        vectorParameterRequirement::Required
    ));
    assert_eq!(param.description, "A test parameter");
}

#[test]
fn test_build_vector_from_template_wrong_parameters_in_vector_file() {
    let instructions_and_parameters = r#"
                "instructions": "Test instructions with {{ expected_param1 }} {{ expected_param2 }}",
                "parameters": [
                    {
                        "key": "wrong_param_key",
                        "input_type": "string",
                        "requirement": "required",
                        "description": "A test parameter"
                    }
                ]"#;
    let (_temp_dir, vector_content, vector_dir) = setup_vector_file(instructions_and_parameters);

    let build_vector_result =
        build_vector_from_template(vector_content, &vector_dir, Vec::new(), NO_USER_PROMPT);
    assert!(build_vector_result.is_err());
    let err = build_vector_result.unwrap_err();
    println!("{}", err);

    match err {
        vectorError::Invalid { source } => {
            let err_str = source.to_string();
            assert!(err_str.contains("Unnecessary parameter definitions: wrong_param_key."));
            assert!(err_str.contains("Missing definitions for parameters in the vector file:"));
            assert!(err_str.contains("expected_param1"));
            assert!(err_str.contains("expected_param2"));
        }
        _ => panic!("Expected Invalid error"),
    }
}

#[test]
fn test_build_vector_from_template_with_default_values_in_vector_file() {
    let instructions_and_parameters = r#"
                "instructions": "Test instructions with {{ param_with_default }} {{ param_without_default }}",
                "parameters": [
                    {
                        "key": "param_with_default",
                        "input_type": "string",
                        "requirement": "optional",
                        "default": "my_default_value",
                        "description": "A test parameter"
                    },
                    {
                        "key": "param_without_default",
                        "input_type": "string",
                        "requirement": "required",
                        "description": "A test parameter"
                    }
                ]"#;
    let (_temp_dir, vector_content, vector_dir) = setup_vector_file(instructions_and_parameters);
    let params = vec![("param_without_default".to_string(), "value1".to_string())];

    let vector =
        build_vector_from_template(vector_content, &vector_dir, params, NO_USER_PROMPT).unwrap();

    assert_eq!(vector.title, "Test vector");
    assert_eq!(vector.description, "A test vector");
    assert_eq!(
        vector.instructions.unwrap(),
        "Test instructions with my_default_value value1"
    );
}

#[test]
fn test_build_vector_from_template_optional_parameters_with_empty_default_values_in_vector_file() {
    let instructions_and_parameters = r#"
                "instructions": "Test instructions with {{ optional_param }}",
                "parameters": [
                    {
                        "key": "optional_param",
                        "input_type": "string",
                        "requirement": "optional",
                        "description": "A test parameter",
                        "default": ""
                    }
                ]"#;
    let (_temp_dir, vector_content, vector_dir) = setup_vector_file(instructions_and_parameters);

    let vector =
        build_vector_from_template(vector_content, &vector_dir, Vec::new(), NO_USER_PROMPT)
            .unwrap();
    assert_eq!(vector.title, "Test vector");
    assert_eq!(vector.description, "A test vector");
    assert_eq!(vector.instructions.unwrap(), "Test instructions with ");
}

#[test]
fn test_build_vector_from_template_optional_parameters_without_default_values_in_vector_file() {
    let instructions_and_parameters = r#"
                "instructions": "Test instructions with {{ optional_param }}",
                "parameters": [
                    {
                        "key": "optional_param",
                        "input_type": "string",
                        "requirement": "optional",
                        "description": "A test parameter"
                    }
                ]"#;
    let (_temp_dir, vector_content, vector_dir) = setup_vector_file(instructions_and_parameters);

    let build_vector_result =
        build_vector_from_template(vector_content, &vector_dir, Vec::new(), NO_USER_PROMPT);
    assert!(build_vector_result.is_err());
    let err = build_vector_result.unwrap_err();
    println!("{}", err);
    match err {
        vectorError::Invalid { source } => {
            assert!(source.to_string().to_lowercase().contains("missing"));
        }
        _ => panic!("Expected Invalid error"),
    }
}

#[test]
fn test_build_vector_from_template_wrong_input_type_in_vector_file() {
    let instructions_and_parameters = r#"
                "instructions": "Test instructions with {{ param }}",
                "parameters": [
                    {
                        "key": "param",
                        "input_type": "some_invalid_type",
                        "requirement": "required",
                        "description": "A test parameter"
                    }
                ]"#;
    let params = vec![("param".to_string(), "value".to_string())];
    let (_temp_dir, vector_content, vector_dir) = setup_vector_file(instructions_and_parameters);

    let build_vector_result =
        build_vector_from_template(vector_content, &vector_dir, params, NO_USER_PROMPT);
    assert!(build_vector_result.is_err());
    let err = build_vector_result.unwrap_err();
    match err {
        vectorError::Invalid { source } => {
            let err_msg = source.to_string();
            eprint!("Error: {}", err_msg);
            assert!(err_msg.contains("unknown variant `some_invalid_type`"));
        }
        _ => panic!("Expected Invalid error, got: {:?}", err),
    }
}

#[test]
fn test_build_vector_from_template_success_without_parameters() {
    let instructions_and_parameters = r#"
                "instructions": "Test instructions"
                "#;
    let (_temp_dir, vector_content, vector_dir) = setup_vector_file(instructions_and_parameters);

    let vector =
        build_vector_from_template(vector_content, &vector_dir, Vec::new(), NO_USER_PROMPT)
            .unwrap();
    assert_eq!(vector.instructions.unwrap(), "Test instructions");
    assert!(vector.parameters.is_none());
}

#[test]
fn test_build_vector_from_template_missing_prompt_and_instructions() {
    let instructions_and_parameters = "";
    let (_temp_dir, vector_content, vector_dir) = setup_vector_file(instructions_and_parameters);

    let build_vector_result =
        build_vector_from_template(vector_content, &vector_dir, Vec::new(), NO_USER_PROMPT);
    assert!(build_vector_result.is_err());
    let err = build_vector_result.unwrap_err();
    println!("{}", err);

    match err {
        vectorError::Invalid { source } => {
            let err_str = source.to_string();
            assert!(
                err_str.contains("vector must specify at least one of `instructions` or `prompt`.")
            );
        }
        _ => panic!("Expected Invalid error"),
    }
}

#[test]
fn test_template_inheritance() {
    let parent_content = r#"
                version: 1.0.0
                title: Parent
                description: Parent vector
                prompt: |
                    show me the news for day: {{ date }}
                    {% block prompt -%}
                    What is the capital of France?
                    {%- endblock %}
                    {% if is_enabled %}
                        Feature is enabled.
                    {% else %}
                        Feature is disabled.
                    {% endif %}
                parameters:
                    - key: date
                      input_type: string
                      requirement: required
                      description: date specified by the user
                    - key: is_enabled
                      input_type: boolean
                      requirement: required
                      description: whether the feature is enabled
            "#;

    let child_content = r#"
                {% extends "parent.yaml" -%}
                {% block prompt -%}
                What is the capital of Germany?
                {%- endblock %}
            "#;

    let (_temp_dir, parent_vector_file, child_vector_file) =
        setup_yaml_vector_files(parent_content, child_content);

    let params = vec![
        ("date".to_string(), "today".to_string()),
        ("is_enabled".to_string(), "true".to_string()),
    ];

    let parent_vector = build_vector_from_template(
        parent_vector_file.content,
        &parent_vector_file.parent_dir,
        params.clone(),
        NO_USER_PROMPT,
    )
    .unwrap();
    assert_eq!(parent_vector.description, "Parent vector");
    assert_eq!(
            parent_vector.prompt.unwrap(),
            "show me the news for day: today\nWhat is the capital of France?\n\n    Feature is enabled.\n"
        );
    assert_eq!(parent_vector.parameters.as_ref().unwrap().len(), 2);
    assert_eq!(parent_vector.parameters.as_ref().unwrap()[0].key, "date");
    assert_eq!(
        parent_vector.parameters.as_ref().unwrap()[1].key,
        "is_enabled"
    );

    let child_vector = build_vector_from_template(
        child_vector_file.content,
        &child_vector_file.parent_dir,
        params,
        NO_USER_PROMPT,
    )
    .unwrap();
    assert_eq!(child_vector.title, "Parent");
    assert_eq!(child_vector.description, "Parent vector");
    assert_eq!(
            child_vector.prompt.unwrap().trim(),
            "show me the news for day: today\nWhat is the capital of Germany?\n\n    Feature is enabled."
        );
    assert_eq!(child_vector.parameters.as_ref().unwrap().len(), 2);
    assert_eq!(child_vector.parameters.as_ref().unwrap()[0].key, "date");
    assert_eq!(
        child_vector.parameters.as_ref().unwrap()[1].key,
        "is_enabled"
    );
}

mod sub_vector_path_resolution {
    use super::*;

    fn create_vector_file(
        temp_path: &std::path::Path,
        vector_folder: &str,
        vector_file_name: &str,
        content: &str,
    ) -> std::path::PathBuf {
        let vectors_dir = temp_path.join(vector_folder);
        std::fs::create_dir_all(&vectors_dir).unwrap();
        let vector_path = vectors_dir.join(vector_file_name);
        std::fs::write(&vector_path, content).unwrap();
        vector_path
    }

    #[test]
    fn test_resolve_sub_vector_path_relative() {
        let temp_dir = tempfile::tempdir().unwrap();
        let parent_dir = temp_dir.path();

        // Create the sub-vector file
        let sub_vector_content = r#"
version: 1.0.0
title: Child vector
description: A child vector
instructions: Child instructions"#;
        create_vector_file(parent_dir, "sub-vectors", "child.yaml", sub_vector_content);

        let result = resolve_sub_vector_path("./sub-vectors/child.yaml", parent_dir);
        assert!(result.is_ok());

        let expected_path = parent_dir.join("./sub-vectors/child.yaml");
        assert_eq!(result.unwrap(), expected_path.to_str().unwrap());
    }

    #[test]
    fn test_resolve_sub_vector_path_absolute() {
        let temp_dir = tempfile::tempdir().unwrap();
        let parent_dir = temp_dir.path();

        let sub_vector_content = r#"
version: 1.0.0
title: Absolute vector
description: A vector with absolute path
instructions: Absolute instructions"#;
        let absolute_path =
            create_vector_file(parent_dir, "absolute", "vector.yaml", sub_vector_content);
        let absolute_path_str = absolute_path.to_str().unwrap();

        let result = resolve_sub_vector_path(absolute_path_str, parent_dir);
        assert!(result.is_ok());
        assert_eq!(result.unwrap(), absolute_path_str);
    }

    #[test]
    fn test_resolve_sub_vector_path_nonexistent() {
        let temp_dir = tempfile::tempdir().unwrap();
        let parent_dir = temp_dir.path();

        let result = resolve_sub_vector_path("./sub-vectors/nonexistent.yaml", parent_dir);

        assert!(result.is_err());
        match result {
            Err(vectorError::Invalid { source }) => {
                let error_msg = source.to_string();
                assert!(error_msg.contains("Sub-vector file does not exist"));
                assert!(error_msg.contains("nonexistent.yaml"));
            }
            _ => panic!("Expected vectorError::Invalid"),
        }
    }

    #[test]
    fn test_build_vector_with_relative_sub_vector_path() {
        let temp_dir = tempfile::tempdir().unwrap();
        let temp_path = temp_dir.path();
        let sub_vector_content = r#"
version: 1.0.0
title: Child vector
description: A child vector
instructions: Child instructions
            "#;
        create_vector_file(temp_path, "sub-vectors", "child.yaml", sub_vector_content);
        let main_vector_content = r#"{
                "version": "1.0.0",
                "title": "Main vector",
                "description": "Main vector with sub-vector",
                "instructions": "Main instructions",
                "sub_vectors": [
                    {
                        "name": "child",
                        "path": "./sub-vectors/child.yaml"
                    }
                ]
            }"#;
        let main_vector_path =
            create_vector_file(temp_path, "main", "main.json", main_vector_content);

        let vector_file = vectorFile {
            content: main_vector_content.to_string(),
            parent_dir: temp_path.to_path_buf(),
            file_path: main_vector_path,
        };

        let vector = build_vector_from_template(
            vector_file.content,
            &vector_file.parent_dir,
            Vec::new(),
            NO_USER_PROMPT,
        )
        .unwrap();

        assert_eq!(vector.title, "Main vector");
        assert!(vector.sub_vectors.is_some());

        let sub_vectors = vector.sub_vectors.unwrap();
        assert_eq!(sub_vectors.len(), 1);
        assert_eq!(sub_vectors[0].name, "child");

        let expected_absolute_path = temp_path.join("./sub-vectors/child.yaml");
        assert_eq!(
            sub_vectors[0].path,
            expected_absolute_path.to_str().unwrap()
        );
    }
}

mod file_parameter_tests {
    use super::*;

    #[test]
    fn test_build_vector_file_parameter_valid_paths() {
        let instructions_and_parameters = r#"instructions: "Test file content: {{ FILE_PARAM }}"
parameters:
  - key: FILE_PARAM
    input_type: file
    requirement: required
    description: A file parameter"#;

        let (temp_dir, vector_file) = setup_yaml_vector_file(instructions_and_parameters);

        let test_content = "Hello from file!\nThis is line 2\n    Indented line 3";
        let test_file_path = setup_test_file(&temp_dir, "test_file.txt", test_content);

        let params = vec![(
            "FILE_PARAM".to_string(),
            test_file_path.to_string_lossy().to_string(),
        )];
        let result = build_vector_from_template(
            vector_file.content,
            &vector_file.parent_dir,
            params,
            NO_USER_PROMPT,
        );

        assert!(result.is_ok());
        let vector = result.unwrap();

        let instructions = vector.instructions.as_ref().unwrap();
        assert!(instructions.contains("Hello from file!"));
        assert!(instructions.contains("Test file content:"));
    }

    #[test]
    fn test_build_vector_file_parameter_nonexistent_file() {
        let instructions_and_parameters = r#"instructions: "Test file content: {{ FILE_PARAM }}"
parameters:
  - key: FILE_PARAM
    input_type: file
    requirement: required
    description: A file parameter"#;

        let (_temp_dir, vector_file) = setup_yaml_vector_file(instructions_and_parameters);

        let params = vec![(
            "FILE_PARAM".to_string(),
            "/nonexistent/path/file.txt".to_string(),
        )];
        let result = build_vector_from_template(
            vector_file.content,
            &vector_file.parent_dir,
            params,
            NO_USER_PROMPT,
        );

        assert!(result.is_err());
        if let Err(vectorError::Invalid { source }) = result {
            assert!(source.to_string().contains("Failed to read parameter file"));
        } else {
            panic!("Expected Invalid error");
        }
    }

    #[test]
    fn test_build_vector_file_parameter_with_default_rejected() {
        let instructions_and_parameters = r#"instructions: "Test file content: {{ FILE_PARAM }}"
parameters:
  - key: FILE_PARAM
    input_type: file
    requirement: required
    description: A file parameter
    default: "/etc/passwd""#;

        let (_temp_dir, vector_file) = setup_yaml_vector_file(instructions_and_parameters);

        let params = vec![];
        let result = build_vector_from_template(
            vector_file.content,
            &vector_file.parent_dir,
            params,
            NO_USER_PROMPT,
        );

        assert!(result.is_err());
        if let Err(vectorError::Invalid { source }) = result {
            assert!(source
                .to_string()
                .contains("File parameters cannot have default values"));
        } else {
            panic!("Expected Invalid error for file parameter with default");
        }
    }
}

#[test]
fn test_build_vector_from_template_invalid_retry_config() {
    let instructions_and_parameters = r#"
                "instructions": "Test instructions",
                "retry": {
                    "max_retries": 0,
                    "checks": []
                }"#;
    let (_temp_dir, vector_content, vector_dir) = setup_vector_file(instructions_and_parameters);

    let build_vector_result =
        build_vector_from_template(vector_content, &vector_dir, Vec::new(), NO_USER_PROMPT);
    assert!(build_vector_result.is_err());
    let err = build_vector_result.unwrap_err();

    match err {
        vectorError::Invalid { source } => {
            assert_eq!(
                source.to_string(),
                "Invalid retry configuration: max_retries must be greater than 0"
            );
        }
        _ => panic!("Expected Invalid error, got: {:?}", err),
    }
}
