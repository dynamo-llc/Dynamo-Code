# Documentation Automation

This directory contains automated pipelines for keeping dynamo documentation synchronized with code changes.

## Overview

Each automation project tracks specific types of changes and updates corresponding documentation:

| Project | Status | Tracks | Updates |
|---------|--------|--------|---------|
| [vector-schema-tracking](./vector-schema-tracking/) | âœ… Active | vector schema & validation rules | vector Reference Guide |
| cli-command-tracking | ðŸ”® Planned | CLI commands & options | CLI documentation |
| provider-tracking | ðŸ”® Planned | Supported AI providers | Provider documentation |
| extension-tracking | ðŸ”® Planned | Built-in extensions | Extension documentation |

## Architecture

Each automation project follows a consistent pattern:

```
project-name/
â”œâ”€â”€ README.md             # Project-specific documentation
â”œâ”€â”€ TESTING.md            # How to test this automation
â”œâ”€â”€ config/               # Configuration files
â”œâ”€â”€ scripts/              # Deterministic extraction/diff scripts
â””â”€â”€ vectors/              # AI-powered synthesis/update vectors
```

### Design Principles

1. **Modular**: Each project is self-contained
2. **Testable**: Clear inputs/outputs at each stage
3. **Transparent**: Intermediate files can be inspected
4. **Reusable**: Common patterns across projects

### Hybrid Approach

- **Shell scripts**: Deterministic extraction and comparison
- **AI vectors**: Synthesis and documentation updates

## GitHub Actions Integration

Automation projects can be triggered via GitHub Actions workflows in `.github/workflows/`.

See individual project TESTING.md files for workflow usage.

## Adding New Automations

When creating a new automation project:

1. Create a subdirectory: `documentation/automation/your-project/`
2. Follow the standard structure (README, TESTING, config, scripts, vectors)
3. Create corresponding GitHub Actions workflow (if needed)
4. Update this README with the new project

## Questions?

For project-specific questions, see the README in each project directory.

