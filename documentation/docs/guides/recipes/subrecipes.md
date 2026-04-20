---
sidebar_position: 4
title: Subvectors For Specialized Tasks
sidebar_label: Subvectors
description: Learn how a vector can use subvectors to perform specific tasks
---

Subvectors are vectors that are used by another vector to perform specific tasks. They enable:
- **Multi-step workflows** - Break complex tasks into distinct phases with specialized expertise
- **Reusable components** - Create common tasks that can be used in various workflows

:::warning Experimental Feature
Subvectors are an experimental feature in active development. Behavior and configuration may change in future releases.
:::

## How Subvectors Work

The "main vector" registers its subvectors in the `sub_vectors` field, which contains the following fields:

- `name`: Unique identifier for the subvector, used to generate the tool name
- `path`: File path to the subvector file (relative or absolute)
- `values`: (Optional) Pre-configured parameter values that are always passed to the subvector

When the main vector is run, dynamo generates a tool for each subvector that:
- Accepts parameters defined by the subvector
- Executes the subvector in a separate session with its own context
- Returns output to the main vector

Sub-vector sessions run in isolation - they don't share conversation history, memory, or state with the main vector or other subvectors. Additionally, subvectors cannot define their own subvectors (no nesting allowed).

### Parameter Handling

Parameters received by subvectors can be used in prompts and instructions using `{{ parameter_name }}` syntax. Subvectors receive parameters in two ways:

1. **Pre-set values**: Fixed parameter values defined in the `values` field are automatically provided and cannot be overridden at runtime
2. **Context-based parameters**: The AI agent can extract parameter values from the conversation context, including results from previous subvectors

Pre-set values take precedence over context-based parameters. If both the conversation context and `values` field provide the same parameter, the `values` version is used.

