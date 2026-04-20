#!/bin/bash
set -e

if [ -f .env ]; then
  export $(grep -v '^#' .env | xargs)
fi

if [ -z "$SKIP_BUILD" ]; then
  echo "Building dynamo..."
  cargo build --bin dynamo
  echo ""
else
  echo "Skipping build (SKIP_BUILD is set)..."
  echo ""
fi

SCRIPT_DIR=$(pwd)

# Add dynamo binary to PATH so subagents can find it when spawning
export PATH="$SCRIPT_DIR/target/debug:$PATH"

# Set default provider and model if not already set
# Use fast model for CI to speed up tests
export dynamo_PROVIDER="${dynamo_PROVIDER:-anthropic}"
export dynamo_MODEL="${dynamo_MODEL:-claude-haiku-4-5}"

echo "Using provider: $dynamo_PROVIDER"
echo "Using model: $dynamo_MODEL"
echo ""

TESTDIR=$(mktemp -d)
echo "Created test directory: $TESTDIR"

cp -r "$SCRIPT_DIR/scripts/test-subvectors-examples/"* "$TESTDIR/"
echo "Copied test vectors from scripts/test-subvectors-examples"

echo ""
echo "=== Testing Subvector Workflow ==="
echo "vector: $TESTDIR/project_analyzer.yaml"
echo ""

# Create sample code files for analysis
echo "Creating sample code files for testing..."
cat > "$TESTDIR/sample.rs" << 'EOF'
// TODO: Add error handling
fn calculate(x: i32, y: i32) -> i32 {
    x + y
}

#[test]
fn test_calculate() {
    assert_eq!(calculate(2, 2), 4);
}
EOF

cat > "$TESTDIR/sample.py" << 'EOF'
# FIXME: Optimize this function
def process_data(items):
    """Process a list of items"""
    return [item * 2 for item in items]

def test_process_data():
    assert process_data([1, 2, 3]) == [2, 4, 6]
EOF

cat > "$TESTDIR/README.md" << 'EOF'
# Sample Project
This is a test project for analyzing code patterns.
## TODO
- Add more tests
EOF
echo ""

RESULTS=()

check_vector_output() {
  local tmpfile=$1
  local mode=$2

  # Check for delegate tool invocation (old: "â”€â”€â”€ delegate |", new: "â–¸ delegate")
  if grep -qE "(â”€â”€â”€ delegate)|(â–¸.*delegate)" "$tmpfile"; then
    echo "âœ“ SUCCESS: Delegate tool invoked"
    RESULTS+=("âœ“ Delegate tool invocation ($mode)")
  else
    echo "âœ— FAILED: No evidence of delegate tool invocation"
    RESULTS+=("âœ— Delegate tool invocation ($mode)")
  fi

  # Check that both subvectors were called (shown as "source: <name>" in delegate output)
  if grep -q "source:.*file_stats\|source.*file_stats" "$tmpfile" && grep -q "source:.*code_patterns\|source.*code_patterns" "$tmpfile"; then
    echo "âœ“ SUCCESS: Both subvectors (file_stats, code_patterns) found in output"
    RESULTS+=("âœ“ Both subvectors present ($mode)")
  else
    echo "âœ— FAILED: Not all subvectors found in output"
    RESULTS+=("âœ— Subvector names ($mode)")
  fi
}

echo "Running vector with parallel subvectors..."
TMPFILE=$(mktemp)
if (cd "$TESTDIR" && "$SCRIPT_DIR/target/debug/dynamo" run --vector project_analyzer_parallel.yaml --no-session 2>&1) | tee "$TMPFILE"; then
  echo "âœ“ SUCCESS: vector completed successfully"
  RESULTS+=("âœ“ vector exit code")
  check_vector_output "$TMPFILE" "parallel"
else
  echo "âœ— FAILED: vector execution failed"
  RESULTS+=("âœ— vector exit code")
fi
rm "$TMPFILE"
echo ""

rm -rf "$TESTDIR"

echo "=== Test Summary ==="
for result in "${RESULTS[@]}"; do
  echo "$result"
done

if echo "${RESULTS[@]}" | grep -q "âœ—"; then
  echo ""
  echo "Some tests failed!"
  exit 1
else
  echo ""
  echo "All tests passed!"
fi

