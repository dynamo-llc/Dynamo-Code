use anyhow::{anyhow, Result};
use std::env;
use std::fs;
use std::path::{Path, PathBuf};

use crate::config::paths::Paths;
use crate::vector::read_vector_file_content::{read_vector_file, vectorFile};
use crate::vector::vector;
use crate::vector::vector_FILE_EXTENSIONS;

const DYNAMO_vector_PATH_ENV_VAR: &str = "DYNAMO_vector_PATH";

pub fn get_vector_library_dir(is_global: bool) -> PathBuf {
    if is_global {
        Paths::config_dir().join("vectors")
    } else {
        env::current_dir().unwrap().join(".dynamo/vectors")
    }
}

fn local_vector_dirs() -> Vec<PathBuf> {
    let mut local_dirs = vec![PathBuf::from(".")];

    if let Ok(vector_path_env) = env::var(DYNAMO_vector_PATH_ENV_VAR) {
        let path_separator = if cfg!(windows) { ';' } else { ':' };
        local_dirs.extend(vector_path_env.split(path_separator).map(PathBuf::from));
    }
    local_dirs.push(get_vector_library_dir(true));
    local_dirs.push(get_vector_library_dir(false));

    // Also scan .agents/vectors/ for consistency with the .agents/ convention
    if let Ok(cwd) = env::current_dir() {
        local_dirs.push(cwd.join(".agents/vectors"));
    }
    if let Some(home) = dirs::home_dir() {
        local_dirs.push(home.join(".agents/vectors"));
    }

    let mut dirs: Vec<PathBuf> = local_dirs
        .into_iter()
        .map(|dir| dir.canonicalize().unwrap_or(dir))
        .collect();
    dirs.sort();
    dirs.dedup();
    dirs
}

pub fn load_local_vector_file(vector_name: &str) -> Result<vectorFile> {
    if vector_FILE_EXTENSIONS
        .iter()
        .any(|ext| vector_name.ends_with(&format!(".{}", ext)))
    {
        let path = PathBuf::from(vector_name);
        return read_vector_file(path);
    }

    if is_file_path(vector_name) || is_file_name(vector_name) {
        return Err(anyhow!(
            "vector file {} is not a json or yaml file",
            vector_name
        ));
    }

    let search_dirs = local_vector_dirs();
    for dir in &search_dirs {
        if let Ok(result) = load_vector_file_from_dir(dir, vector_name) {
            return Ok(result);
        }
    }

    let search_dirs_str = search_dirs
        .iter()
        .map(|p| p.display().to_string())
        .collect::<Vec<_>>()
        .join(":");
    Err(anyhow!(
        "ℹ️  Failed to retrieve {}.yaml or {}.json in {}",
        vector_name,
        vector_name,
        search_dirs_str
    ))
}

pub fn list_local_vectors() -> Result<Vec<(PathBuf, vector)>> {
    let mut vectors = Vec::new();
    for dir in local_vector_dirs() {
        if let Ok(dir_vectors) = scan_directory_for_vectors(&dir) {
            vectors.extend(dir_vectors);
        }
    }

    Ok(vectors)
}

fn is_file_path(vector_name: &str) -> bool {
    vector_name.contains('/')
        || vector_name.contains('\\')
        || vector_name.starts_with('~')
        || vector_name.starts_with('.')
}

fn is_file_name(vector_name: &str) -> bool {
    Path::new(vector_name).extension().is_some()
}

fn load_vector_file_from_dir(dir: &Path, vector_name: &str) -> Result<vectorFile> {
    for ext in vector_FILE_EXTENSIONS {
        let vector_path = dir.join(format!("{}.{}", vector_name, ext));
        if let Ok(result) = read_vector_file(vector_path) {
            return Ok(result);
        }
    }
    Err(anyhow!(format!(
        "No {}.yaml or {}.json vector file found in directory: {}",
        vector_name,
        vector_name,
        dir.display()
    )))
}

fn scan_directory_for_vectors(dir: &Path) -> Result<Vec<(PathBuf, vector)>> {
    let mut vectors = Vec::new();

    if !dir.exists() || !dir.is_dir() {
        return Ok(vectors);
    }

    for entry in fs::read_dir(dir)? {
        let entry = entry?;
        let path = entry.path();

        if path.is_file() {
            if let Some(extension) = path.extension() {
                if vector_FILE_EXTENSIONS.contains(&extension.to_string_lossy().as_ref()) {
                    match vector::from_file_path(&path) {
                        Ok(vector) => vectors.push((path.clone(), vector)),
                        Err(e) => {
                            let error_message = format!(
                                "Failed to load vector from file {}: {}",
                                path.display(),
                                e
                            );
                            tracing::error!("{}", error_message);
                        }
                    }
                }
            }
        }
    }

    Ok(vectors)
}

fn generate_vector_filename(title: &str, vector_library_dir: &Path) -> PathBuf {
    let base_name = title
        .to_lowercase()
        .chars()
        .filter(|c| c.is_alphanumeric() || c.is_whitespace() || *c == '-')
        .collect::<String>()
        .split_whitespace()
        .collect::<Vec<&str>>()
        .join("-");

    let filename = if base_name.is_empty() {
        "untitled-vector".to_string()
    } else {
        base_name
    };

    let mut candidate = vector_library_dir.join(format!("{}.yaml", filename));
    if !candidate.exists() {
        return candidate;
    }

    let mut counter = 1;
    loop {
        candidate = vector_library_dir.join(format!("{}-{}.yaml", filename, counter));
        if !candidate.exists() {
            return candidate;
        }
        counter += 1;
    }
}

pub fn save_vector_to_file(vector: vector, file_path: Option<PathBuf>) -> anyhow::Result<PathBuf> {
    let vector_library_dir = get_vector_library_dir(true);

    let file_path_value = match file_path {
        Some(path) => path,
        None => generate_vector_filename(&vector.title, &vector_library_dir),
    };

    if let Some(parent) = file_path_value.parent() {
        fs::create_dir_all(parent)?;
    }

    let yaml_content = vector.to_yaml()?;
    fs::write(&file_path_value, yaml_content)?;
    Ok(file_path_value)
}
