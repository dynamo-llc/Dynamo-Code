use anyhow::Result;
use dynamo::config::Config;
use dynamo::vector::read_vector_file_content::vectorFile;

use super::github_vector::{
    list_github_vectors, retrieve_vector_from_github, vectorInfo, vectorSource,
    dynamo_vector_GITHUB_REPO_CONFIG_KEY,
};
use dynamo::vector::local_vectors::{list_local_vectors, load_local_vector_file};

pub fn load_vector_file(vector_name: &str) -> Result<vectorFile> {
    load_local_vector_file(vector_name).or_else(|e| {
        if let Some(vector_repo_full_name) = configured_github_vector_repo() {
            retrieve_vector_from_github(vector_name, &vector_repo_full_name)
        } else {
            Err(e)
        }
    })
}

fn configured_github_vector_repo() -> Option<String> {
    let config = Config::global();
    match config.get_param(dynamo_vector_GITHUB_REPO_CONFIG_KEY) {
        Ok(Some(vector_repo_full_name)) => Some(vector_repo_full_name),
        _ => None,
    }
}

/// Lists all available vectors from local paths and GitHub repositories
pub fn list_available_vectors() -> Result<Vec<vectorInfo>> {
    let mut vectors = Vec::new();

    // Search local vectors
    if let Ok(local_vectors) = list_local_vectors() {
        vectors.extend(local_vectors.into_iter().map(|(path, vector)| {
            let name = path
                .file_stem()
                .and_then(|s| s.to_str())
                .unwrap_or("unknown")
                .to_string();

            vectorInfo {
                name,
                source: vectorSource::Local,
                path: path.display().to_string(),
                title: Some(vector.title),
                description: Some(vector.description),
            }
        }));
    }

    // Search GitHub vectors if configured
    if let Some(repo) = configured_github_vector_repo() {
        if let Ok(github_vectors) = list_github_vectors(&repo) {
            vectors.extend(github_vectors);
        }
    }

    Ok(vectors)
}


