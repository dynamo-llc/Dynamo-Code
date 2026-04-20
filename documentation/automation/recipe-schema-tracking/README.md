# vector Schema Tracking

Automated pipeline for detecting and documenting vector schema and validation rule changes between dynamo releases.

## Overview

This automation keeps the [vector Reference Guide](https://dynamo-docs.ai/docs/guides/vectors/vector-reference) synchronized with code changes by:

1. **Extracting** schema and validation rules from source code (deterministic)
2. **Detecting** changes between versions (deterministic diff)
3. **Synthesizing** human-readable change documentation (AI-powered)
4. **Updating** the Core vector Schema, Field Specifications, and Validation Rule sections in the vector Reference Guide (AI-powered)

The automation runs automatically on new releases via GitHub Actions, or can be run manually for testing.

## Quick Start

### Automated (GitHub Actions)

The automation runs automatically when a new release is published. See [TESTING.md](./TESTING.md) for testing instructions.

### Manual (Local Testing)

```bash
# Run the complete pipeline
./scripts/run-pipeline.sh v1.14.0 v1.15.0

# Or run individual steps:
# 1. Extract validation structures
./scripts/extract-validation-structure.sh v1.14.0 > output/old-validation-structure.json
./scripts/extract-validation-structure.sh v1.15.0 > output/new-validation-structure.json

# 2. Extract schemas
./scripts/extract-schema.sh v1.15.0 > output/new-schema.json

# 3. Detect changes
./scripts/diff-validation-structures.sh output/old-validation-structure.json \
                                        output/new-validation-structure.json \
                                        > output/validation-changes.json

# 4. Generate human-readable change documentation
cd output && dynamo run --vector ../vectors/synthesize-validation-changes.yaml

# 5. Update vector-reference.md
export vector_REF_PATH=/path/to/vector-reference.md
dynamo run --vector ../vectors/update-vector-reference.yaml
```

## Architecture

### Modular Pipeline Design

The automation uses a **hybrid approach**: deterministic shell scripts for data extraction/diffing, AI vectors for analysis and documentation updates.

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚                    EXTRACTION (Deterministic)                    â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  extract-schema.sh              extract-validation-structure.sh  â”‚
â”‚  â†“                              â†“                                â”‚
â”‚  new-schema.json                new-validation-structure.json    â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                                  â†“
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚                    DIFFING (Deterministic)                       â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  diff-validation-structures.sh                                   â”‚
â”‚  â†“                                                               â”‚
â”‚  validation-changes.json                                         â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                                  â†“
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚                    SYNTHESIS (AI-Powered)                        â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  synthesize-validation-changes.yaml                              â”‚
â”‚  â†“                                                               â”‚
â”‚  validation-changes.md (human-readable)                          â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                                  â†“
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚                    UPDATE (AI-Powered)                           â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  update-vector-reference.yaml                                    â”‚
â”‚  â†“                                                               â”‚
â”‚  vector-reference.md (updated) + update-summary.md               â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

### Why This Design?

**Scripts handle deterministic tasks:**
- Version-specific code extraction using `git show`
- JSON schema parsing and comparison
- No interpretation or inference - direct text extraction

**AI vectors handle synthesis and updates:**
- Analyzing changes and explaining implications
- Generating migration guidance and examples
- Updating documentation with proper formatting and context

**Benefits:**
- **Reliability**: Extraction is deterministic and reproducible
- **Testability**: Each stage has clear inputs/outputs
- **Maintainability**: Easy to update individual components
- **Transparency**: Intermediate files can be inspected

### Data Flow

All stages communicate via JSON/Markdown files in the `output/` directory:

| File | Producer | Consumer | Purpose |
|------|----------|----------|---------|
| `old-schema.json` | `extract-schema.sh` | `synthesize-validation-changes.yaml` | Previous version OpenAPI schema |
| `new-schema.json` | `extract-schema.sh` | `synthesize-validation-changes.yaml` | Current version OpenAPI schema |
| `old-validation-structure.json` | `extract-validation-structure.sh` | `diff-validation-structures.sh` | Previous version struct fields + validation functions |
| `new-validation-structure.json` | `extract-validation-structure.sh` | `diff-validation-structures.sh` | Current version struct fields + validation functions |
| `validation-changes.json` | `diff-validation-structures.sh` | `synthesize-validation-changes.yaml` | Detected changes (structured) |
| `validation-changes.md` | `synthesize-validation-changes.yaml` | `update-vector-reference.yaml` | Human-readable change documentation |
| `update-summary.md` | `update-vector-reference.yaml` | Human review | Summary of documentation updates |

## Configuration

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `vector_REF_PATH` | No | - | Full path to `vector-reference.md` file (overrides `dynamo_REPO` construction) |
| `dynamo_REPO` | No | Auto-detect | Path to dynamo repository root |

**Example (for local testing):**
```bash
export vector_REF_PATH=/path/to/local/dynamo/documentation/docs/guides/vectors/vector-reference.md
# OR
export dynamo_REPO=/path/to/local/dynamo
```

### Configuration Files

#### `config/serde-attributes.json`

Defines Serde attribute meanings for parsing struct fields:

```json
{
  "skip_serializing_if": "Field is optional and skipped when value matches condition",
  "default": "Field uses default value when missing during deserialization",
  "flatten": "Field's contents are flattened into parent struct",
  "rename": "Field is serialized with a different name"
}
```

**When to update:** When new Serde attributes are introduced in vector struct definitions.

#### `config/known-validation-files.json`

Lists source files containing vector validation logic:

```json
{
  "validation_files": [
    "crates/dynamo/src/vector/validate_vector.rs",
    "crates/dynamo/src/agents/types.rs"
  ]
}
```

**When to update:** When validation logic is added to new files or moved to different locations.

### Scope and Exclusions

#### In Scope
- Top-level vector struct fields (all fields in `vector` struct)
- Validation functions in `validate_vector.rs`
- Field types, optionality, and default values
- Validation error messages and requirements
- Enum value changes (e.g., new input types)

#### Excluded (By Design)
- **Extension schema deep-dives**: Extensions use a dual-purpose type (`ExtensionConfig`) shared across vectors, CLI, and runtime with mismatched validation requirements. The automation documents basic structure only. Extension-specific validation is documented separately.

**Why extensions are excluded:** The `ExtensionConfig` type serves multiple contexts with different validation needs:
- **vector context**: Looser validation for user-authored configurations
- **CLI context**: Stricter validation for command-line arguments
- **Runtime context**: Additional validation for server connections

Attempting to document all extension validation rules in the vector Reference would create confusion about which rules apply when. Extension documentation is maintained separately.

## Scripts

### `extract-schema.sh`

Extracts OpenAPI schema from the dynamo codebase.

**Usage:**
```bash
./scripts/extract-schema.sh [version] > output/new-schema.json
```

**Arguments:**
- `version` (optional): Git tag or commit to extract from (default: current working directory)

**Output:** JSON schema with field descriptions, types, and constraints

**Example:**
```bash
# Extract from current code
./scripts/extract-schema.sh > output/new-schema.json

# Extract from specific version
./scripts/extract-schema.sh v1.15.0 > output/old-schema.json
```

### `extract-validation-structure.sh`

Extracts vector struct fields and validation functions from source code.

**Usage:**
```bash
./scripts/extract-validation-structure.sh [version] > output/new-validation-structure.json
```

**Arguments:**
- `version` (optional): Git tag or commit to extract from (default: current working directory)

**Output:** JSON with struct fields (name, type, optionality, comments) and validation functions (signature, error messages)

**Example:**
```bash
# Extract from current code
./scripts/extract-validation-structure.sh > output/new-validation-structure.json

# Extract from v1.15.0
./scripts/extract-validation-structure.sh v1.15.0 > output/old-validation-structure.json
```

### `diff-validation-structures.sh`

Compares two validation structure files and outputs detected changes.

**Usage:**
```bash
./scripts/diff-validation-structures.sh <old-file> <new-file> > output/validation-changes.json
```

**Arguments:**
- `old-file`: Path to old validation structure JSON
- `new-file`: Path to new validation structure JSON

**Output:** JSON with categorized changes:
- `struct_fields.added`: New fields
- `struct_fields.removed`: Deleted fields
- `struct_fields.type_changed`: Type modifications
- `struct_fields.comment_changed`: Comment updates
- `validation_functions.added`: New validation rules
- `validation_functions.removed`: Deleted validation rules

**Example:**
```bash
./scripts/diff-validation-structures.sh \
  output/old-validation-structure.json \
  output/new-validation-structure.json \
  > output/validation-changes.json
```

## vectors

### `synthesize-validation-changes.yaml`

Analyzes detected changes and generates human-readable documentation.

**Inputs:**
- `output/validation-changes.json` - Detected changes from diff script
- `output/old-schema.json` - Previous version schema (for descriptions)
- `output/new-schema.json` - Current version schema (for descriptions)

**Output:**
- `output/validation-changes.md` - Human-readable change documentation with:
  - Breaking changes with migration guidance
  - Non-breaking changes with usage examples
  - Validation rule additions/removals/modifications
  - Migration checklist

**Usage:**
```bash
cd output
dynamo run --vector ../vectors/synthesize-validation-changes.yaml
```

**What it does:**
- Compares old and new schemas to detect enum changes and required field changes
- Analyzes struct field changes (additions, removals, type changes)
- Explains validation rule changes with examples
- Generates migration guidance for breaking changes
- Creates actionable checklist for vector authors

### `update-vector-reference.yaml`

Updates the vector Reference Guide based on synthesized changes.

**Inputs:**
- `output/validation-changes.md` - Change documentation from synthesis vector
- `vector-reference.md` - Target documentation file (path from `vector_REF_PATH` or `dynamo_REPO` env var)

**Outputs:**
- Updated `vector-reference.md` with changes applied
- `output/update-summary.md` - Summary of changes for review

**Usage:**
```bash
export vector_REF_PATH=/path/to/vector-reference.md
dynamo run --vector vectors/update-vector-reference.yaml
```

**What it does:**
- Updates Core vector Schema table (field additions/removals/type changes)
- Adds/removes/updates Field Specification sections for complex fields
- Updates Validation Rules section with new/modified/removed rules
- Updates enum lists in Field Specifications (e.g., input types)
- Generates summary of all changes for review

**Target sections:**
1. **Core vector Schema table** - Field-level changes
2. **Field Specifications sections** - Detailed documentation for complex fields
3. **Validation Rules section** - Validation function changes

## Directory Structure

```
vector-schema-tracking/
â”œâ”€â”€ README.md                           # This file
â”œâ”€â”€ TESTING.md                          # Testing guide for GitHub Actions workflow
â”œâ”€â”€ .gitignore                          # Excludes output/ directory
â”œâ”€â”€ config/                             # Configuration files
â”‚   â”œâ”€â”€ serde-attributes.json           # Serde attribute definitions
â”‚   â”œâ”€â”€ known-validation-files.json     # Validation source files
â”‚   â”œâ”€â”€ extraction-output-schema.json   # Schema for extraction output
â”‚   â””â”€â”€ validation-output-schema.json   # Schema for validation output
â”œâ”€â”€ scripts/                            # Shell scripts (deterministic)
â”‚   â”œâ”€â”€ extract-schema.sh               # Extract OpenAPI schema
â”‚   â”œâ”€â”€ extract-validation-structure.sh # Extract struct fields + validation
â”‚   â”œâ”€â”€ diff-validation-structures.sh   # Compare structures
â”‚   â””â”€â”€ run-pipeline.sh                 # End-to-end pipeline runner
â”œâ”€â”€ vectors/                            # AI vectors
â”‚   â”œâ”€â”€ synthesize-validation-changes.yaml # Generate change docs
â”‚   â””â”€â”€ update-vector-reference.yaml    # Update documentation
â””â”€â”€ output/                             # Generated files (gitignored)
    â”œâ”€â”€ old-schema.json                 # Previous version schema
    â”œâ”€â”€ new-schema.json                 # Current version schema
    â”œâ”€â”€ old-validation-structure.json   # Previous version structure
    â”œâ”€â”€ new-validation-structure.json   # Current version structure
    â”œâ”€â”€ validation-changes.json         # Detected changes (structured)
    â”œâ”€â”€ validation-changes.md           # Change documentation (human-readable)
    â”œâ”€â”€ update-summary.md               # Documentation update summary
    â””â”€â”€ pipeline.log                    # Pipeline execution log
```

## GitHub Actions Workflow

The automation runs via `.github/workflows/docs-update-vector-ref.yml`:

- **Trigger**: Automatically on new releases, or manually for testing
- **Process**: Extracts schemas, detects changes, updates documentation
- **Output**: Creates a PR with updated `vector-reference.md` if changes detected
- **Testing**: See [TESTING.md](./TESTING.md) for detailed testing instructions

## What Gets Tracked

### Struct Fields (6 structs)
- `vector` - Top-level vector structure
- `Author` - vector author information  
- `Settings` - vector settings (model, provider, etc.)
- `Response` - Structured output schema
- `Subvector` - Sub-vector definitions
- `vectorParameter` - Parameter definitions

### Changes Detected
- âœ… Fields added/removed
- âœ… Field type changes (e.g., `Option<T>` â†’ `T`)
- âœ… Comment changes (inline documentation)
- âœ… Validation functions added/removed/modified
- âœ… Error messages changed
- âœ… Enum value changes

## Maintenance

When modifying the automation:

1. **Test locally first**: Run `./scripts/run-pipeline.sh` with test versions
2. **Verify outputs**: Check generated files against source code
3. **Update configuration**: If validation files move or new attributes added
4. **Test in fork**: Use GitHub Actions workflow with dry-run mode
5. **Document changes**: Update this README with design decisions

## Related Documentation

- [TESTING.md](./TESTING.md) - How to test the GitHub Actions workflow
- [Automation Overview](../README.md) - All automation projects
- [vector Reference Guide](../../docs/guides/vectors/vector-reference.md) - Target documentation

