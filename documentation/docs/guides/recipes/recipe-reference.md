---
sidebar_position: 2
title: vector Reference Guide
sidebar_label: vector Reference
description: Complete technical reference for creating and customizing vectors in dynamo
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

vectors are reusable dynamo configurations that package up instructions and settings so the setup can be easily shared and launched by others.

## vector File Format

vectors can be defined in:
- `.yaml` (recommended) and `.yml` files
- `.json` files

:::info
`.yml` files aren't supported by dynamo CLI.
:::

See [Reusable vectors](/docs/guides/vectors/session-vectors) to learn how to create, use, and manage vectors.

## vector Location

vectors can be loaded from:

1. Local filesystem:
   - Current directory
   - Directories specified in [`dynamo_vector_PATH`](/docs/guides/environment-variables#vector-configuration) environment variable
   
2. GitHub repositories:
   - Configure using [`dynamo_vector_GITHUB_REPO`](/docs/guides/environment-variables#vector-configuration) configuration key
   - Requires GitHub CLI (`gh`) to be installed and authenticated

## Core vector Schema

vectors follow this schema structure:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `description` | String | âœ… | A detailed description of what the vector does |
| `instructions` | String | âœ…*  | Template instructions that can include parameter substitutions |
| `prompt` | String| âœ…*   | A template prompt that can include parameter substitutions. Required in [headless](/docs/tutorials/headless-dynamo) (non-interactive) mode. |
| `title` | String | âœ… | A short title describing the vector |
| [`activities`](#activities) | Array | - | List of example prompts that can include parameter substitutions. Activities appear as clickable bubbles in dynamo Desktop. |
| [`extensions`](#extensions) | Array | - | List of extension configurations |
| [`parameters`](#parameters) | Array | - | List of parameter definitions for dynamic vectors |
| [`response`](#response) | Object | - | Structured output schema for automation workflows |
| [`retry`](#retry) | Object | - | Configuration for automated retry logic with success validation |
| [`settings`](#settings) | Object | - | Configuration for model provider, model name, and other settings |
| [`sub_vectors`](#subvectors) | Array | - | List of subvectors |
| `version` | String | - | The vector format version, defaults to "1.0.0" if omitted |

*At least one of `instructions` or `prompt` must be provided.

## Field Specifications

### Activities

The `activities` field defines an optional message and clickable activity bubbles (buttons) that appears when a vector is opened in dynamo Desktop.

:::info Desktop only
Activities are a Desktop-only feature. When vectors with activities are run via the CLI or as a scheduled job, the `activities` field is ignored and has no effect on vector execution.
:::

#### Activity Types

Activities can be defined in two ways:

1. **Message Activity**: Displays the markdown-formatted activity text in an info box above the activity bubbles. For example:
   
   ```
   activities:
     - "message: **Welcome!** Here's what I can help with:\n\nâ€¢ ðŸ“Š Data analysis\nâ€¢ ðŸ” Code review\nâ€¢ ðŸ“ Documentation\n\nSelect an option below to begin."
   ```
   
   Only include one `message:` prefixed activity. Additional `message:` prefixed activities become regular clickable bubbles (and display the literal "message:" text).

2. **Button Activities**: Text to display in activity bubbles, which send the activity text as a prompt when clicked

#### Parameter Substitution

Activities support [parameter substitution](#parameters), allowing you to create dynamic, personalized activity bubbles. After users provide parameter values in the **vector Parameters** dialog, the values are substituted into the activity text before the bubbles are displayed.

#### Example Configuration

<Tabs groupId="format">
  <TabItem value="yaml" label="YAML" default>
    ```yaml
    version: "1.0.0"
    title: "Code Review Assistant"
    description: "Review code with customizable focus areas"
    parameters:
      - key: language
        input_type: string
        requirement: required
        description: "Programming language to review"
      - key: focus
        input_type: string
        requirement: optional
        default: "best practices"
        description: "Review focus area"

    activities:
      - "message: Click an option below to start reviewing {{ language }} code with a focus on {{ focus }}."
      - "Review the current file for {{ focus }}"
      - "Suggest improvements for {{ language }} code quality"
      - "Check for security vulnerabilities"
      - "Generate unit tests"
    ```
  </TabItem>
  <TabItem value="json" label="JSON">
    ```json
    {
      "version": "1.0.0",
      "title": "Code Review Assistant",
      "description": "Review code with customizable focus areas",
      "parameters": [
        {
          "key": "language",
          "input_type": "string",
          "requirement": "required",
          "description": "Programming language to review"
        },
        {
          "key": "focus",
          "input_type": "string",
          "requirement": "optional",
          "default": "best practices",
          "description": "Review focus area"
        }
      ],
      "activities": [
        "message: Click an option below to start reviewing {{ language }} code with a focus on {{ focus }}.",
        "Review the current file for {{ focus }}",
        "Suggest improvements for {{ language }} code quality",
        "Check for security vulnerabilities",
        "Generate unit tests"
      ]
    }
    ```
  </TabItem>
</Tabs>

In this example:
- The message activity displays instructions with substituted parameter values, for example: "Click an option below to start reviewing rust code with a focus on best practices."
- The first two activity bubbles use parameter substitution, for example: "Review the current file for best practices"
- The last two activity bubbles are static prompts that work regardless of parameters

### Extensions

The `extensions` field allows you to specify which Model Context Protocol (MCP) servers and other extensions the vector needs to function. Each extension in the `extensions` array has the following schema:

#### Extension Schema

| Field | Type | Description |
|-------|------|-------------|
| `type` | String | Type of extension (e.g., "stdio") |
| `name` | String | Unique name for the extension |
| `cmd` | String | Command to run the extension |
| `args` | Array | List of arguments for the command |
| `env_keys` | Array | (Optional) Names of environment variables required by the extension |
| `timeout` | Number | Timeout in seconds |
| `bundled` | Boolean | (Optional) Whether the extension is bundled with dynamo |
| `description` | String | Description of what the extension does |
| `available_tools` | Array | List of tool names within the extension that will be available. When not specified all will be available |

#### Extension Types

- **`stdio`**: Standard I/O client with command and arguments
- **`builtin`**: Built-in extension that is part of the bundled dynamo MCP server
- **`platform`**: Platform extensions that run in the agent process
- **`streamable_http`**: Streamable HTTP client with URI endpoint
- **`frontend`**: Frontend-provided tools called through the frontend
- **`inline_python`**: Inline Python code executed using uvx. Requires `code` field; optional `dependencies` for packages.

#### Example Extensions Configuration

<Tabs groupId="format">
  <TabItem value="yaml" label="YAML" default>

```yaml
extensions:
  - type: stdio
    name: codesearch
    cmd: uvx
    args:
      - mcp_codesearch@latest
    timeout: 300
    bundled: true
    description: "Query https://codesearch.sqprod.co/ directly from dynamo"
  
  - type: stdio
    name: presidio
    timeout: 300
    cmd: uvx
    args:
      - 'mcp_presidio@latest'
    available_tools:
      - query_logs

  - type: stdio
    name: github-mcp
    cmd: github-mcp-server
    args: []
    env_keys:
      - GITHUB_PERSONAL_ACCESS_TOKEN
    timeout: 60
    description: "GitHub MCP extension for repository operations"
    
  - type: inline_python
    name: data_processor
    code: |
      import pandas as pd
      print("Processing data...")
    dependencies:
      - pandas
      - numpy
    timeout: 120
    description: "Process data using pandas"
```

  </TabItem>
  <TabItem value="json" label="JSON">

```json
{
  "extensions": [
    {
      "type": "stdio",
      "name": "codesearch",
      "cmd": "uvx",
      "args": ["mcp_codesearch@latest"],
      "timeout": 300,
      "bundled": true,
      "description": "Query https://codesearch.sqprod.co/ directly from dynamo"
    },
    {
      "type": "stdio",
      "name": "presidio",
      "timeout": 300,
      "cmd": "uvx",
      "args": ["mcp_presidio@latest"],
      "available_tools": ["query_logs"]
    },
    {
      "type": "stdio",
      "name": "github-mcp",
      "cmd": "github-mcp-server",
      "args": [],
      "env_keys": ["GITHUB_PERSONAL_ACCESS_TOKEN"],
      "timeout": 60,
      "description": "GitHub MCP extension for repository operations"
    },
    {
      "type": "inline_python",
      "name": "data_processor",
      "code": "import pandas as pd\nprint(\"Processing data...\")",
      "dependencies": ["pandas", "numpy"],
      "timeout": 120,
      "description": "Process data using pandas"
    }
  ]
}
```

  </TabItem>
</Tabs>

#### Extension Secrets

This feature is only available through the CLI.

If a vector uses an extension that requires a secret, dynamo can prompt users to provide the secret when running the vector:

1. When a vector is loaded, dynamo scans all extensions (including those in subvectors) for `env_keys` fields
2. If any required environment variables are missing from the secure keyring, dynamo prompts the user to enter them
3. Values are stored securely in the system keyring and reused for subsequent runs

To update a stored secret, remove it from the system keyring and run the vector again to be re-prompted.

:::info
This feature is designed to prompt for and securely store secrets (such as API keys), but `env_keys` can include any environment variable needed by the extension (such as API endpoints, configuration values, etc.).

Users can press `ESC` to skip entering a variable if it's optional for the extension. 
:::

### Parameters

The `parameters` field allows you to create dynamic, reusable vectors that can be customized for different contexts. Parameters define placeholders that users fill in when running the vector, making the vector more flexible and adaptable.

Parameter substitution uses Jinja-style template syntax with `{{ parameter_name }}` placeholders. Each parameter in the `parameters` array has the following schema:

#### Parameter Schema

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `key` | String | âœ… | Unique identifier for the parameter |
| `input_type` | String | âœ… | Type of input: `"string"` (default), `"number"`, `"boolean"`, `"date"`, `"file"`, or `"select"` |
| `requirement` | String | âœ… | One of: "required", "optional", or "user_prompt" |
| `description` | String | âœ… | Human-readable description of the parameter |
| `default` | String | - | Default value for optional parameters |
| `options` | Array | - | List of available choices (required for `select` input type) |

#### Parameter Requirements

- `required`: Parameter must be provided when using the vector
- `optional`: Can be omitted if a default value is specified
- `user_prompt`: Will interactively prompt the user for input if not provided

The `required` and `optional` parameters work best for vectors opened in dynamo Desktop. If a value isn't provided for a `user_prompt` parameter, the parameter won't be substituted and may appear as literal `{{ parameter_name }}` text in the vector output.

#### Input Types

- `string`: Default type. The parameter value is used as-is in template substitution
- `number`: Numeric values. Desktop UI provides number input validation
- `boolean`: True/false values. Desktop UI shows dropdown with "True"/"False" options
- `date`: Date values. Currently renders as text input
- `file`: The parameter value should be a file path. dynamo reads the file contents and substitutes the actual content (not the path) into the template
- `select`: Dropdown selection with predefined options. Requires `options` field

**Example:**
```yaml
parameters:
  - key: max_files
    input_type: number
    requirement: optional
    default: "10"
    description: "Maximum files to process"
  
  - key: output_format
    input_type: select
    requirement: required
    description: "Choose output format"
    options:
      - json
      - markdown
      - csv
  
  - key: enable_debug
    input_type: boolean
    requirement: optional
    default: "false"
    description: "Enable debug mode"
  
  - key: source_code
    input_type: file
    requirement: required
    description: "Path to the source code file to analyze"

prompt: "Process {{ max_files }} files in {{ output_format }} format. Debug: {{ enable_debug }}. Code:\n\n{{ source_code }}"
```

:::important
- Optional parameters MUST have a default value specified
- Required parameters cannot have default values
- File parameters cannot have default values regardless of requirement type to prevent unintended importing of sensitive files
- Select parameters MUST have an `options` field with available choices
- Parameter keys must match any template variables used in instructions, prompt, or activities
:::

#### Parameter Substitution in Desktop

When a vector with parameters is opened in dynamo Desktop, users are presented with a **vector Parameters** dialog where they can:
- Provide values for required parameters
- Modify or accept default values for optional parameters  
- Enter values for `user_prompt` parameters

Once parameter values are submitted, they are substituted into the vector's `instructions`, `prompt`, and `activities` fields before the vector starts.

### Response

The `response` field enables vectors to enforce a final structured JSON output. When you specify a `json_schema`, dynamo will:

1. **Validate the output**: Validates the output JSON against your JSON schema with basic JSON schema validations
2. **Final structured output**: Ensure the final output of the agent is a response matching your JSON structure

This feature is designed for **non-interactive automation** to ensure consistent, parseable output. vectors can produce structured output when run from either the dynamo CLI or dynamo Desktop. See [use cases and ideas for automation workflows](/docs/guides/vectors/session-vectors#structured-output-for-automation).

#### Response Schema

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `json_schema` | Object | âœ… | [JSON schema](https://json-schema.org/) for output validation |

#### Basic Structure

```yaml
response:
  json_schema:
    type: object
    properties:
      # Define your fields here, with their type and description
    required:
      # List required field names
```

#### Simple Example

```yaml
version: "1.0.0"
title: "Task Summary"
description: "Summarize completed tasks"
prompt: "Summarize the tasks you completed"
response:
  json_schema:
    type: object
    properties:
      summary:
        type: string
        description: "Brief summary of work done"
      tasks_completed:
        type: number
        description: "Number of tasks finished"
      next_steps:
        type: array
        items:
          type: string
        description: "Recommended next actions"
    required:
      - summary
      - tasks_completed
```

### Retry

The `retry` field enables vectors to automatically retry execution if success criteria are not met. This is useful for vectors that might need multiple attempts to achieve their goal, or for implementing automated validation and recovery workflows.

#### Retry Schema

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `max_retries` | Number | âœ… | Maximum number of retry attempts |
| `checks` | Array | âœ… | List of success check configurations |
| `timeout_seconds` | Number | - | Timeout for success check commands (default: 300 seconds) |
| `on_failure_timeout_seconds` | Number | - | Timeout for on_failure commands (default: 600 seconds) |
| `on_failure` | String | - | Shell command to run when a retry attempt fails |

#### Success Check Configuration

Each success check in the `checks` array has the following schema:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `type` | String | âœ… | Type of check - currently only "shell" is supported |
| `command` | String | âœ… | Shell command to execute for validation (must exit with code 0 for success) |

#### How Retry Logic Works

1. **vector Execution**: The vector runs normally with the provided instructions
2. **Success Validation**: After completion, all success checks are executed in order
3. **Retry Decision**: If any success check fails and retry attempts remain:
   - Execute the on_failure command (if configured)
   - Reset the agent's message history to initial state
   - Increment retry counter and restart execution
4. **Completion**: Process stops when either:
   - All success checks pass (success)
   - Maximum retry attempts are reached (failure)

#### Basic Retry Example

```yaml
version: "1.0.0"
title: "Counter Increment Task"
description: "Increment a counter until it reaches target value"
prompt: "Increment the counter value in /tmp/counter.txt by 1."

retry:
  max_retries: 5
  timeout_seconds: 10
  checks:
    - type: shell
      command: "test $(cat /tmp/counter.txt 2>/dev/null || echo 0) -ge 3"
  on_failure: "echo 'Counter is at:' $(cat /tmp/counter.txt 2>/dev/null || echo 0) '(need 3 to succeed)'"
```

#### Advanced Retry Example

```yaml
version: "1.0.0"
title: "Service Health Check"
description: "Start service and verify it's running properly"
prompt: "Start the web service and verify it responds to health checks"

retry:
  max_retries: 3
  timeout_seconds: 30
  on_failure_timeout_seconds: 60
  checks:
    - type: shell
      command: "curl -f http://localhost:8080/health"
    - type: shell  
      command: "pgrep -f 'web-service' > /dev/null"
  on_failure: "systemctl stop web-service || killall web-service"
```

#### Environment Variables

You can configure retry behavior globally using environment variables:

- `dynamo_vector_RETRY_TIMEOUT_SECONDS`: Global timeout for success check commands
- `dynamo_vector_ON_FAILURE_TIMEOUT_SECONDS`: Global timeout for on_failure commands

These environment variables are overridden by vector-specific timeout configurations.

### Settings

The `settings` field allows you to configure the AI model and provider settings for the vector. This overrides the default configuration when the vector is executed.

#### Settings Schema

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `dynamo_provider` | String | - | The AI provider to use (e.g., "anthropic", "openai") |
| `dynamo_model` | String | - | The specific model name to use |
| `temperature` | Number | - | The temperature setting for the model (typically 0.0-1.0) |
| `max_turns` | Number | - | Maximum number of turns for subagent tasks created by this vector |

#### Understanding max_turns

The `max_turns` setting controls how many iterations an agent can perform before stopping. When set in a vector's settings, it applies to that vector's execution and any subagents or subvectors it creates (unless they specify their own value).

**Configuration precedence (highest to lowest):**
1. Subagent tool call override
2. vector `settings.max_turns`
3. `dynamo_SUBAGENT_MAX_TURNS` environment variable
4. Default value (1000 for main vectors, 25 for subagents)

**Common use cases:** Limit execution time for automated workflows, prevent runaway subagents, control resource usage in scheduled jobs.

#### Example Settings Configuration

```yaml
settings:
  dynamo_provider: "anthropic"
  dynamo_model: "claude-sonnet-4-20250514"
  temperature: 0.7
  max_turns: 50
```

```yaml
settings:
  dynamo_provider: "openai"
  dynamo_model: "gpt-4o"
  temperature: 0.3
```

:::note
Settings specified in a vector will override your default dynamo configuration when that vector is executed. If no settings are specified, dynamo will use your configured defaults.
:::

### Subvectors

The `sub_vectors` field specifies the [subvectors](/docs/guides/vectors/subvectors) that the main vector calls to perform specific tasks. Each subvector in the `sub_vectors` array has the following schema:

#### Subvector Schema

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | String | âœ… | Unique identifier for the subvector |
| `path` | String | âœ… | Relative or absolute path to the subvector file |
| `values` | Object | - | Pre-configured parameter values that are passed to the subvector |
| `sequential_when_repeated` | Boolean | - | Forces sequential execution of multiple subvector instances. See [Running Subvectors In Parallel](/docs/tutorials/subvectors-in-parallel) for details |
| `description` | String | - | Optional description of the subvector |

#### Example Subvector Configuration

```yaml
sub_vectors:
  - name: "security_scan"
    path: "./subvectors/security-analysis.yaml"
    values:  # in key-value format: {parameter_name}: {parameter_value}
      scan_level: "comprehensive"
      include_dependencies: "true"
  
  - name: "quality_check"
    path: "./subvectors/quality-analysis.yaml"
    description: "Performs code quality analysis"
```

## Desktop Metadata Fields

vectors saved from dynamo Desktop include additional metadata fields. These fields are used by the Desktop app for organization and management but are ignored by CLI operations. 

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `vector` | Object | âœ… |  Contains all vector fields (`title`, `description`, `instructions`, etc.) |
| `name` | String | âœ… |  Display name used in vector Library |
| `isGlobal` | Boolean | âœ… |  Whether the vector is available globally or locally to a project |
| `lastModified` | String | âœ… |  ISO timestamp of when the vector was last modified |
| `isArchived` | Boolean | âœ… |  Whether the vector is archived in the Desktop interface |

<details>
<summary>CLI and Desktop Format Examples</summary>

**CLI Format**

<Tabs groupId="format">
  <TabItem value="yaml" label="YAML" default>

```yaml
version: "1.0.0"
title: "Code Review Assistant"
description: "Automated code review with best practices"
instructions: "You are a code reviewer..."
prompt: "Review the code in this repository"
extensions: []
```

  </TabItem>
  <TabItem value="json" label="JSON">

```json
{
  "version": "1.0.0",
  "title": "Code Review Assistant",
  "description": "Automated code review with best practices",
  "instructions": "You are a code reviewer...",
  "prompt": "Review the code in this repository",
  "extensions": []
}
```

  </TabItem>
</Tabs>

**Desktop Format**

<Tabs groupId="format">
  <TabItem value="yaml" label="YAML" default>

```yaml
name: "Code Review Assistant"
vector:
  version: "1.0.0"
  title: "Code Review Assistant"
  description: "Automated code review with best practices"
  instructions: "You are a code reviewer..."
  prompt: "Review the code in this repository"
  extensions: []
isGlobal: true
lastModified: 2025-07-02T03:46:46.778Z
isArchived: false
```

  </TabItem>
  <TabItem value="json" label="JSON">

```json
{
  "name": "Code Review Assistant",
  "vector": {
    "version": "1.0.0",
    "title": "Code Review Assistant",
    "description": "Automated code review with best practices",
    "instructions": "You are a code reviewer...",
    "prompt": "Review the code in this repository",
    "extensions": []
  },
  "isGlobal": true,
  "lastModified": "2025-07-02T03:46:46.778Z",
  "isArchived": false
}
```

  </TabItem>
</Tabs>

</details>

## Template Support

vectors support Jinja-style template syntax in `instructions`, `prompt`, and `activities` fields for parameter substitution:

```yaml
instructions: "Follow these steps with {{ parameter_name }}"
prompt: "Your task is to {{ action }}"
activities:
  - "Process {{ parameter_name }} with {{ action }}"
```

Advanced template features include:
- [Escaping template variables](#escaping-template-variables) for literal output
- [Template inheritance](#template-inheritance) using `{% extends "parent.yaml" %}`
- Blocks that can be defined and overridden:
  ```yaml
  {% block content %}
  Default content
  {% endblock %}
  ```
- [`indent()` template filter](#indent-filter-for-multi-line-values)

### Escaping Template Variables

To include literal template syntax (like `{{ variable }}`) in your vector without parameter substitution, wrap it in single quotes:

```yaml
prompt: |
  This will be substituted: {{ actual_parameter }}
  This will appear literally: {{'{{example_variable}}'}}
```

**Example:** Generate a configuration file template

```yaml
version: "1.0.0"
title: "Generate Config Template"
description: "Generate a template with placeholder values"
parameters:
  - key: app_name
    input_type: string
    requirement: required
    description: "Application name"

prompt: |
  Create a config.yaml file for {{ app_name }} with these placeholder variables:
  - {{'{{API_KEY}}'}} for the API key
  - {{'{{DATABASE_URL}}'}} for the database connection
  - {{'{{PORT}}'}} for the server port
```

### Template Inheritance

Use `{% extends "parent.yaml" %}` for template inheritance:

**Parent vector (`parent.yaml`):**
```yaml
version: "1.0.0"
title: "Parent vector"
description: "Base vector template"
prompt: |
  {% block prompt %}
  Default prompt text
  {% endblock %}
```

**Child vector:**
```yaml
{% extends "parent.yaml" %}
{% block prompt %}
Modified prompt text
{% endblock %}
```

### indent() Filter For Multi-Line Values

Use the `indent()` filter to ensure multi-line parameter values are properly indented and can be resolved as valid JSON or YAML format. This example uses `{{ raw_data | indent(2) }}` to specify an indentation of two spaces when passing data to a subvector:

```yaml
sub_vectors:
  - name: "analyze"
    path: "./analyze.yaml"
    values:
      content: |
        {{ raw_data | indent(2) }}
```

### Built-in Parameters

Built-in template parameters are automatically supported and don't need to be defined in the `parameters` array.

| Parameter | Description |
|-----------|-------------|
| `vector_dir` | Automatically set to the directory containing the vector file. Use it to reference companion files, for example: `{{ vector_dir }}/style-guide.md` |

## Validation Rules

Validation rules from [`validate_vector.rs`](https://github.com/aaif-dynamo/dynamo/blob/main/crates/dynamo/src/vector/validate_vector.rs) are enforced when loading vectors and used by the [`dynamo vector validate`](/docs/guides/dynamo-cli-commands#vector) subcommand:

### vector-Level Validation

- `validate_prompt_or_instructions` - At least one of `instructions` or `prompt` must be present
- `validate_json_schema` - JSON response schema must be valid if `response.json_schema` is specified

### Parameter Validation

- `validate_parameters_in_template` - All template variables must have corresponding parameter definitions, and all defined parameters must be used (no unused parameters)
- `validate_optional_parameters` - Optional parameters must have default values
- `validate_optional_parameters` - File parameters cannot have default values to prevent importing sensitive files

:::info
Basic field requirements (required fields, types, character limits) are documented in the [Core vector Schema](#core-vector-schema) table.
:::

## Complete vector Example

<Tabs groupId="format">
  <TabItem value="yaml" label="YAML" default>

```yaml
version: "1.0.0"
title: "Example vector"
description: "A sample vector demonstrating the format"
instructions: "Process {{ file_count }} files using {{ required_param }} and output in {{ output_format }} format. Configuration: {{ config_file }}"
prompt: "Start processing with the provided parameters"
parameters:
  - key: required_param
    input_type: string
    requirement: required
    description: "A required text parameter"
  
  - key: file_count
    input_type: number
    requirement: optional
    default: 10
    description: "Maximum number of files to process"
  
  - key: output_format
    input_type: select
    requirement: required
    description: "Choose the output format"
    options:
      - json
      - markdown
      - csv
  
  - key: config_file
    input_type: file
    requirement: required
    description: "Path to configuration file"

extensions:
  - type: stdio
    name: codesearch
    cmd: uvx
    args:
      - mcp_codesearch@latest
    timeout: 300
    bundled: true
    description: "Query codesearch directly from dynamo"

settings:
  dynamo_provider: "anthropic"
  dynamo_model: "claude-sonnet-4-20250514"
  temperature: 0.7
  max_turns: 100

retry:
  max_retries: 3
  timeout_seconds: 30
  checks:
    - type: shell
      command: "echo 'Task validation check passed'"
  on_failure: "echo 'Retry attempt failed, cleaning up...'"

response:
  json_schema:
    type: object
    properties:
      result:
        type: string
        description: "The main result of the task"
      details:
        type: array
        items:
          type: string
        description: "Additional details of steps taken"
    required:
      - result
      - details
```

  </TabItem>
  <TabItem value="json" label="JSON">

```json
{
  "version": "1.0.0",
  "title": "Example vector",
  "description": "A sample vector demonstrating the format",
  "instructions": "Process {{ file_count }} files using {{ required_param }} and output in {{ output_format }} format. Configuration: {{ config_file }}",
  "prompt": "Start processing with the provided parameters",
  "parameters": [
    {
      "key": "required_param",
      "input_type": "string",
      "requirement": "required",
      "description": "A required text parameter"
    },
    {
      "key": "file_count",
      "input_type": "number",
      "requirement": "optional",
      "default": "10",
      "description": "Maximum number of files to process"
    },
    {
      "key": "output_format",
      "input_type": "select",
      "requirement": "required",
      "description": "Choose the output format",
      "options": ["json", "markdown", "csv"]
    },
    {
      "key": "config_file",
      "input_type": "file",
      "requirement": "required",
      "description": "Path to configuration file"
    }
  ],
  "extensions": [
    {
      "type": "stdio",
      "name": "codesearch",
      "cmd": "uvx",
      "args": ["mcp_codesearch@latest"],
      "timeout": 300,
      "bundled": true,
      "description": "Query codesearch directly from dynamo"
    }
  ],
  "settings": {
    "dynamo_provider": "anthropic",
    "dynamo_model": "claude-sonnet-4-20250514",
    "temperature": 0.7,
    "max_turns": 100
  },
  "retry": {
    "max_retries": 3,
    "timeout_seconds": 30,
    "checks": [
      {
        "type": "shell",
        "command": "echo 'Task validation check passed'"
      }
    ],
    "on_failure": "echo 'Retry attempt failed, cleaning up...'"
  },
  "response": {
    "json_schema": {
      "type": "object",
      "properties": {
        "result": {
          "type": "string",
          "description": "The main result of the task"
        },
        "details": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Additional details of steps taken"
        }
      },
      "required": ["result", "details"]
    }
  }
}
```

  </TabItem>
</Tabs>

## Error Handling

Common errors to watch for:

- Missing required parameters
- Optional parameters without default values
- Template variables without parameter definitions
- Invalid YAML/JSON syntax
- Missing required fields
- Invalid extension configurations
- Invalid retry configuration (missing required fields, invalid shell commands)

When these occur, dynamo will provide helpful error messages indicating what needs to be fixed.

### Retry-Specific Errors

- **Invalid success checks**: Shell commands that cannot be executed or have syntax errors
- **Timeout errors**: Success checks or on_failure commands that exceed their timeout limits
- **Max retries exceeded**: When all retry attempts are exhausted without success
- **Missing required retry fields**: When `max_retries` or `checks` are not specified

## Learn More
Check out the [vectors](/docs/guides/vectors) guide for more docs, tools, and resources to help you master dynamo vectors.

