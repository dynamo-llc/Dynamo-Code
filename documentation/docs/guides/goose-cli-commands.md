---
sidebar_position: 35
title: CLI Commands
sidebar_label: CLI Commands
toc_max_heading_level: 4
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

dynamo provides a command-line interface (CLI) with several commands for managing sessions, configurations and extensions. This guide covers all available CLI commands and interactive session features.

## Flag Naming Conventions

dynamo CLI follows consistent patterns for flag naming to make commands intuitive and predictable:

- **`--session-id`**: Used for session identifiers (e.g., `20251108_1`)
- **`--schedule-id`**: Used for schedule job identifiers (e.g., `daily-report`)
- **`-n, --name`**: Used for human-readable names
- **`--path`**: Used for file paths (legacy support)
- **`-o, --output`**: Used for output file paths
- **`-r, --resume` or `-r, --regex`**: Context-dependent (resume for sessions, regex for filters)
- **`-v, --verbose`**: Used for verbose output
- **`-l, --limit`**: Used for limiting result counts
- **`-f, --format`**: Used for specifying output formats
- **`-w, --working_dir`**: Used for working directory filters

### Core Commands

#### help
Display the help menu.

**Usage:**
```bash
dynamo --help
```

---

#### configure
Configure dynamo settings - providers, extensions, etc.

**Usage:**
```bash
dynamo configure
```

:::tip Type to Filter
When selecting from menus in `dynamo configure`, start typing to filter options in real-time. This works for lists of providers, extensions, and tools.
:::

---

#### info [options]
Shows dynamo information, including the version, configuration file location, session storage, and logs.

**Options:**
- **`-v, --verbose`**: Show detailed configuration settings, including environment variables and enabled extensions

**Usage:**
```bash
dynamo info
```

---

#### version
Check the current dynamo version you have installed.

**Usage:**
```bash
dynamo --version
```

---

#### update [options]
Update the dynamo CLI to a newer version.

**Options:**
- **`--canary, -c`**: Update to the canary (development) version instead of the stable version
- **`--reconfigure, -r`**: Forces dynamo to reset configuration settings during the update process

**Usage:**
```bash
# Update to latest stable version
dynamo update

# Update to latest canary version
dynamo update --canary

# Update and reconfigure settings
dynamo update --reconfigure
```

---

#### completion
Generate shell-specific scripts to enable tab completion of dynamo commands, subcommands, and options. The script is printed to stdout, so you need to redirect it to the appropriate location for your shell and then reload or source your shell configuration.

Once installed, you can:
- Press Tab to see available commands and subcommands
- Complete command names and flags automatically
- Discover options without checking `--help`

**Arguments:**
- **`<SHELL>`**: The shell to generate completions for. Supported shells: `bash`, `elvish`, `fish`, `powershell`, `zsh`

**Usage:**
```bash
# Generate completion script for your shell (outputs to stdout)
dynamo completion bash
dynamo completion zsh
dynamo completion fish
```

**Installation by Shell:**

<Tabs groupId="shells">
<TabItem value="zsh" label="Zsh" default>

Add this line to your `~/.zshrc`:

```bash
eval "$(dynamo completion zsh)"
```

Then reload your shell:
```bash
source ~/.zshrc
```

</TabItem>
<TabItem value="bash" label="Bash">

Add this line to your `~/.bashrc` or `~/.bash_profile`:

```bash
eval "$(dynamo completion bash)"
```

Then reload your shell:
```bash
source ~/.bashrc
```

</TabItem>
<TabItem value="fish" label="Fish">

```bash
dynamo completion fish > ~/.config/fish/completions/dynamo.fish
```

Then restart your terminal or run `exec fish`.

</TabItem>
<TabItem value="powershell" label="PowerShell">

Add this line to your PowerShell profile:

```powershell
dynamo completion powershell | Out-String | Invoke-Expression
```

Then reload your profile:
```powershell
. $PROFILE
```

</TabItem>
</Tabs>

:::tip Testing
After installing and reloading your shell, test completion by typing `dynamo ` and pressing Tab to see available commands, or `dynamo session --` and Tab to see available options.
:::

---

### Session Management

:::info Session Storage Migration
Starting with version 1.10.0, dynamo uses a SQLite database (`sessions.db`) instead of individual `.jsonl` files.
Your existing sessions are automatically imported to the database. Legacy `.jsonl` files remain on disk but are no longer managed by dynamo.
:::

#### session [options]
Start or resume interactive chat sessions.

