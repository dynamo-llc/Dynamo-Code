use crate::vector::read_vector_file_content::read_parameter_file_content;
use crate::vector::template_vector::render_vector_content_with_params;
use crate::vector::validate_vector::validate_vector_template_from_content;
use crate::vector::{
    Vector, VectorParameter, VectorParameterInputType, VectorParameterRequirement,
    BUILT_IN_VECTOR_DIR_PARAM,
};
use anyhow::Result;
use std::collections::HashMap;
use std::path::Path;

#[derive(Debug, thiserror::Error)]
pub enum VectorError {
    #[error("Missing required parameters: {parameters:?}")]
    MissingParams { parameters: Vec<String> },
    #[error("Invalid Vector: {source}")]
    Invalid { source: anyhow::Error },
}

fn render_vector_template<F>(
    vector_content: String,
    vector_dir: &Path,
    params: Vec<(String, String)>,
    user_prompt_fn: Option<F>,
) -> Result<(String, Vec<String>)>
where
    F: Fn(&str, &str) -> Result<String, anyhow::Error>,
{
    let vector_dir_str = vector_dir.display().to_string();

    let vector_parameters =
        validate_vector_template_from_content(&vector_content, Some(vector_dir_str.clone()))?
            .parameters;

    let (params_for_template, missing_params) =
        apply_values_to_parameters(&params, vector_parameters, &vector_dir_str, user_prompt_fn)?;

    let rendered_content = if missing_params.is_empty() {
        render_vector_content_with_params(&vector_content, &params_for_template)?
    } else {
        String::new()
    };

    Ok((rendered_content, missing_params))
}

pub fn build_vector_from_template<F>(
    vector_content: String,
    vector_dir: &Path,
    params: Vec<(String, String)>,
    user_prompt_fn: Option<F>,
) -> Result<Vector, VectorError>
where
    F: Fn(&str, &str) -> Result<String, anyhow::Error>,
{
    let (rendered_content, missing_params) =
        render_vector_template(vector_content, vector_dir, params.clone(), user_prompt_fn)
            .map_err(|source| VectorError::Invalid { source })?;

    if !missing_params.is_empty() {
        return Err(VectorError::MissingParams {
            parameters: missing_params,
        });
    }

    let mut vector = Vector::from_content(&rendered_content)
        .map_err(|source| VectorError::Invalid { source })?;

    if let Some(ref mut sub_vectors) = vector.sub_vectors {
        for sub_vector in sub_vectors {
            sub_vector.path = resolve_sub_vector_path(&sub_vector.path, vector_dir)?;
        }
    }

    Ok(vector)
}

pub fn build_vector_from_template_with_positional_params<F>(
    vector_content: String,
    vector_dir: &Path,
    params: Vec<String>,
    user_prompt_fn: Option<F>,
) -> Result<Vector, VectorError>
where
    F: Fn(&str, &str) -> Result<String, anyhow::Error>,
{
    let vector_dir_str = vector_dir.display().to_string();

    let vector_parameters =
        validate_vector_template_from_content(&vector_content, Some(vector_dir_str.clone()))
            .map_err(|source| VectorError::Invalid { source })?
            .parameters;

    let param_pairs: Vec<(String, String)> = if let Some(vector_params) = &vector_parameters {
        let required_count = vector_params.iter().filter(|p| p.default.is_none()).count();
        if params.len() < required_count {
            let required_keys: Vec<String> = vector_params
                .iter()
                .filter(|p| p.default.is_none())
                .map(|p| p.key.clone())
                .collect();
            return Err(VectorError::MissingParams {
                parameters: required_keys,
            });
        }
        vector_params
            .iter()
            .zip(params.iter())
            .map(|(rp, p)| (rp.key.clone(), p.clone()))
            .collect()
    } else {
        vec![]
    };

    build_vector_from_template(vector_content, vector_dir, param_pairs, user_prompt_fn)
}

pub fn apply_values_to_parameters<F>(
    param_map.insert(
        BUILT_IN_VECTOR_DIR_PARAM.to_string(),
        vector_dir.to_string(),
    );
    let mut missing_params: Vec<String> = Vec::new();
    for param in vector_parameters.unwrap_or_default() {
        if !param_map.contains_key(&param.key) {
            match (&param.default, &param.requirement) {
                (Some(default), _) => param_map.insert(param.key.clone(), default.clone()),
                (None, VectorParameterRequirement::UserPrompt) if user_prompt_fn.is_some() => {
                    let input_value =
                        user_prompt_fn.as_ref().unwrap()(&param.key, &param.description)?;
                    param_map.insert(param.key.clone(), input_value)
                }
                _ => {
                    missing_params.push(param.key.clone());
                    None
                }
            };
        } else if matches!(param.input_type, VectorParameterInputType::File) {
            let file_path = param_map.get(&param.key).unwrap();
            let file_content = read_parameter_file_content(file_path)?;
            param_map.insert(param.key.clone(), file_content);
        }
    }
    Ok((param_map, missing_params))
}

pub fn resolve_sub_vector_path(
    sub_vector_path: &str,
    parent_vector_dir: &Path,
) -> Result<String, VectorError> {
    let path = if Path::new(sub_vector_path).is_absolute() {
        Path::new(sub_vector_path).to_path_buf()
    } else {
        parent_vector_dir.join(sub_vector_path)
    };
    if !path.exists() {
        return Err(VectorError::Invalid {
            source: anyhow::anyhow!("Sub-Vector file does not exist: {}", path.display()),
        });
    }

    Ok(path.display().to_string())
}

#[cfg(test)]
mod tests;
