use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::time::SystemTime;
use anyhow::{Result, Context};
use tracing::info;

use crate::hints::load_hints::build_gitignore;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CodebaseProfile {
    pub project_name: String,
    pub languages: Vec<LanguageInfo>,
    pub build_systems: Vec<String>,
    pub structure: ProjectStructure,
    pub conventions: Vec<String>,
    pub profiled_at: u64,
    pub config_mtimes: HashMap<String, u64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LanguageInfo {
    pub name: String,
    pub version_hint: Option<String>,
    pub framework: Option<String>,
    pub package_manager: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ProjectStructure {
    pub root_type: String,
    pub packages: Vec<PackageInfo>,
    pub top_level_dirs: Vec<String>,
    pub total_source_files_estimate: usize,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PackageInfo {
    pub name: String,
    pub path: String,
    pub language: String,
    pub dependencies: Vec<String>,
}

impl Default for CodebaseProfile {
    fn default() -> Self {
        Self {
            project_name: String::new(),
            languages: vec![],
            build_systems: vec![],
            structure: ProjectStructure {
                root_type: "unknown".to_string(),
                packages: vec![],
                top_level_dirs: vec![],
                total_source_files_estimate: 0,
            },
            conventions: vec![],
            profiled_at: 0,
            config_mtimes: HashMap::new(),
        }
    }
}

impl CodebaseProfile {
    pub fn to_prompt_block(&self) -> String {
        let mut block = String::new();
        block.push_str("### CODEBASE CARTOGRAPHER: PROJECT DNA\n");
        block.push_str(&format!("Project: {} | Type: {}\n", self.project_name, self.structure.root_type));

        if !self.languages.is_empty() {
            let langs: Vec<String> = self.languages.iter().map(|l| {
                let mut s = l.name.clone();
                if let Some(fw) = &l.framework { s.push_str(&format!(" ({})", fw)); }
                s
            }).collect();
            block.push_str(&format!("Stack: {}\n", langs.join(", ")));
        }

        if !self.build_systems.is_empty() {
            block.push_str(&format!("Build: {}\n", self.build_systems.join(", ")));
        }

        if !self.structure.packages.is_empty() {
            block.push_str(&format!("Packages ({}):\n", self.structure.packages.len()));
            for pkg in &self.structure.packages {
                block.push_str(&format!("  - {} [{}] @ {}\n", pkg.name, pkg.language, pkg.path));
                if !pkg.dependencies.is_empty() {
                    block.push_str(&format!("    deps: {}\n", pkg.dependencies.join(", ")));
                }
            }
        }

        if !self.structure.top_level_dirs.is_empty() {
            block.push_str(&format!("Layout: {}\n", self.structure.top_level_dirs.join(", ")));
        }

        if !self.conventions.is_empty() {
            block.push_str("Conventions:\n");
            for conv in &self.conventions {
                block.push_str(&format!("  - {}\n", conv));
            }
        }

        block
    }
}

pub struct CodebaseProfiler {
    working_dir: PathBuf,
    profile_path: PathBuf,
}

impl CodebaseProfiler {
    pub fn new(working_dir: &Path) -> Self {
        let profile_path = working_dir.join(".dynamo").join("codebase_profile.json");
        Self {
            working_dir: working_dir.to_path_buf(),
            profile_path,
        }
    }

    pub fn load_cached(&self) -> Result<Option<CodebaseProfile>> {
        if !self.profile_path.exists() {
            return Ok(None);
        }
        let content = fs::read_to_string(&self.profile_path)
            .context("Failed to read codebase profile")?;
        let profile: CodebaseProfile = serde_json::from_str(&content)
            .context("Failed to parse codebase profile")?;
        Ok(Some(profile))
    }

    pub fn save(&self, profile: &CodebaseProfile) -> Result<()> {
        if let Some(parent) = self.profile_path.parent() {
            fs::create_dir_all(parent)?;
        }
        let content = serde_json::to_string_pretty(profile)?;
        fs::write(&self.profile_path, content)?;
        Ok(())
    }

    pub fn is_stale(&self, profile: &CodebaseProfile) -> bool {
        let config_files = ["Cargo.toml", "package.json", "go.mod", "pyproject.toml", "Makefile"];
        for cf in &config_files {
            let path = self.working_dir.join(cf);
            if path.exists() {
                if let Ok(meta) = fs::metadata(&path) {
                    if let Ok(mtime) = meta.modified() {
                        let mtime_secs = mtime.duration_since(SystemTime::UNIX_EPOCH).unwrap_or_default().as_secs();
                        if let Some(cached_mtime) = profile.config_mtimes.get(*cf) {
                            if mtime_secs > *cached_mtime {
                                return true;
                            }
                        } else {
                            return true;
                        }
                    }
                }
            }
        }
        false
    }

    pub fn profile(&self) -> Result<CodebaseProfile> {
        info!("Codebase Cartographer: Profiling '{}'", self.working_dir.display());

        let mut profile = CodebaseProfile::default();
        let now = SystemTime::now()
            .duration_since(SystemTime::UNIX_EPOCH)
            .unwrap_or_default()
            .as_secs();
        profile.profiled_at = now;

        // Project name from directory
        profile.project_name = self.working_dir
            .file_name()
            .map(|n| n.to_string_lossy().to_string())
            .unwrap_or_else(|| "unknown".to_string());

        // Detect languages and frameworks
        self.detect_rust(&mut profile);
        self.detect_javascript(&mut profile);
        self.detect_python(&mut profile);
        self.detect_go(&mut profile);

        // Map top-level directory structure
        self.map_structure(&mut profile);

        // Record config file mtimes for staleness detection
        self.record_config_mtimes(&mut profile);

        // Detect conventions from README/CONTRIBUTING
        self.detect_conventions(&mut profile);

        // Determine root type
        if profile.structure.packages.len() > 1 {
            profile.structure.root_type = "monorepo".to_string();
        } else if profile.languages.len() == 1 {
            profile.structure.root_type = format!("{}_project", profile.languages[0].name.to_lowercase());
        } else if profile.languages.len() > 1 {
            profile.structure.root_type = "polyglot_project".to_string();
        }

        self.save(&profile)?;
        info!("Codebase Cartographer: Profile complete — {} languages, {} packages",
            profile.languages.len(), profile.structure.packages.len());

        Ok(profile)
    }

    fn detect_rust(&self, profile: &mut CodebaseProfile) {
        let cargo_toml = self.working_dir.join("Cargo.toml");
        if !cargo_toml.exists() { return; }

        let mut lang = LanguageInfo {
            name: "Rust".to_string(),
            version_hint: None,
            framework: None,
            package_manager: Some("cargo".to_string()),
        };

        if let Ok(content) = fs::read_to_string(&cargo_toml) {
            // Detect workspace
            if content.contains("[workspace]") {
                lang.framework = Some("workspace".to_string());
                profile.build_systems.push("cargo (workspace)".to_string());

                // Parse workspace members
                if let Some(members_start) = content.find("members") {
                    if let Some(bracket_start) = content[members_start..].find('[') {
                        if let Some(bracket_end) = content[members_start + bracket_start..].find(']') {
                            let members_str = &content[members_start + bracket_start + 1..members_start + bracket_start + bracket_end];
                            for member in members_str.split(',') {
                                let member = member.trim().trim_matches('"').trim_matches('\'').trim();
                                if member.is_empty() { continue; }

                                // Handle glob patterns like "crates/*"
                                if member.contains('*') {
                                    let base = member.trim_end_matches("/*").trim_end_matches("\\*");
                                    let base_path = self.working_dir.join(base);
                                    if base_path.is_dir() {
                                        if let Ok(entries) = fs::read_dir(&base_path) {
                                            for entry in entries.flatten() {
                                                if entry.path().is_dir() && entry.path().join("Cargo.toml").exists() {
                                                    let pkg_name = entry.file_name().to_string_lossy().to_string();
                                                    let pkg_path = format!("{}/{}", base, pkg_name);
                                                    let deps = self.parse_cargo_deps(&entry.path().join("Cargo.toml"));
                                                    profile.structure.packages.push(PackageInfo {
                                                        name: pkg_name,
                                                        path: pkg_path,
                                                        language: "Rust".to_string(),
                                                        dependencies: deps,
                                                    });
                                                }
                                            }
                                        }
                                    }
                                } else {
                                    let member_path = self.working_dir.join(member);
                                    if member_path.join("Cargo.toml").exists() {
                                        let pkg_name = member_path.file_name()
                                            .map(|n| n.to_string_lossy().to_string())
                                            .unwrap_or_else(|| member.to_string());
                                        let deps = self.parse_cargo_deps(&member_path.join("Cargo.toml"));
                                        profile.structure.packages.push(PackageInfo {
                                            name: pkg_name,
                                            path: member.to_string(),
                                            language: "Rust".to_string(),
                                            dependencies: deps,
                                        });
                                    }
                                }
                            }
                        }
                    }
                }
            } else {
                profile.build_systems.push("cargo".to_string());
                let deps = self.parse_cargo_deps(&cargo_toml);
                profile.structure.packages.push(PackageInfo {
                    name: profile.project_name.clone(),
                    path: ".".to_string(),
                    language: "Rust".to_string(),
                    dependencies: deps,
                });
            }

            // Detect Rust edition
            if content.contains("edition = \"2021\"") {
                lang.version_hint = Some("2021 edition".to_string());
            } else if content.contains("edition = \"2024\"") {
                lang.version_hint = Some("2024 edition".to_string());
            }
        }

        profile.languages.push(lang);
    }

    fn parse_cargo_deps(&self, cargo_toml: &Path) -> Vec<String> {
        let mut deps = Vec::new();
        if let Ok(content) = fs::read_to_string(cargo_toml) {
            let mut in_deps = false;
            for line in content.lines() {
                if line.trim() == "[dependencies]" || line.trim().starts_with("[dependencies.") {
                    in_deps = true;
                    continue;
                }
                if line.starts_with('[') && in_deps {
                    in_deps = false;
                    continue;
                }
                if in_deps {
                    if let Some(name) = line.split('=').next() {
                        let name = name.trim();
                        if !name.is_empty() && !name.starts_with('#') {
                            // Only track workspace-local deps
                            if line.contains("path =") {
                                deps.push(name.to_string());
                            }
                        }
                    }
                }
            }
        }
        deps
    }

    fn detect_javascript(&self, profile: &mut CodebaseProfile) {
        let pkg_json = self.working_dir.join("package.json");
        if !pkg_json.exists() { return; }

        let mut lang = LanguageInfo {
            name: "JavaScript/TypeScript".to_string(),
            version_hint: None,
            framework: None,
            package_manager: None,
        };

        // Detect package manager
        if self.working_dir.join("pnpm-lock.yaml").exists() {
            lang.package_manager = Some("pnpm".to_string());
        } else if self.working_dir.join("yarn.lock").exists() {
            lang.package_manager = Some("yarn".to_string());
        } else if self.working_dir.join("package-lock.json").exists() {
            lang.package_manager = Some("npm".to_string());
        }

        if let Ok(content) = fs::read_to_string(&pkg_json) {
            // Detect framework
            if content.contains("\"next\"") {
                lang.framework = Some("Next.js".to_string());
            } else if content.contains("\"vite\"") {
                lang.framework = Some("Vite".to_string());
            } else if content.contains("\"react\"") {
                lang.framework = Some("React".to_string());
            } else if content.contains("\"vue\"") {
                lang.framework = Some("Vue".to_string());
            } else if content.contains("\"electron\"") {
                lang.framework = Some("Electron".to_string());
            }

            if content.contains("\"typescript\"") {
                lang.name = "TypeScript".to_string();
            }

            // Detect workspaces
            if content.contains("\"workspaces\"") {
                profile.build_systems.push(format!("{} (workspaces)", lang.package_manager.as_deref().unwrap_or("npm")));
            } else {
                profile.build_systems.push(lang.package_manager.clone().unwrap_or_else(|| "npm".to_string()));
            }
        }

        profile.languages.push(lang);
    }

    fn detect_python(&self, profile: &mut CodebaseProfile) {
        let pyproject = self.working_dir.join("pyproject.toml");
        let setup_py = self.working_dir.join("setup.py");
        let requirements = self.working_dir.join("requirements.txt");

        if !pyproject.exists() && !setup_py.exists() && !requirements.exists() { return; }

        let mut lang = LanguageInfo {
            name: "Python".to_string(),
            version_hint: None,
            framework: None,
            package_manager: None,
        };

        if pyproject.exists() {
            if let Ok(content) = fs::read_to_string(&pyproject) {
                if content.contains("[tool.poetry]") {
                    lang.package_manager = Some("poetry".to_string());
                } else if content.contains("[tool.uv]") || content.contains("[tool.hatch]") {
                    lang.package_manager = Some("uv".to_string());
                } else {
                    lang.package_manager = Some("pip".to_string());
                }

                if content.contains("django") { lang.framework = Some("Django".to_string()); }
                else if content.contains("fastapi") { lang.framework = Some("FastAPI".to_string()); }
                else if content.contains("flask") { lang.framework = Some("Flask".to_string()); }
            }
            profile.build_systems.push(lang.package_manager.clone().unwrap_or_else(|| "pip".to_string()));
        }

        profile.languages.push(lang);
    }

    fn detect_go(&self, profile: &mut CodebaseProfile) {
        let go_mod = self.working_dir.join("go.mod");
        if !go_mod.exists() { return; }

        let mut lang = LanguageInfo {
            name: "Go".to_string(),
            version_hint: None,
            framework: None,
            package_manager: Some("go modules".to_string()),
        };

        if let Ok(content) = fs::read_to_string(&go_mod) {
            for line in content.lines() {
                if line.starts_with("go ") {
                    lang.version_hint = Some(line.trim_start_matches("go ").trim().to_string());
                    break;
                }
            }
        }

        profile.build_systems.push("go".to_string());
        profile.languages.push(lang);
    }

    fn map_structure(&self, profile: &mut CodebaseProfile) {
        let gitignore = build_gitignore(&self.working_dir);
        let mut source_count = 0;

        if let Ok(entries) = fs::read_dir(&self.working_dir) {
            for entry in entries.flatten() {
                let name = entry.file_name().to_string_lossy().to_string();
                if name.starts_with('.') { continue; }
                if entry.path().is_dir() {
                    // Check gitignore
                    if gitignore.matched(&entry.path(), true).is_ignore() { continue; }
                    profile.structure.top_level_dirs.push(name);
                }
            }
        }

        // Estimate source file count (shallow — just top-level and one level deep)
        let source_extensions = ["rs", "ts", "tsx", "js", "jsx", "py", "go", "java", "c", "cpp", "h"];
        for dir in &profile.structure.top_level_dirs {
            let dir_path = self.working_dir.join(dir);
            if let Ok(entries) = fs::read_dir(&dir_path) {
                for entry in entries.flatten() {
                    if let Some(ext) = entry.path().extension().and_then(|e| e.to_str()) {
                        if source_extensions.contains(&ext) {
                            source_count += 1;
                        }
                    }
                }
            }
        }
        profile.structure.total_source_files_estimate = source_count;
        profile.structure.top_level_dirs.sort();
    }

    fn record_config_mtimes(&self, profile: &mut CodebaseProfile) {
        let config_files = ["Cargo.toml", "package.json", "go.mod", "pyproject.toml", "Makefile", "Dockerfile"];
        for cf in &config_files {
            let path = self.working_dir.join(cf);
            if path.exists() {
                if let Ok(meta) = fs::metadata(&path) {
                    if let Ok(mtime) = meta.modified() {
                        let secs = mtime.duration_since(SystemTime::UNIX_EPOCH).unwrap_or_default().as_secs();
                        profile.config_mtimes.insert(cf.to_string(), secs);
                    }
                }
            }
        }
    }

    fn detect_conventions(&self, profile: &mut CodebaseProfile) {
        // Check for common convention indicators
        if self.working_dir.join(".github").exists() {
            profile.conventions.push("GitHub Actions CI/CD".to_string());
        }
        if self.working_dir.join(".gitlab-ci.yml").exists() {
            profile.conventions.push("GitLab CI/CD".to_string());
        }
        if self.working_dir.join("Dockerfile").exists() || self.working_dir.join("docker-compose.yml").exists() {
            profile.conventions.push("Docker containerization".to_string());
        }
        if self.working_dir.join("Justfile").exists() || self.working_dir.join("justfile").exists() {
            profile.conventions.push("Just task runner".to_string());
        }
        if self.working_dir.join(".pre-commit-config.yaml").exists() {
            profile.conventions.push("Pre-commit hooks".to_string());
        }
        if self.working_dir.join("CONTRIBUTING.md").exists() {
            profile.conventions.push("Has CONTRIBUTING.md guidelines".to_string());
        }
        if self.working_dir.join(".editorconfig").exists() {
            profile.conventions.push("EditorConfig formatting".to_string());
        }

        // Check test conventions
        let test_dirs = ["tests", "test", "__tests__", "spec"];
        for td in &test_dirs {
            if self.working_dir.join(td).is_dir() {
                profile.conventions.push(format!("Tests in {}/ directory", td));
                break;
            }
        }
    }
}