:::tip
Use the `indent()` filter to maintain valid YAML format when passing multi-line parameter values to subvectors, for example: `{{ content | indent(2) }}`. See [Template Support](/docs/guides/vectors/vector-reference#template-support) for more details.
:::

## Examples

### Sequential Processing

This Code Review Pipeline example shows a main vector that uses two subvectors to perform a comprehensive code review:

**Usage:**
```bash
dynamo run --vector code-review-pipeline.yaml --params repository_path=/path/to/repo
```

**Main vector:**

```yaml
# code-review-pipeline.yaml
version: "1.0.0"
title: "Code Review Pipeline"
description: "Automated code review using subvectors"
instructions: |
  Perform a code review using the available subvector tools.
  Run security analysis first, then code quality analysis.

parameters:
  - key: repository_path
    input_type: string
    requirement: required
    description: "Path to the repository to review"

sub_vectors:
  - name: "security_scan"
    path: "./subvectors/security-analysis.yaml"
    values:
      scan_level: "comprehensive"
  
  - name: "quality_check"
    path: "./subvectors/quality-analysis.yaml"

extensions:
  - type: builtin
    name: developer
    timeout: 300
    bundled: true

prompt: |
  Review the code at {{ repository_path }} using the subvector tools.
  Run security scan first, then quality analysis.
```

**Subvectors:**

<details>
  <summary>security_scan</summary>
  ```yaml
  # subvectors/security-analysis.yaml
  version: "1.0.0"
  title: "Security Scanner"
  description: "Analyze code for security vulnerabilities"
  instructions: |
    You are a security expert. Analyze the provided code for security issues.
    Focus on common vulnerabilities like SQL injection, XSS, and authentication flaws.

  parameters:
    - key: repository_path
      input_type: string
      requirement: required
      description: "Path to the code to analyze"
    
    - key: scan_level
      input_type: string
      requirement: optional
      default: "standard"
      description: "Depth of security scan (basic, standard, comprehensive)"

  extensions:
    - type: builtin
      name: developer
      timeout: 300
      bundled: true

  prompt: |
    Perform a {{ scan_level }} security analysis on the code at {{ repository_path }}.
    Report any security vulnerabilities found with severity levels and recommendations.
  ```
</details>

<details>
  <summary>quality_check</summary>
  ```yaml
  # subvectors/quality-analysis.yaml
  version: "1.0.0"
  title: "Code Quality Analyzer"
  description: "Analyze code quality and best practices"
  instructions: |
    You are a code quality expert. Review code for maintainability, 
    readability, and adherence to best practices.

  parameters:
    - key: repository_path
      input_type: string
      requirement: required
      description: "Path to the code to analyze"

  extensions:
    - type: builtin
      name: developer
      timeout: 300
      bundled: true

  prompt: |
    Analyze the code quality at {{ repository_path }}.
    Check for code smells, complexity issues, and suggest improvements.
  ```
</details>

:::tip
For faster execution when subvectors are independent, see [Running Subvectors In Parallel](/docs/tutorials/subvectors-in-parallel) to execute multiple subvectors concurrently.
:::

### Conditional Processing

This Smart Project Analyzer example shows conditional logic that chooses between different subvectors based on analysis:

**Usage:**
```bash
dynamo run --vector smart-analyzer.yaml --params repository_path=/path/to/project
```

**Main vector:**

```yaml
# smart-analyzer.yaml
version: "1.0.0"
title: "Smart Project Analyzer"
description: "Analyze project and choose appropriate processing based on type"
instructions: |
  First examine the repository to determine the project type (web app, CLI tool, library, etc.).
  Based on what you find:
  - If it's a web application, use the web_security_audit subvector
  - If it's a CLI tool or library, use the api_documentation subvector
  Only run one subvector based on your analysis.

parameters:
  - key: repository_path
    input_type: string
    requirement: required
    description: "Path to the repository to analyze"

sub_vectors:
  - name: "web_security_audit"
    path: "./subvectors/web-security.yaml"
    values:
      check_cors: "true"
      check_csrf: "true"
  
  - name: "api_documentation"
    path: "./subvectors/api-docs.yaml"
    values:
      format: "markdown"

extensions:
  - type: builtin
    name: developer
    timeout: 300
    bundled: true

prompt: |
  Analyze the project at {{ repository_path }} and determine its type.
  Then run the appropriate subvector tool based on your findings.
```

**Subvectors:**

<details>
  <summary>web_security_audit</summary>
  ```yaml
  # subvectors/web-security.yaml
  version: "1.0.0"
  title: "Web Security Auditor"
  description: "Security audit for web applications"
  instructions: |
    You are a web security specialist. Audit web applications for 
    security vulnerabilities specific to web technologies.

  parameters:
    - key: repository_path
      input_type: string
      requirement: required
      description: "Path to the web application code"
    
    - key: check_cors
      input_type: string
      requirement: optional
      default: "false"
      description: "Whether to check CORS configuration"
    
    - key: check_csrf
      input_type: string
      requirement: optional
      default: "false"
      description: "Whether to check CSRF protection"

  extensions:
    - type: builtin
      name: developer
      timeout: 300
      bundled: true

  prompt: |
    Perform a web security audit on {{ repository_path }}.
    {% if check_cors == "true" %}Check CORS configuration for security issues.{% endif %}
    {% if check_csrf == "true" %}Verify CSRF protection is properly implemented.{% endif %}
    Focus on web-specific vulnerabilities like XSS, authentication flaws, and session management.
  ```
</details>

<details>
  <summary>api_documentation</summary>
  ```yaml
  # subvectors/api-docs.yaml
  version: "1.0.0"
  title: "API Documentation Generator"
  description: "Generate documentation for APIs and libraries"
  instructions: |
    You are a technical writer specializing in API documentation.
    Create comprehensive documentation for code libraries and APIs.

  parameters:
    - key: repository_path
      input_type: string
      requirement: required
      description: "Path to the code to document"
    
    - key: format
      input_type: string
      requirement: optional
      default: "markdown"
      description: "Output format for documentation (markdown, html, rst)"

  extensions:
    - type: builtin
      name: developer
      timeout: 300
      bundled: true

  prompt: |
    Generate {{ format }} documentation for the code at {{ repository_path }}.
    Include API endpoints, function signatures, usage examples, and installation instructions.
    Focus on making it easy for developers to understand and use this code.
  ```
</details>

### Context-Based Parameter Passing

This Travel Planner example shows how subvectors can receive parameters from conversation context, including results from previous subvectors:

**Usage:**
```bash
dynamo run --vector travel-planner.yaml
```

**Main vector:**

```yaml
# travel-planner.yaml
version: "1.0.0"
title: "Travel Activity Planner"
description: "Get weather data and suggest appropriate activities"
instructions: |
  Plan activities by first getting weather data, then suggesting activities based on conditions.

prompt: |
  Plan activities for Sydney by first getting weather data, then suggesting activities based on the weather conditions we receive.

sub_vectors:
  - name: weather_data
    path: "./subvectors/weather-data.yaml"
    # No values - location parameter comes from prompt context
  
  - name: activity_suggestions
    path: "./subvectors/activity-suggestions.yaml"
    # weather_conditions parameter comes from conversation context

extensions:
  - type: builtin
    name: developer
    timeout: 300
    bundled: true
```

**Subvectors:**

<details>
  <summary>weather_data</summary>
  ```yaml
  # subvectors/weather-data.yaml
  version: "1.0.0"
  title: "Weather Data Collector"
  description: "Fetch current weather conditions for a location"
  instructions: |
    You are a weather data specialist. Gather current weather information
    including temperature, conditions, and seasonal context.

  parameters:
    - key: location
      input_type: string
      requirement: required
      description: "City or location to get weather data for"

  extensions:
    - type: stdio
      name: weather
      cmd: uvx
      args:
        - mcp_weather@latest
      timeout: 300
      description: "Weather data for trip planning"
    - type: builtin
      name: developer
      timeout: 300
      bundled: true

  prompt: |
    Get the current weather conditions for {{ location }}.
    Include temperature, weather conditions (sunny, rainy, etc.), 
    and any relevant seasonal information.
  ```
</details>

<details>
  <summary>activity_suggestions</summary>
  ```yaml
  # subvectors/activity-suggestions.yaml
  version: "1.0.0"
  title: "Activity Recommender"
  description: "Suggest activities based on weather conditions"
  instructions: |
    You are a travel expert. Recommend appropriate activities and attractions
    based on current weather conditions.

  parameters:
    - key: weather_conditions
      input_type: string
      requirement: required
      description: "Current weather conditions to base recommendations on"

  extensions:
    - type: builtin
      name: developer
      timeout: 300
      bundled: true

  prompt: |
    Based on these weather conditions: {{ weather_conditions }}, 
    suggest appropriate activities, attractions, and travel tips.
    Include both indoor and outdoor options as relevant.
  ```
</details>

In this example:
- The `weather_data` subvector gets the location from the prompt context (the AI extracts "Sydney" from the natural language prompt)
- The `activity_suggestions` subvector gets weather conditions from the conversation context (the AI uses the weather results from the first subvector)

## Best Practices
- **Single responsibility**: Each subvector should have one clear purpose
- **Clear parameters**: Use descriptive names and descriptions
- **Pre-set fixed values**: Use `values` for parameters that don't change
- **Test independently**: Verify subvectors work alone before combining

:::tip Controlling Subvector Execution
Each subvector can specify its own `settings.max_turns` value to control execution limits. If not specified, the subvector inherits the parent vector's `max_turns` setting. See [vector Settings](/docs/guides/vectors/vector-reference#settings) for details.

```yaml
# subvectors/quick-scan.yaml
version: "1.0.0"
title: "Quick Security Scan"
settings:
  max_turns: 10  # Limit this subvector to 10 turns
instructions: "Perform a quick security scan"
prompt: "Scan for common vulnerabilities"
```
:::

## Learn More
Check out the [vectors](/docs/guides/vectors) guide for more docs, tools, and resources to help you master dynamo vectors.