**Basic Options:**
- **`--session-id <session_id>`**: Specify a session by its ID (e.g., '20251108_1')
- **`-n, --name <name>`**: Give the session a name
- **`--path <path>`**: Legacy parameter for specifying session by file path
- **`-r, --resume`**: Resume a previous session
- **`--fork`**: Create a new duplicate session with copied history. Must be used with `--resume`. Provide `--name` or `--session-id` to fork a specific session. Otherwise, forks the most recent session.
- **`--history`**: Show previous messages when resuming a session
- **`--container <container_id>`**: Run extensions inside a [Docker container](/docs/tutorials/dynamo-in-docker#running-extensions-in-docker-containers).
- **`--debug`**: Enable debug mode to output complete tool responses, detailed parameter values, and full file paths
- **`--max-tool-repetitions <NUMBER>`**: Set the maximum number of times the same tool can be called consecutively with identical parameters. Helps prevent infinite loops.
- **`--max-turns <NUMBER>`**: Set the maximum number of turns allowed without user input (default: 1000)

**Extension Options:**
- **`--with-extension <command>`**: Add stdio extensions
- **`--with-streamable-http-extension <url>`**: Add remote extensions over Streamable HTTP
- **`--with-builtin <id>`**: Enable built-in extensions (e.g., 'developer', 'computercontroller')

**Usage:**
```bash
# Start a basic session
dynamo session -n my-project

# Resume a previous session
dynamo session --resume -n my-project
dynamo session --resume --session-id 20251108_2
dynamo session --resume --path ./session.json    # exported session
dynamo session --resume --path ./session.jsonl   # legacy session storage

# Fork a specific session by name
dynamo session --resume --fork --name my-project

# Fork the most recent session and show message history
dynamo session --resume --fork --history

# Start with extensions
dynamo session --with-extension "npx -y @modelcontextprotocol/server-memory"
dynamo session --with-builtin developer
dynamo session --with-streamable-http-extension "http://localhost:8080/mcp"

# Advanced: Mix multiple extension types
dynamo session \
  --with-extension "echo hello" \
  --with-streamable-http-extension "http://localhost:8080/mcp" \
  --with-builtin "developer"

# Control session behavior
dynamo session -n my-session --debug --max-turns 25
```

---

#### session list [options]
List all saved sessions.

**Options:**
- **`-f, --format <format>`**: Specify output format (`text` or `json`). Default is `text`
- **`--ascending`**: Sort sessions by date in ascending order (oldest first)
- **`-w, --working_dir <path>`**: Filter sessions by working directory
- **`-l, --limit <number>`**: Limit the number of results

**Usage:**
```bash
# List all sessions in text format (default)
dynamo session list

# List sessions in JSON format
dynamo session list --format json

# Sort sessions by date in ascending order
dynamo session list --ascending

# Filter sessions by working directory
dynamo session list -w ~/projects/myapp

# List only the 10 most recent sessions
dynamo session list --limit 10
```

---

#### session remove [options]
Remove one or more saved sessions.

**Options:**
- **`--session-id <session_id>`**: Remove a specific session by its session ID
- **`-n, --name <name>`**: Remove a specific session by its name
- **`-r, --regex <pattern>`**: Remove sessions matching a regex pattern
- **`--path <path>`**: Remove a specific session by its file path (legacy)

**Usage:**
```bash
# Interactive removal (prompts you to choose sessions)
dynamo session remove

# Remove a specific session by ID
dynamo session remove --session-id 20251108_3

# Remove a specific session by name
dynamo session remove -n my-project

# Remove all sessions starting with "project-"
dynamo session remove -r "project-.*"

# Remove all sessions containing "migration"
dynamo session remove -r ".*migration.*"
```

:::caution
Session removal is permanent and cannot be undone. dynamo will show which sessions will be removed and ask for confirmation before deleting.
:::

---

#### session export [options]
Export sessions in different formats for backup, sharing, migration, or documentation purposes.

**Options:**
- **`--session-id <session_id>`**: Export a specific session by ID
- **`-n, --name <name>`**: Export a specific session by name
- **`--path <path>`**: Export a specific session by file path (legacy)
- **`-o, --output <file>`**: Save exported content to a file (default: stdout)
- **`--format <format>`**: Output format: `markdown`, `json`, `yaml`. Default is `markdown`

**Export Formats:**
- **`json`**: Complete session backup preserving all data including conversation history, metadata, and settings
- **`yaml`**: Complete session backup in YAML format
- **`markdown`**: Default format that creates a formatted, readable version of the conversation for documentation and sharing

**Usage:**
```bash
# Interactive export
dynamo session export

# Export specific session as JSON for backup
dynamo session export -n my-session --format json -o session-backup.json

# Export specific session as readable markdown
dynamo session export -n my-session -o session.md

# Export to stdout in different formats
dynamo session export --session-id 20251108_4 --format json
dynamo session export -n my-session --format yaml

# Export session by path (legacy)
dynamo session export --path ./my-session.jsonl -o exported.md
```

---

#### session diagnostics [options]
Generate a comprehensive diagnostics bundle for troubleshooting issues with a specific session.

**Options:**
- **`--session-id <session_id>`**: Generate diagnostics for a specific session by ID
- **`-n, --name <name>`**: Generate diagnostics for a specific session by name
- **`--path <path>`**: Generate diagnostics for a specific session by file path (legacy)
- **`-o, --output <file>`**: Save diagnostics bundle to a specific file path (default: `diagnostics_{session_id}.zip`)

**What's included:**
- **System Information**: App version, operating system, architecture, and timestamp
- **Session Data**: Complete conversation messages and history for the specified session
- **Configuration Files**: Your [configuration files](/docs/guides/config-files) (if they exist)
- **Log Files**: Recent application logs for debugging

**Usage:**
```bash
# Generate diagnostics for a specific session by ID
dynamo session diagnostics --session-id 20251108_5

# Generate diagnostics for a session by name
dynamo session diagnostics -n my-project-session

# Save diagnostics to a custom location
dynamo session diagnostics --session-id 20251108_5 -o /path/to/my-diagnostics.zip

# Interactive selection (prompts you to choose a session)
dynamo session diagnostics
```

:::warning Privacy Notice
Diagnostics bundles contain your session messages and system information. If your session includes sensitive data (API keys, personal information, proprietary code), review the contents before sharing publicly.
:::

:::tip
Generate diagnostics before reporting bugs to provide technical details that help with faster resolution. The ZIP file can be attached to GitHub issues or shared with support.
:::

---

### Task Execution

#### run [options]
Execute commands from an instruction file or stdin. Check out the [full guide](/docs/guides/running-tasks) for more info.

**Input Options:**
- **`-i, --instructions <FILE>`**: Path to instruction file containing commands. Use `-` for stdin
- **`-t, --text <TEXT>`**: Input text to provide to dynamo directly
- **`--system <TEXT>`**: Provide additional system instructions to customize the agent's behavior
- **`--vector <vector_FILE_NAME> <OPTIONS>`**: Load a custom vector in current session
- **`--params <KEY=VALUE>`**: Key-value parameters to pass to the vector file. Can be specified multiple times
- **`--sub-vector <vector>`**: Specify sub-vectors to include alongside the main vector. Can be specified multiple times

**Session Options:**
- **`-s, --interactive`**: Continue in interactive mode after processing initial input
- **`-n, --name <name>`**: Name for this run session (e.g. `daily-tasks`)
- **`-r, --resume`**: Resume from a previous run
- **`--path <PATH>`**: Path for this run session (e.g. `./playground.jsonl`). Used for legacy file-based session storage.
- **`--container <container_id>`**: Run extensions [inside a Docker container](/docs/tutorials/dynamo-in-docker#running-extensions-in-docker-containers).
- **`--no-session`**: Run dynamo commands without creating or storing a session file

**Extension Options:**
- **`--with-extension <COMMAND>`**: Add stdio extensions (can be used multiple times)
- **`--with-streamable-http-extension <URL>`**: Add remote extensions over Streamable HTTP (can be used multiple times)
- **`--with-builtin <name>`**: Add builtin extensions by name (e.g., 'developer' or multiple: 'developer,github')

**Control Options:**
- **`--debug`**: Output complete tool responses, detailed parameter values, and full file paths
- **`--max-tool-repetitions <NUMBER>`**: Maximum number of times the same tool can be called consecutively with identical parameters. Helps prevent infinite loops
- **`--max-turns <NUMBER>`**: Maximum number of turns allowed without user input (default: 1000)
- **`--explain`**: Show a vector's title, description, and parameters
- **`--render-vector`**: Print the rendered vector instead of running it
- **`-q, --quiet`**: Quiet mode. Suppress non-response output, printing only the model response to stdout
- **`--output-format <FORMAT>`**: Output format (`text`, `json`, or `stream-json`). Default is `text`. Use JSON structured output for automation and scripting: `json` for results after completion, `stream-json` for events as they occur
- **`--provider`**: Specify the provider to use for this session (overrides environment variable)
- **`--model`**: Specify the model to use for this session (overrides environment variable)

**Usage:**
```bash
# Run from instruction file
dynamo run --instructions plan.md

# Load a vector with a prompt that dynamo executes and then exits  
dynamo run --vector vector.yaml

# Load a vector and stay in an interactive session
dynamo run --vector vector.yaml --interactive

# Load a vector in debug mode
dynamo run --vector vector.yaml --debug

# Show vector details
dynamo run --vector vector.yaml --explain

# Run a vector with parameters
dynamo run --vector vector.yaml --params environment=production --params region=us-west-2

# Run instructions from a file without session storage
dynamo run --no-session -i instructions.txt

# Run with a specified provider and model
dynamo run --provider anthropic --model claude-4-sonnet -t "initial prompt"

# Run with limited turns before prompting user
dynamo run --vector vector.yaml --max-turns 10
```

---

#### bench
Used to evaluate system-configuration across a range of practical tasks. See the [detailed guide](/docs/tutorials/benchmarking) for more information.

**Usage:**
```bash
dynamo bench ...etc.
```

---

#### vector
Used to validate vector files, manage vector sharing, list available vectors, and open vectors in dynamo desktop.

**Commands:**
- **`deeplink <vector_NAME>`**: Generate a shareable link for a vector file
  - **`-p, --param <KEY=VALUE>`**: Pre-fill vector parameter (can be specified multiple times)
- **`list [OPTIONS]`**: List all available vectors from local directories and configured GitHub repositories
  - **`--format <FORMAT>`**: Output format (`text` or `json`). Default is `text`
  - **`-v, --verbose`**: Show verbose information including vector titles and full file paths
- **`open <vector_NAME>`**: Open a vector file directly in dynamo desktop
  - **`-p, --param <KEY=VALUE>`**: Pre-fill vector parameter (can be specified multiple times)
- **`validate <vector_NAME>`**: Validate a vector file

**Usage:**
```bash
# Generate a shareable link
dynamo vector deeplink my-vector.yaml

# Generate a deeplink and provide parameter values
dynamo vector deeplink my-vector.yaml -p environment=production -p region=us-west-2

# List all available vectors
dynamo vector list

# List vectors with detailed information
dynamo vector list --verbose

# List vectors in JSON format for automation
dynamo vector list --format json

# Open a vector in dynamo desktop
dynamo vector open my-vector.yaml

# Open a vector by name
dynamo vector open my-vector

# Open a vector and provide parameter value
dynamo vector open my-vector --param name=myproject

# Validate a vector file
dynamo vector validate my-vector.yaml

# Get help about vector commands
dynamo vector help
```

---

#### schedule
Automate vectors by running them on a [schedule](/docs/guides/vectors/session-vectors.md#schedule-vector).

**Commands:**
- `add <OPTIONS>`: Create a new scheduled job. Copies the current version of the vector to `~/.local/share/dynamo/scheduled_vectors`
- `list`: View all scheduled jobs
- `remove`: Delete a scheduled job
- `sessions`: List sessions created by a scheduled vector
- `run-now`: Run a scheduled vector immediately
- `cron-help`: Show cron expression examples and help

**Options:**
- `--schedule-id <NAME>`: A unique ID for the scheduled job (e.g. `daily-report`)
- `--cron "* * * * * *"`: Specifies when a job should run using a [cron expression](https://en.wikipedia.org/wiki/Cron#Cron_expression)
- `--vector-source <PATH>`: Path to the vector YAML file
- `-l, --limit <NUMBER>`: Max number of sessions to display when using the `sessions` command

**Usage:**
```bash
dynamo schedule <COMMAND>

# Add a new scheduled vector which runs every day at 9 AM
dynamo schedule add --schedule-id daily-report --cron "0 0 9 * * *" --vector-source ./vectors/daily-report.yaml

# List all scheduled jobs
dynamo schedule list

# List the 10 most recent dynamo sessions created by a scheduled job
dynamo schedule sessions --schedule-id daily-report -l 10

# Run a vector immediately
dynamo schedule run-now --schedule-id daily-report

# Remove a scheduled job
dynamo schedule remove --schedule-id daily-report
```

---

#### mcp
Run an enabled MCP server specified by `<name>` (e.g. `'Google Drive'`).

**Usage:**
```bash
dynamo mcp <name>
```

---

#### acp
Run dynamo as an Agent Client Protocol (ACP) agent server over stdio. This enables dynamo to work with ACP-compatible clients like Zed.

ACP is an emerging protocol specification that standardizes communication between AI agents and client applications, making it easier for clients to integrate with various AI agents.

**Usage:**
```bash
dynamo acp
```

:::info
This command is automatically invoked by ACP-compatible clients and is not typically run directly by users. The client manages the lifecycle of the `dynamo acp` process. See [Using dynamo in ACP Clients](/docs/guides/acp-clients) for details.
:::

---

### Project Management

#### project
Start working on your last project or create a new one. For detailed usage examples and workflows, see [Managing Projects Guide](/docs/guides/managing-projects).

**Alias**: `p`

**Usage:**
```bash
dynamo project
```

---

#### projects
Choose one of your projects to start working on.

**Alias**: `ps`

**Usage:**
```bash
dynamo projects
```

---

### Terminal Integration

#### @dynamo / @g
Ask dynamo questions directly from your shell prompt, with command history included in the context. These aliases are created when you set up [terminal integration](/docs/guides/terminal-integration.md).

**Examples:**
```bash
# Ask questions with command history context
@dynamo create a python script to process these files
@dynamo create a PR description summarizing these changes
@g how do I fix these permission denied errors?
```

---

## Interactive Session Features

### Slash Commands

Once you're in an interactive session (via `dynamo session` or `dynamo run --interactive`), you can use these slash commands. All commands support tab completion. Press `/ + <Tab>` to cycle through available commands.

**Available Commands:**
- **`/?` or `/help`** - Display the help menu
- **`/builtin <names>`** - Add builtin extensions by name (comma-separated)
- **`/clear`** - Clear the current chat history
- **`/endplan`** - Exit plan mode and return to 'normal' dynamo mode
- **`/exit` or `/quit`** - Exit the session
- **`/extension <command>`** - Add a stdio extension (format: ENV1=val1 command args...)
- **`/mode <name>`** - Set the dynamo mode to use ('auto', 'approve', 'chat', 'smart_approve')
- **`/plan <message_text>`** - Enter 'plan' mode with optional message. Create a plan based on the current messages and ask user if they want to act on it
- **`/prompt <n> [--info] [key=value...]`** - Get prompt info or execute a prompt
- **`/prompts [--extension <name>]`** - List all available prompts, optionally filtered by extension
- **`/vector [filepath]`** - Generate a vector from the current conversation and save it to the specified filepath (must end with .yaml). If no filepath is provided, it will be saved to ./vector.yaml
- **`/compact`** - Compact and summarize the current conversation to reduce context length while preserving key information
- **`/r`** - Toggle full tool output display (show complete tool parameters without truncation)
- **`/t`** - Toggle between `light`, `dark`, and `ansi` themes. [More info](#themes).
- **`/t <name>`** - Set theme directly (light, dark, ansi)

**Examples:**
```bash
# Create a plan for triaging test failures
/plan let's create a plan for triaging test failures

# List all prompts from the developer extension
/prompts --extension developer

# Switch to chat mode
/mode chat

# Add a builtin extension during the session
/builtin developer

# Clear the current conversation history
/clear
```
You can also create [custom slash commands for running vectors](/docs/guides/context-engineering/slash-commands) in dynamo Desktop or the CLI. 

---

### Themes

The `/t` command controls the syntax highlighting theme for markdown content in dynamo CLI responses. This affects the styles used for headers, code blocks, bold/italic text, and other markdown elements in the response output.

**Commands:**
- `/t` - Cycles through themes: `light` â†’ `dark` â†’ `ansi` â†’ `light`
- `/t light` - Sets `light` theme (subtle light colors)
- `/t dark` - Sets `dark` theme (subtle darker colors)
- `/t ansi` - Sets `ansi` theme (most visually distinct option with brighter colors)

**Configuration:**
- The default theme is `dark`
- The theme setting is saved to the [configuration file](/docs/guides/config-files) as `dynamo_CLI_THEME` and persists between sessions
- The saved configuration can be overridden for the session using the `dynamo_CLI_THEME` [environment variable](/docs/guides/environment-variables#session-management)

**Custom Syntax Highlighting:**

You can customize the underlying syntax highlighting theme used for code blocks by setting:
- `dynamo_CLI_LIGHT_THEME` - Theme used when in light mode (default: "GitHub")
- `dynamo_CLI_DARK_THEME` - Theme used when in dark mode (default: "zenburn")

These accept any [bat theme name](https://github.com/sharkdp/bat#adding-new-themes). Popular options include "Dracula", "Nord", "Solarized (light)", "Solarized (dark)", "OneHalfDark", and "Monokai Extended". Run `bat --list-themes` to see all available themes.

:::info
Syntax highlighting styles only affect the font, not the overall terminal interface. The `light` and `dark` themes have subtle differences in font color and weight.

The dynamo CLI theme is independent from the dynamo Desktop theme.
:::

**Examples:**
```bash
# Set ANSI theme for the session via environment variable
export dynamo_CLI_THEME=ansi
dynamo session --name use-custom-theme

# Toggle theme during a session
/t

# Set the light theme during a session
/t light
```

---

## Navigation and Controls

### Keyboard Shortcuts

**Session Control:**
- **`Ctrl+C`** - Clear the current line if text is entered, interrupt the current request if processing, or exit the session if line is empty
- **`Ctrl+J`** - Add a newline. Can customize the character via `dynamo_CLI_NEWLINE_KEY` in the [config file](/docs/guides/config-files) (e.g. `dynamo_CLI_NEWLINE_KEY: n`) or as an [environment variable](/docs/guides/environment-variables#session-management). Avoid "c" and common terminal shortcuts like "r", "w", "z".

**Navigation:**
- **`Cmd+Up/Down arrows`** - Navigate through command history
- **`Ctrl+R`** - Interactive command history search (reverse search). [More info](#command-history-search).

---

### External Editor Mode

For composing longer prompts or working with complex code snippets, you can configure dynamo to use your preferred text editor instead of CLI input. This replaces the standard CLI input and keyboard shortcuts for the entire session.

**How it works:**
1. dynamo opens your configured editor with a template file
2. Type your prompt after the `# Your prompt:` heading (conversation history is shown below for context)
3. Save the file and close/exit the editor to send your prompt to dynamo
4. dynamo processes your prompt and reopens the editor with the response added to the conversation history
5. Repeat steps 2-4 for each message in the conversation

You can use any editor that accepts a file path argument, such as vim, nano, emacs, and VS Code.

**Configuration:**

<Tabs>
  <TabItem value="envvar" label="Environment Variable" default>

  Applies to the current session only.

  ```bash
  # For terminal editors like vim or nano
  export dynamo_PROMPT_EDITOR=vim

  # Or for GUI editors like VS Code (use --wait flag)
  export dynamo_PROMPT_EDITOR="code --wait"
  ```

  </TabItem>
  <TabItem value="config" label="Config File">

  Persists across all sessions unless overridden by the environment variable.
  
  1. Navigate to the dynamo [configuration file](/docs/guides/config-files). For example, navigate to `~/.config/dynamo/config.yaml` on macOS.
  2. Add `dynamo_PROMPT_EDITOR` and set it to your preferred editor:
  
  ```yaml
  # For terminal editors like vim or nano
  dynamo_PROMPT_EDITOR: vim

  # Or for GUI editors like VS Code (use --wait flag)
  dynamo_PROMPT_EDITOR: code --wait
  ```

  </TabItem>
</Tabs>

**Using GUI Editors:**

GUI editors require a `--wait` or equivalent flag to ensure dynamo waits for you to finish editing before continuing. Without this flag, the editor opens but dynamo immediately proceeds as if you're done. Terminal editors like vim and nano don't need this flag.

---

### Command History Search

The `Ctrl+R` shortcut provides interactive search through your stored CLI [command history](/docs/guides/logs#command-history). This feature makes it easy to find and reuse recent commands without retyping them. When you type a search term, dynamo searches backwards through your history for matches.

**How it works:**
1. Press `Ctrl+R` in your dynamo CLI session
2. Type a search term
3. Navigate through the results using:
   - `Ctrl+R` to cycle backwards through earlier matches
   - `Ctrl+S` to cycle forward through newer matches
4. Press `Return` (or `Enter`) to run the found command, or `Esc` to cancel

For example, instead of retyping this long command:

```
analyze the performance issues in the sales database queries and suggest optimizations
```

Use the `"sales database"` or `"optimization"` search term to find and rerun it.

**Search tips:**
- **Distinctive terms work best**: Choose unique words or phrases to help filter the results
- **Partial matches and multiple words are supported**: You can search for phrases like `"gith"` and `"run the unit test"`

