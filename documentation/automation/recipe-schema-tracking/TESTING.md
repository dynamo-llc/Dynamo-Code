# Testing vector Schema Tracking Automation

This guide covers how to test the vector schema tracking automation both locally and via GitHub Actions.

## Local Testing

### Prerequisites

- dynamo CLI installed
- jq installed (for JSON processing)
- Git repository with dynamo source code

### Manual Pipeline Execution

Test the complete pipeline locally:

```bash
cd documentation/automation/vector-schema-tracking

# Test with no changes expected
./scripts/run-pipeline.sh v1.14.0 v1.15.0

# Test with changes expected
./scripts/run-pipeline.sh v1.9.0 v1.15.0
```

### Individual Script Testing

Test each script independently:

```bash
# Extract schema from a version
./scripts/extract-schema.sh v1.15.0 > output/test-schema.json

# Extract validation structure
./scripts/extract-validation-structure.sh v1.15.0 > output/test-validation.json

# Compare two validation structures
./scripts/diff-validation-structures.sh output/old.json output/new.json > output/test-changes.json
```

### vector Testing

Test the AI vectors:

```bash
# Generate change documentation
cd output
dynamo run --vector ../vectors/synthesize-validation-changes.yaml

# Update vector-reference.md
export vector_REF_PATH=/path/to/vector-reference.md
dynamo run --vector ../vectors/update-vector-reference.yaml
```

## GitHub Actions Testing

### Test in Your Fork

The workflow can be tested in your fork without affecting the upstream repository.

#### Step 1: Push Branch to Fork

```bash
git push origin your-branch-name
```

#### Step 2: Enable GitHub Actions

1. Go to your fork on GitHub
2. Click "Actions" tab
3. Enable workflows if prompted

#### Step 3: Run Workflow Manually

1. Click "Update vector Documentation" workflow (docs-update-vector-ref.yml)
2. Click "Run workflow" button
3. Select your branch
4. Configure inputs (see test scenarios below)
5. Click "Run workflow"

### Test Scenarios

#### Scenario 1: Dry-Run with No Changes

**Purpose**: Verify the workflow runs successfully when no changes are detected.

**Inputs**:
- `old_version`: `v1.14.0`
- `new_version`: `v1.15.0`
- `dry_run`: `true`

**Expected Results**:
- âœ… Workflow completes successfully
- âœ… "No changes detected" message in summary
- âœ… Artifacts uploaded with extraction results
- âœ… No PR created

#### Scenario 2: Dry-Run with Changes

**Purpose**: Test change detection and documentation generation without creating a PR.

**Inputs**:
- `old_version`: `v1.9.0`
- `new_version`: `v1.15.0`
- `dry_run`: `true`

**Expected Results**:
- âœ… Workflow detects changes (4 validation rules, 1 field removal)
- âœ… Generates `validation-changes.md` with documentation
- âœ… Updates `vector-reference.md`
- âœ… Artifacts uploaded with all generated files
- âœ… No PR created (dry-run mode)

**Review Artifacts**:
1. Download artifact zip from workflow run
2. Check `validation-changes.md` - should document all changes
3. Check `update-summary.md` - should show what was updated
4. Compare updated `vector-reference.md` with original

#### Scenario 3: Full Run with PR Creation

**Purpose**: Test end-to-end including PR creation.

**Inputs**:
- `old_version`: `v1.9.0`
- `new_version`: `v1.15.0`
- `dry_run`: `false`

**Expected Results**:
- âœ… Workflow runs successfully
- âœ… Creates PR: `docs/vector-reference-v1.15.0`
- âœ… PR contains updated `vector-reference.md`
- âœ… PR description includes change summary and checklist

**Review PR**:
1. Check only `vector-reference.md` was modified
2. Verify changes match dry-run artifacts
3. Confirm no unintended modifications
4. Test documentation renders correctly

#### Scenario 4: Auto-Detection

**Purpose**: Test automatic version detection (simulates production mode).

**Inputs**:
- `old_version`: *(leave empty)*
- `new_version`: *(leave empty)*
- `dry_run`: `true`

**Expected Results**:
- âœ… Auto-detects two most recent releases
- âœ… Compares them automatically
- âœ… Uploads artifacts

### Reviewing Workflow Results

#### Check Workflow Summary

Each workflow run provides a summary with:
- Version comparison performed
- Whether changes were detected
- Dry-run mode status
- Links to artifacts

#### Download and Review Artifacts

Artifacts include:
- `old-validation-structure.json` - Extracted from old version
- `new-validation-structure.json` - Extracted from new version
- `validation-changes.json` - Structured diff
- `validation-changes.md` - Human-readable changes
- `update-summary.md` - Documentation update summary
- `pipeline.log` - Full pipeline execution log

#### Check Workflow Logs

For detailed debugging:
1. Click on the workflow run
2. Click on the "Update vector Documentation" job
3. Expand each step to see detailed logs
4. Look for error messages or unexpected behavior

## Troubleshooting

### Workflow doesn't appear in Actions tab

- Verify workflow file is in `.github/workflows/`
- Check file has `.yml` or `.yaml` extension
- Ensure GitHub Actions is enabled in fork

### "No changes detected" when expecting changes

- Check artifact `validation-changes.json` to see what was compared
- Verify versions exist: `git tag | grep v1.15.0`
- Review extraction script logs

### dynamo CLI installation fails

- Workflow installs from current repository
- Ensure `crates/dynamo-cli` builds successfully
- Check Rust toolchain installation

### PR creation fails

- Verify workflow has required permissions
- Check branch name doesn't already exist
- Review workflow logs for error messages

## Production Deployment

Once testing is complete:

1. **Merge automation to main**: Create PR for `documentation/automation/vector-schema-tracking/`
2. **Merge baseline docs**: Create PR for revised `vector-reference.md`
3. **Merge workflow**: Create PR for `.github/workflows/docs-update-vector-ref.yml`
4. **Enable release trigger**: Uncomment `release:` section in workflow

After deployment, the workflow will automatically:
- Trigger on new releases
- Compare with previous release
- Create PR if changes detected
- Notify team for review

## Related Documentation

- [vector Schema Tracking README](./README.md) - Automation details
- [vector Reference Guide](../../docs/guides/vectors/vector-reference.md) - Target documentation
- [Automation Overview](../README.md) - All automation projects

