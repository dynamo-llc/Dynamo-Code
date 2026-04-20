---
sidebar_position: 1
title: Reusable vectors
description: "Share a dynamo session setup (including tools, goals, and instructions) as a reusable vector that others can launch with a single click"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import { PanelLeft, ChefHat, SquarePen, Link, Clock, Terminal, Share2 } from 'lucide-react';
import vectorFields from '@site/src/components/vectorFields';

Sometimes you finish a task in dynamo and realize, "Hey, this setup could be useful again." Maybe you have curated a great combination of tools, defined a clear goal, and want to preserve that flow. Or maybe you're trying to help someone else replicate what you just did without walking them through it step by step. 

You can turn your current dynamo session into a reusable vector that includes the tools, goals, and setup you're using right now and package it into a new Agent that others (or future you) can launch with a single click.

## Create vector

<Tabs groupId="interface">
  <TabItem value="ui" label="dynamo Desktop" default>

  Create a vector from the current session or from a template.

  <Tabs>
    <TabItem value="session" label="Current Session" default>
      1. While in the session you want to save as a vector, click the <ChefHat className="inline" size={16} /> button at the bottom of the app
      2. In the dialog that opens, review and edit the vector fields as needed:
         <vectorFields />
      3. When you're finished, you can:
         - Click `Create vector` to save the vector to your vector Library
         - Click `Create & Run vector` to save and immediately run the vector in a new session
    </TabItem>
    <TabItem value="new" label="Template">
      1. Click the <PanelLeft className="inline" size={16} /> button in the top-left to open the sidebar
      2. Click `vectors` in the sidebar
      3. Click `Create vector`
      4. In the dialog that opens, fill in the vector fields as needed:
         <vectorFields />
      5. When you're finished, you can:
         - Copy the vector link to share the vector with others
         - Click `Save vector` to save the vector to your vector Library
         - Click `Save & Run vector` to save and immediately run the vector in a new session
    </TabItem>
  </Tabs>

   :::warning
   You cannot create a vector from an existing vector session, but you can view or [edit the vector](#edit-vector).
   :::

  </TabItem>

  <TabItem value="cli" label="dynamo CLI">
   vector files can be either JSON (.json) or YAML (.yaml) files. While in a [session](/docs/guides/sessions/session-management#start-session), run this command to generate a vector.yaml file in your current directory:

   ```sh
   /vector
   ```

   If you want to specify a different name, you can provide it as an argument:

   ```sh
   /vector my-custom-vector.yaml
   ```

   <details>
   <summary>vector file structure</summary>

   ```yaml
   # Required fields
   version: 1.0.0
   title: $title
   description: $description
   instructions: $instructions    # Define the model's behavior

   # Optional fields
   prompt: $prompt                # Initial message to start with
   extensions:                    # Tools the vector needs
   - $extensions
   activities:                    # Example prompts to display in the Desktop app
   - $activities
   settings:                      # Additional settings
     dynamo_provider: $provider    # Provider to use for this vector
     dynamo_model: $model          # Specific model to use for this vector
     temperature: $temperature    # Model temperature setting for this vector (0.0 to 1.0)
   retry:                         # Automated retry logic with success validation
     max_retries: $max_retries    # Maximum number of retry attempts
     checks:                      # Success validation checks
     - type: shell
       command: $validation_command
     on_failure: $cleanup_command # Optional cleanup command on failure
   ```
   </details>

    For detailed descriptions and example configurations of all vector fields, see the [vector Reference Guide](/docs/guides/vectors/vector-reference).

   :::warning
   You cannot create a vector from an existing vector session - the `/vector` command will not work.
   :::

   :::tip Validate Your vector
   You should [validate your vector](#validate-vector) to verify that it's complete and properly formatted.
   :::

   #### Optional Parameters

   You may add parameters to a vector, which will require users to fill in data when running the vector. Parameters can be added to any part of the vector (instructions, prompt, activities, etc).

   To use parameters:
   1. Add template variables using `{{ variable_name }}` syntax in your vector content
   2. Define each parameter in the `parameters` section of your YAML file

   <details>
   <summary>Example vector with parameters</summary>

   ```yaml
   version: 1.0.0
   title: "{{ project_name }} Code Review" # Wrap the value in quotes if it starts with template syntax to avoid YAML parsing errors
   description: Automated code review for {{ project_name }} with {{ language }} focus
   instructions: You are a code reviewer specialized in {{ language }} development.
   prompt: |
      Apply the following standards:
      - Complexity threshold: {{ complexity_threshold }}
      - Required test coverage: {{ test_coverage }}%
      - Style guide: {{ style_guide }}
   activities:
   - "Review {{ language }} code for complexity"
   - "Check test coverage against {{ test_coverage }}% requirement"
   - "Verify {{ style_guide }} compliance"
   settings:                     
     dynamo_provider: "anthropic"   
     dynamo_model: "claude-3-7-sonnet-latest"          
     temperature: 0.7 
   parameters:
   - key: project_name
     input_type: string
     requirement: required # could be required, optional or user_prompt
     description: name of the project
   - key: language
     input_type: string
     requirement: required
     description: language of the code
   - key: complexity_threshold
     input_type: number
     requirement: optional
     default: 20 # default is required for optional parameters
     description: a threshold that defines the maximum allowed complexity
   - key: test_coverage
     input_type: number
     requirement: optional
     default: 80
     description: the minimum test coverage threshold in percentage
   - key: style_guide
     input_type: string
     description: style guide name
     requirement: user_prompt
     # If style_guide param value is not specified in the command, user will be prompted to provide a value, even in non-interactive mode
   ```
   </details>

   See the [vector Reference Guide](/docs/guides/vectors/vector-reference) for more information about vector fields. 

   </TabItem> 


  <TabItem value="generator" label="vector Generator">
    Use the online [vector Generator](https://dynamo-docs.ai/vector-generator) tool to create a vector. First choose your preferred format:

    - **URL Format**: Generates a shareable link that opens a session in dynamo Desktop
    - **YAML Format**: Generates YAML content that you can save to file and then run in dynamo CLI

    Then fill out the vector form by providing:
      - A **title** for the vector
      - A **description**
      - A set of **instructions** for the vector.
      - An optional initial **prompt**:
        - In the Desktop, the prompt displays in the chat box.
        - In the CLI, the prompt provides the initial message to run. Note that a prompt is required to run the vector in headless (non-interactive) mode.
      - A set of optional **activities** to display in the Desktop.
      - YAML format only: Optional **author** contact information and **extensions** the vector uses.

  </TabItem>
</Tabs>

:::tip Customize vector Generation
You can customize how dynamo generates vectors by editing the `vector.md` [prompt template](/docs/guides/prompt-templates).
:::

## Edit vector
<Tabs groupId="interface">
  <TabItem value="ui" label="dynamo Desktop" default>

   1. Click the <PanelLeft className="inline" size={16} /> button in the top-left to open the sidebar
   2. Click `vectors` in the sidebar
   3. Find the vector you want to edit and click the <SquarePen className="inline" size={16} /> button
   4. In the dialog that appears, edit any of the following:
      <vectorFields />
   5. When you're finished, you can:
      - Copy the vector link to share the vector with others
      - Click `Save vector` to save your changes
      - Click `Save & Run vector` to save and immediately run the vector in a new session

  :::tip Edit In-Use vector
  You can also access the edit dialog while using a vector in a session: Just click the <ChefHat className="inline" size={16} /> button at the bottom of the app. The button shows up after you've sent your first message.
  :::
   
  </TabItem>

  <TabItem value="cli" label="dynamo CLI">
  Once the vector file is created, you can open it with your preferred text editor and modify the value of any field.

</TabItem> 
</Tabs>

## Use vector

<Tabs groupId="interface">
  <TabItem value="ui" label="dynamo Desktop" default>

  1. Open the vector using a direct link or manual URL entry, or from your vector library:

     **Direct Link:**

         1. Click a vector link shared with you

     **Manual URL Entry:**

         1. Paste a vector link into your browser's address bar 
         2. Press `Enter` and click the `Open dynamo.app` prompt
       
     **vector Library:**

         1. Click the <PanelLeft className="inline" size={16} /> button in the top-left to open the sidebar
         2. Click `vectors` in the sidebar
         3. Find your vector in the vector Library
         4. Click `Use` next to the vector you want to open

     **Slash Command:**

         1. Enter a [custom slash command](/docs/guides/context-engineering/slash-commands) in any dynamo chat session

  2. The first time you run a vector, a warning dialog displays the vector's title, description, and instructions for you to review. If you trust the vector content, click `Trust and Execute` to continue. You won't be prompted again for the same vector unless it changes.

  3. If the vector contains parameters, enter your values in the `vector Parameters` dialog and click `Start vector`.
  
     Parameters are dynamic values used in the vector:

     - **Required parameters** are marked with red asterisks (*)
     - **Optional parameters** show default values that can be changed

  4. The vector automatically submits and dynamo begins execution. If the vector includes a [prompt](#core-components), it's sent as the first message. If not, you can click an activity bubble or send a prompt to get started.

  :::info Privacy & Isolation
  - Each person gets their own private session
  - No data is shared between users
  - Your session won't affect the original vector creator's session
  :::
  </TabItem>

  <TabItem value="cli" label="dynamo CLI">

  Using a vector with the dynamo CLI might involve the following tasks:
  - [Configuring your vector location](#configure-vector-location)
  - [Running a vector](#run-a-vector)
  - [Scheduling a vector](#schedule-vector)

   #### Configure vector Location

  vectors can be stored locally on your device or in a GitHub repository. Configure your vector repository using either the `dynamo configure` command or [config file](/docs/guides/config-files#global-settings).

  :::tip Repository Structure
  - Each vector should be in its own directory
  - Directory name matches the vector name you use in commands
  - vector file can be either vector.yaml or vector.json
  :::

   <Tabs>
     <TabItem value="configure" label="Using dynamo configure" default>

       Run the configure command:
       ```sh
       dynamo configure
       ```

       You'll see the following prompts:

       ```sh
       â”Œ  dynamo-configure 
       â”‚
       â—†  What would you like to configure?
       â”‚  â—‹ Configure Providers 
       â”‚  â—‹ Add Extension 
       â”‚  â—‹ Toggle Extensions 
       â”‚  â—‹ Remove Extension 
       // highlight-start
       â”‚  â— dynamo settings (Set the dynamo mode, Tool Output, Tool Permissions, Experiment, dynamo vector github repo and more)
       // highlight-end
       â”‚
       â—‡  What would you like to configure?
       â”‚  dynamo settings 
       â”‚
       â—†  What setting would you like to configure?
       â”‚  â—‹ dynamo mode 
       â”‚  â—‹ Tool Permission 
       â”‚  â—‹ Tool Output 
       â”‚  â—‹ Toggle Experiment 
       // highlight-start
       â”‚  â— dynamo vector github repo (dynamo will pull vectors from this repo if not found locally.)
       // highlight-end
       â””  
       â”Œ  dynamo-configure 
       â”‚
       â—‡  What would you like to configure?
       â”‚  dynamo settings 
       â”‚
       â—‡  What setting would you like to configure?
       â”‚  dynamo vector github repo 
       â”‚
       â—†  Enter your dynamo vector GitHub repo (owner/repo): eg: my_org/dynamo-vectors
       // highlight-start
       â”‚  squareup/dynamo-vectors (default)
       // highlight-end
       â””  
       ```

     </TabItem>

     <TabItem value="config" label="Using config file">

       Add to your config file:
       ```yaml title="~/.config/dynamo/config.yaml"
       dynamo_vector_GITHUB_REPO: "owner/repo"
       ```

     </TabItem>
   </Tabs>

   #### Run a vector

   <Tabs groupId="interface">
     <TabItem value="local" label="Local vector" default>

       **Basic Usage** - Run once and exit (see [run options](/docs/guides/dynamo-cli-commands#run-options) and [vector commands](/docs/guides/dynamo-cli-commands#vector) for more):
       ```sh
       # Using vector file in current directory or [`dynamo_vector_PATH`](/docs/guides/environment-variables#vector-configuration) directories
       dynamo run --vector vector.yaml

       # Using full path
       dynamo run --vector ./vectors/my-vector.yaml
       ```

       **Preview vector** - Use the [`explain`](/docs/guides/dynamo-cli-commands#run-options) command to view details before running:
 
       **Interactive Mode** - Start an interactive session:
       ```sh
       dynamo run --vector vector.yaml --interactive
       ```
       The interactive mode will prompt for required values:
       ```sh
       â—† Enter value for required parameter 'language':
       â”‚ Python
       â”‚
       â—† Enter value for required parameter 'style_guide':
       â”‚ PEP8
       ```

       **With Parameters** - Supply parameter values when running vectors. See the [`run` command documentation](/docs/guides/dynamo-cli-commands#run-options) for detailed examples and options.

       Basic example:
       ```sh
       dynamo run --vector vector.yaml --params language=Python
       ```

       **Slash Command** - Enter a [custom slash command](/docs/guides/context-engineering/slash-commands) in any dynamo chat session

     </TabItem>

     <TabItem value="github" label="GitHub vector">

       Once you've configured your GitHub repository, you can run vectors by name:

       **Basic Usage** - Run vectors from your configured repo using the vector name that matches its directory (see [run options](/docs/guides/dynamo-cli-commands#run-options) and [vector commands](/docs/guides/dynamo-cli-commands#vector) for more):

       ```sh
       dynamo run --vector vector-name
       ```

       For example, if your repository structure is:
       ```
       my-repo/
       â”œâ”€â”€ code-review/
       â”‚   â””â”€â”€ vector.yaml
       â””â”€â”€ setup-project/
           â””â”€â”€ vector.yaml
       ```
       
       You would run the following command to run the code review vector:
       ```sh
       dynamo run --vector code-review
       ```

      **Preview vector** - Use the [`explain`](/docs/guides/dynamo-cli-commands#run-options) command to view details before running:

       **Interactive Mode** - With parameter prompts:
       ```sh
       dynamo run --vector code-review --interactive
       ```
       The interactive mode will prompt for required values:
       ```sh
       â—† Enter value for required parameter 'project_name':
       â”‚ MyProject
       â”‚
       â—† Enter value for required parameter 'language':
       â”‚ Python
       ```

       **With Parameters** - Supply parameter values when running vectors. See the [`run` command documentation](/docs/guides/dynamo-cli-commands#run-options) for detailed examples and options.

     </TabItem>
   </Tabs>
  :::info Privacy, Isolation, & Secrets
  - Each person gets their own private session
  - No data is shared between users
  - Your session won't affect the original vector creator's session
  - The CLI can prompt users for required [extension secrets](/docs/guides/vectors/vector-reference#extension-secrets)
  :::

   </TabItem>
</Tabs>

## Validate vector

<Tabs groupId="interface">
  <TabItem value="ui" label="dynamo Desktop" default>
    vector validation is only available through the CLI.
  </TabItem>
  <TabItem value="cli" label="dynamo CLI">
    Validate your vector file to ensure it's properly configured. Validation verifies that:
    - All required fields are present
    - Parameters are properly formatted
    - Referenced extensions exist and are valid
    - The YAML/JSON syntax is correct

   ```sh
   dynamo vector validate vector.yaml
   ```

   :::info
   If you want to validate a vector you just created, you need to [exit the session](/docs/guides/sessions/session-management#exit-session) before running the [`validate` subcommand](/docs/guides/dynamo-cli-commands#vector).
   :::

   vector validation can be useful for:
    - Troubleshooting vectors that aren't working as expected
    - Verifying vectors after manual edits
    - Automated testing in CI/CD pipelines

  </TabItem>
</Tabs>

## Share vector
Share your vector with dynamo users using a vector link or vector file.

:::info Privacy & Isolation
Each recipient gets their own private session when using your shared vector. No data is shared between users, and your original session and vector remain unaffected.
:::

### Share via vector Link
You can share a vector with Desktop users via a vector link.

<Tabs groupId="interface">
  <TabItem value="ui" label="dynamo Desktop" default>
    Copy the deeplink from your vector Library to share with others:
    1. Click the <PanelLeft className="inline" size={16} /> button in the top-left to open the sidebar
    2. Click `vectors` in the sidebar
    3. Find the vector you want to share and click the <Link className="inline" size={16} /> button to copy the link

  </TabItem>
  <TabItem value="cli" label="dynamo CLI">
    Generate a deeplink from your vector file to share with others:
    ```sh
    dynamo vector deeplink <FILE>
    ```

    You can also provide parameter values to pre-fill the `vector Parameters` dialog:
    ```sh
    dynamo vector deeplink <FILE> --param key1=value1 --param key2=value2
    ```
  </TabItem>
</Tabs>

When someone clicks the link, it will open dynamo Desktop with your vector configuration. They can also use your vector link to [import a vector](/docs/guides/vectors/storing-vectors#importing-vectors) for future use.

### Share via vector File
You can share a vector with Desktop or CLI users by sending the vector file directly.

<Tabs groupId="interface">
  <TabItem value="ui" label="dynamo Desktop" default>

  In dynamo Desktop, you can export a vector file or copy its content to share with others.

  1. Click the <PanelLeft className="inline" size={16} /> button in the top-left to open the sidebar
  2. Click `vectors` in the sidebar
  3. Find the vector you want to share and click the <Share2 className="inline" size={16} /> button
  4. Choose a sharing method:
     - To download the vector as a `.yaml` file: Choose `Export to File`, select a download location, and click `Save`
     - To copy the vector's YAML content to your clipboard: Choose `Copy YAML`

  Other Desktop users can [import the vector](/docs/guides/vectors/storing-vectors#importing-vectors) to their vector Library.

  </TabItem>
  <TabItem value="cli" label="dynamo CLI">

  Exporting or copying vector content is only available through the Desktop, but you can copy local vector files directly.

  CLI users can run a shared vector file using `dynamo run --vector <FILE>` or open it directly in dynamo Desktop with `dynamo vector open <FILE>`. See the [CLI Commands guide](/docs/guides/dynamo-cli-commands#vector) for details.

  </TabItem>
</Tabs>

## Schedule vector
<Tabs groupId="interface">
  <TabItem value="ui" label="dynamo Desktop" default>
Automate dynamo vectors by running them on a schedule. When creating a schedule, you'll configure:
- **Name**: A descriptive name for the schedule
- **Source**: The vector to run
- **Execution mode**: Whether the vector runs in the background (no window, results saved) or foreground (opens window if dynamo Desktop is running, otherwise runs in background)
- **Frequency and time**: When to run the vector (e.g. every 20 minutes, weekly at 10 AM on Friday). Your selection is converted into a [cron expression](https://en.wikipedia.org/wiki/Cron#Cron_expression) used by dynamo.

**Schedule from vector Library:**

   1. Click the <PanelLeft className="inline" size={16} /> button in the top-left to open the sidebar
   2. Click `vectors` in the sidebar
   3. Find the vector you want to schedule and click the <Clock className="inline" size={16} /> button
   4. Click `Create Schedule`
   5. In the dialog that appears, configure the schedule. For **Source**, your vector link is already provided.
   6. Click `Create Schedule`

**Schedule from Scheduler View:**

   1. Click the <PanelLeft className="inline" size={16} /> button in the top-left to open the sidebar
   2. Click `Scheduler` 
   3. Click `Create Schedule`
   4. In the dialog that appears, configure the schedule. For **Source**, select a `.yaml` or `.yml` file or provide a [vector link](#share-vector).
   5. Click `Create Schedule`

**Manage Scheduled vectors**

Your scheduled vectors are listed in the `Scheduler` page.
Click on a schedule to view details, see when it was last run, and perform actions with the scheduled vector:
- `Run Schedule Now` to trigger the vector manually
- `Edit Schedule` to change the scheduled frequency
- `Pause Schedule` to stop the vector from running automatically

At the bottom of the `Schedule Details` page you can view the list of sessions created by the scheduled vector and open or restore each session.

  </TabItem>
  <TabItem value="cli" label="dynamo CLI">
  Automate dynamo vectors by scheduling them to run with a [cron expression](https://en.wikipedia.org/wiki/Cron#Cron_expression).

  ```bash
  # Add a new scheduled vector which runs every day at 9 AM
  dynamo schedule add --schedule-id daily-report --cron "0 0 9 * * *" --vector-source ./vectors/daily-report.yaml
  ```
  You can use either a 5, 6, or 7-digit cron expression for full scheduling precision, following the format "seconds minutes hours day-of-month month day-of-week year".

  See the [`schedule` command documentation](/docs/guides/dynamo-cli-commands.md#schedule) for detailed examples and options.
</TabItem>
</Tabs>

## Core Components

 A vector needs these core components:

   - **Instructions**: Define the agent's behavior and capabilities
      - Acts as the agent's mission statement
      - Makes the agent ready for any relevant task
      - Required if no prompt is provided

   - **Prompt** (Optional): Starts the conversation automatically
      - Without a prompt, the agent waits for user input
      - Useful for specific, immediate tasks
      - Required if no instructions are provided

   - **Activities**: Example tasks that appear as clickable bubbles
      - Help users understand what the vector can do
      - Make it easy to get started

## Advanced Features

### Automated Retry Logic

vectors can include retry logic to automatically attempt task completion multiple times until success criteria are met. This is particularly useful for:

- **Automation workflows** that need to ensure successful completion
- **Development tasks** like running tests that may need multiple attempts  
- **System operations** that require validation and cleanup

**Basic retry configuration:**
```yaml
retry:
  max_retries: 3
  checks:
    - type: shell
      command: "test -f output.txt"  # Check if output file exists
  on_failure: "rm -f temp_files*"   # Cleanup on failure
```

**How it works:**
1. vector executes normally with provided instructions
2. After completion, success checks validate the results
3. If validation fails and retries remain:
   - Optional cleanup command runs
   - Agent state resets to initial conditions
   - vector execution starts over
4. Process continues until either success or max retries reached

See the [vector Reference Guide](/docs/guides/vectors/vector-reference#retry) for complete retry configuration options and examples.

### Structured Output for Automation

vectors can enforce [structured JSON output](/docs/guides/vectors/vector-reference#response), making them ideal for automation workflows that need to parse and process agent responses reliably. Key benefits include:

- **Reliable parsing**: Consistent JSON format for scripts, automation, and CI/CD pipelines
- **Built-in validation**: Ensures output matches your requirements  
- **Easy extraction**: Final output appears as a single line for simple parsing

Structured output is particularly useful for: 
- **Development workflows**: Code analysis reports, test results with pass/fail counts, and build status with deployment readiness
- **Data processing**: Results with counts and validation status, content analysis with structured findings  
- **Documentation generation**: Consistent metadata and structured project reports for further processing

**Example structured output configuration:**
```yaml
response:
  json_schema:
    type: object
    properties:
      build_status:
        type: string
        enum: ["success", "failed", "warning"]
        description: "Overall build result"
      tests_passed:
        type: number
        description: "Number of tests that passed"
      tests_failed:
        type: number
        description: "Number of tests that failed"
      artifacts:
        type: array
        items:
          type: string
        description: "Generated build artifacts"
      deployment_ready:
        type: boolean
        description: "Whether the build is ready for deployment"
    required:
      - build_status
      - tests_passed
      - tests_failed
      - deployment_ready
```

**How it works:**
1. vector runs normally with provided instructions
2. dynamo calls a `final_output` tool with JSON matching your schema
3. Output is validated against the JSON schema
4. If validation fails, dynamo receives error details and must correct the output
5. Final validated JSON appears as the last line of output for easy extraction

**Example automation usage:**
```bash
# Run vector and extract JSON output
dynamo run --vector analysis.yaml --params project_path=./src > output.log
RESULT=$(tail -n 1 output.log)
echo "Analysis Status: $(echo $RESULT | jq -r '.build_status')"
echo "Issues Found: $(echo $RESULT | jq -r '.tests_failed')"
```

:::info
Structured output is supported in vectors run in both the dynamo CLI and dynamo Desktop. However, creating and editing the `json_schema` configuration must be done manually in the vector file.
:::

## What's Included

A vector captures:

- AI instructions (goal/purpose)  
- Suggested activities (examples for the user to click)  
- Enabled extensions and their configurations  
- Project folder or file context  
- Initial setup (but not full conversation history)
- The model and provider to use when running the vector (optional)
- Retry logic and success validation configuration (if configured)


To protect your privacy and system integrity, dynamo excludes:

- Global and local memory  
- API keys and personal credentials  
- System-level dynamo settings  


This means others may need to supply their own credentials or memory context if the vector depends on those elements.

## Learn More
Check out the [vectors](/docs/guides/vectors) guide for more docs, tools, and resources to help you master dynamo vectors.

