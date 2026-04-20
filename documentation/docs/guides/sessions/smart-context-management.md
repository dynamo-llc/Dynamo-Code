---
title: Smart Context Management
sidebar_position: 3
sidebar_label: Smart Context Management
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import { ScrollText } from 'lucide-react';
import { PanelLeft } from 'lucide-react';

When working with [Large Language Models (LLMs)](/docs/getting-started/providers), there are limits to how much conversation history they can process at once. dynamo provides smart context management features to help handle context and conversation limits so you can maintain productive sessions. Here are some key concepts:

- **Context Length**: The amount of conversation history the LLM can consider, also referred to as the context window
- **Context Limit**: The maximum number of tokens the model can process
- **Context Management**: How dynamo handles conversations approaching these limits
- **Turn**: One complete prompt-response interaction between dynamo and the LLM

## How dynamo Manages Context
dynamo uses a two-tiered approach to context management:

1. **Auto-Compaction**: Proactively summarizes conversation when approaching token limits
2. **Context Strategies**: Backup strategy used if the context limit is still exceeded after auto-compaction

This layered approach lets dynamo handle token and context limits gracefully.

## Automatic Compaction
dynamo automatically compacts (summarizes) older parts of your conversation when approaching token limits, allowing you to maintain long-running sessions without manual intervention. 
Auto-compaction is triggered by default when you reach 80% of the token limit in dynamo Desktop and the dynamo CLI.

Control the auto-compaction behavior with the `dynamo_AUTO_COMPACT_THRESHOLD` [environment variable](/docs/guides/environment-variables.md#session-management). 
Disable this feature by setting the value to `0.0`.

```
# Automatically compact sessions when 60% of available tokens are used
export dynamo_AUTO_COMPACT_THRESHOLD=0.6
```

When you reach the auto-compaction threshold:
  1. dynamo will automatically start compacting the conversation to make room.
  2. Once complete, you'll see a confirmation message that the conversation was compacted and summarized.
  3. Continue the session. Your previous conversation remains visible, but only the compacted conversion is included in the active context for dynamo.

:::tip Customize Compaction
You can customize how dynamo summarizes conversations during compaction by editing the `compaction.md` [prompt template](/docs/guides/prompt-templates).
:::

:::tip Tool Output Summarization
To help maintain efficient context usage, dynamo summarizes older tool call outputs in the background while keeping recent calls in full detail. By default, this happens when you have more than 10 tool calls in a session. For advanced tuning, see [`dynamo_TOOL_CALL_CUTOFF`](/docs/guides/environment-variables#session-management).
:::

### Manual Compaction
You can also trigger compaction manually before reaching context or token limits:

<Tabs groupId="interface">
  <TabItem value="ui" label="dynamo Desktop" default>

  1. Point to the token usage indicator dot next to the model name at the bottom of the app
  2. Click <ScrollText className="inline" size={16} /> `Compact now` in the context window that appears
  3. Once complete, you'll see a confirmation message that the conversation was compacted and summarized.
  4. Continue the session. Your previous conversation remains visible, but only the compacted conversion is included in the active context for dynamo.

  :::info 
  You must send at least one message in the chat before the `Compact now` button is enabled. 
  :::

</TabItem>
<TabItem value="cli" label="dynamo CLI" default>

To proactively trigger summarization before reaching context limits, use the `/summarize` command:

```sh
( O)> /summarize
â—‡  Are you sure you want to summarize this conversation? This will condense the message history.
â”‚  Yes 
â”‚
Summarizing conversation...
Conversation has been summarized.
Key information has been preserved while reducing context length.
```

</TabItem>
</Tabs>

## Context Limit Strategies

When auto-compaction is disabled, or if a conversation still exceeds the context limit, dynamo offers different ways to handle it:

| Feature | Description | Best For | Availability | Impact |
|---------|-------------|-----------|-----------|---------|
| **Summarization** | Condenses conversation while preserving key points | Long, complex conversations | Desktop and CLI | Maintains most context |
| **Truncation** | Removes oldest messages to make room | Simple, linear conversations | CLI only | Loses old context |
| **Clear** | Starts fresh while keeping session active | New direction in conversation | CLI only | Loses all context |
| **Prompt** | Asks user to choose from the above options | Control over each decision in interactive sessions | CLI only | Depends on choice made |

<Tabs groupId="interface">
  <TabItem value="ui" label="dynamo Desktop" default>

dynamo Desktop exclusively uses summarization by compacting the conversation to manage context, preserving key information while reducing size.

  </TabItem>
  <TabItem value="cli" label="dynamo CLI">

The CLI supports all context limit strategies: `summarize`, `truncate`, `clear`, and `prompt`. 

The default behavior depends on the mode you're running in:
- **Interactive mode**: Prompts user to choose (equivalent to `prompt`)
- **Headless mode** (`dynamo run`): Automatically summarizes (equivalent to `summarize`)

You can configure how dynamo handles context limits by setting the `dynamo_CONTEXT_STRATEGY` environment variable:

```bash
# Set automatic strategy (choose one)
export dynamo_CONTEXT_STRATEGY=summarize  # Automatically summarize (recommended)
export dynamo_CONTEXT_STRATEGY=truncate   # Automatically remove oldest messages
export dynamo_CONTEXT_STRATEGY=clear      # Automatically clear session

# Set to prompt the user
export dynamo_CONTEXT_STRATEGY=prompt
```

When you hit the context limit, the behavior depends on your configuration:

**With default settings (no `dynamo_CONTEXT_STRATEGY` set)**, you'll see this prompt to choose a management option:

```sh
â—‡  The model's context length is maxed out. You will need to reduce the # msgs. Do you want to?
â”‚  â—‹ Clear Session   
â”‚  â—‹ Truncate Message
// highlight-start
â”‚  â— Summarize Session
// highlight-end

final_summary: [A summary of your conversation will appear here]

Context maxed out
--------------------------------------------------
dynamo summarized messages for you.
```

**With `dynamo_CONTEXT_STRATEGY` configured**, dynamo will automatically apply your chosen strategy:

```sh
# Example with dynamo_CONTEXT_STRATEGY=summarize
Context maxed out - automatically summarized messages.
--------------------------------------------------
dynamo automatically summarized messages for you.

# Example with dynamo_CONTEXT_STRATEGY=truncate
Context maxed out - automatically truncated messages.
--------------------------------------------------
dynamo tried its best to truncate messages for you.

# Example with dynamo_CONTEXT_STRATEGY=clear
Context maxed out - automatically cleared session.
--------------------------------------------------
```
  </TabItem>
</Tabs>

## Maximum Turns
The `Max Turns` limit is the maximum number of consecutive turns that dynamo can take without user input (default: 1000). When the limit is reached, dynamo stops and prompts: "I've reached the maximum number of actions I can do without user input. Would you like me to continue?" If the user answers in the affirmative, dynamo continues until the limit is reached and then prompts again.

This feature gives you control over agent autonomy and prevents infinite loops and runaway behavior, which could have significant cost consequences or damaging impact in production environments. Use it for:

- Preventing infinite loops and excessive API calls or resource consumption in automated tasks
- Enabling human supervision or interaction during autonomous operations
- Controlling loops while testing and debugging agent behavior

This setting is stored as the `dynamo_MAX_TURNS` environment variable in your [config.yaml file](/docs/guides/config-files). You can configure it using the Desktop app or CLI.

<Tabs groupId="interface">
    <TabItem value="ui" label="dynamo Desktop" default>

      1. Click the <PanelLeft className="inline" size={16} /> button in the top-left to open the sidebar
      2. Click the `Settings` button on the sidebar
      3. Click the `Chat` tab 
      4. Scroll to `Conversation Limits` and enter a value for `Max Turns`
        
    </TabItem>
    <TabItem value="cli" label="dynamo CLI">

      1. Run the `configuration` command:
      ```sh
      dynamo configure
      ```

      2. Select `dynamo settings`:
      ```sh
      â”Œ   dynamo-configure
      â”‚
      â—†  What would you like to configure?
      â”‚  â—‹ Configure Providers
      â”‚  â—‹ Add Extension
      â”‚  â—‹ Toggle Extensions
      â”‚  â—‹ Remove Extension
      // highlight-start
      â”‚  â— dynamo settings (Set the dynamo mode, Tool Output, Tool Permissions, Experiment, dynamo vector github repo and more)
      // highlight-end
      â”” 
      ```

      3. Select `Max Turns`:
      ```sh
      â”Œ   dynamo-configure
      â”‚
      â—‡  What would you like to configure?
      â”‚  dynamo settings
      â”‚
      â—†  What setting would you like to configure?
      â”‚  â—‹ dynamo mode 
      â”‚  â—‹ Router Tool Selection Strategy 
      â”‚  â—‹ Tool Permission 
      â”‚  â—‹ Tool Output 
      // highlight-start
      â”‚  â— Max Turns (Set maximum number of turns without user input)
      // highlight-end
      â”‚  â—‹ Toggle Experiment 
      â”‚  â—‹ dynamo vector github repo 
      â”‚  â—‹ Scheduler Type 
      â”” 
      ```

      4. Enter the maximum number of turns:
      ```sh
      â”Œ   dynamo-configure 
      â”‚
      â—‡  What would you like to configure?
      â”‚  dynamo settings 
      â”‚
      â—‡  What setting would you like to configure?
      â”‚  Max Turns 
      â”‚
        // highlight-start
      â—†  Set maximum number of agent turns without user input:
      â”‚  10
        // highlight-end
      â”‚
      â””  Set maximum turns to 10 - dynamo will ask for input after 10 consecutive actions
      ```

      :::tip
      In addition to the persistent `Max Turns` setting, you can provide a runtime override for a specific session or task via the `dynamo session --max-turns` and `dynamo run --max-turns` [CLI commands](/docs/guides/dynamo-cli-commands).
      :::

    </TabItem>
    
</Tabs>

**Choosing the Right Value**

The appropriate max turns value depends on your use case and comfort level with automation:

- **5-10 turns**: Good for exploratory tasks, debugging, or when you want frequent check-ins. For example, "analyze this codebase and suggest improvements" where you want to review each step
- **25-50 turns**: Effective for well-defined tasks with moderate complexity, such as "refactor this module to use the new API" or "set up a basic CI/CD pipeline"
- **100+ turns**: More suitable for complex, multi-step automation where you trust dynamo to work independently, like "migrate this entire project from React 16 to React 18" or "implement comprehensive test coverage for this service"

Remember that even simple-seeming tasks often require multiple turns. For example, asking dynamo to "fix the failing tests" might involve analyzing test output (1 turn), identifying the root cause (1 turn), making code changes (1 turn), and verifying the fix (1 turn).

## Token Usage
After sending your first message, dynamo Desktop and dynamo CLI display token usage.

<Tabs groupId="interface">
    <TabItem value="ui" label="dynamo Desktop" default>
    The Desktop displays a colored circle next to the model name at the bottom of the session window. The color provides a visual indicator of your token usage for the session. 
      - **Green**: Normal usage - Plenty of context space available
      - **Orange**: Warning state - Approaching limit (80% of capacity)
      - **Red**: Error state - Context limit reached
    
    Hover over this circle to display:
      - The number of tokens used
      - The percentage of available tokens used
      - The total available tokens
      - A progress bar showing your current token usage
        
    </TabItem>
    <TabItem value="cli" label="dynamo CLI">
    The CLI displays a context label above each command prompt, showing:
      - A visual indicator using dots (â—â—‹) and colors to represent your token usage:
        - **Green**: Below 50% usage
        - **Yellow**: Between 50-85% usage
        - **Red**: Above 85% usage
      - Usage percentage
      - Current token count and context limit

    </TabItem>
</Tabs>

## Model Context Limit Overrides

Context limits are automatically detected based on your model name, but dynamo provides settings to override the default limits:

| Model | Description | Best For | Setting |
|-------|-------------|----------|---------|
| **Main** | Set context limit for the main model (also serves as fallback for other models) | LiteLLM proxies, custom models with non-standard names | `dynamo_CONTEXT_LIMIT` |
| **Planner** | Set context for [planner models](/docs/guides/creating-plans) | Large planning tasks requiring extensive context | `dynamo_PLANNER_CONTEXT_LIMIT` |

:::info
This setting only affects the displayed token usage and progress indicators. Actual context management is handled by your LLM, so you may experience more or less usage than the limit you set, regardless of what the display shows.
:::

This feature is particularly useful with:

- **LiteLLM Proxy Models**: When using LiteLLM with custom model names that don't match dynamo's patterns
- **Enterprise Deployments**: Custom model deployments with non-standard naming  
- **Fine-tuned Models**: Custom models with different context limits than their base versions
- **Development/Testing**: Temporarily adjusting context limits for testing purposes

dynamo resolves context limits with the following precedence (highest to lowest):

1. Explicit context_limit in model configuration (if set programmatically)
2. Specific environment variable (e.g., `dynamo_PLANNER_CONTEXT_LIMIT`)
3. Global environment variable (`dynamo_CONTEXT_LIMIT`)
4. Model-specific default based on name pattern matching
5. Global default (128,000 tokens)

**Configuration**

<Tabs groupId="interface">
  <TabItem value="ui" label="dynamo Desktop" default>

     Model context limit overrides are not yet available in the dynamo Desktop app.

  </TabItem>
  <TabItem value="cli" label="dynamo CLI">

    Context limit overrides only work as [environment variables](/docs/guides/environment-variables#model-context-limit-overrides), not in the config file.

    ```bash
    export dynamo_CONTEXT_LIMIT=1000
    dynamo session
    ```

  </TabItem>
    
</Tabs>

**Scenarios**

1. LiteLLM proxy with custom model name

```bash
# LiteLLM proxy with custom model name
export dynamo_PROVIDER="openai"
export dynamo_MODEL="my-custom-gpt4-proxy"
export dynamo_CONTEXT_LIMIT=200000  # Override the 32k default
```

2. Planner setup with a different context limit

```bash
# Set a larger context window for planning
export dynamo_PLANNER_MODEL="claude-opus-custom"
export dynamo_PLANNER_CONTEXT_LIMIT=500000
```

3. Planner with large context

```bash
# Large context for complex planning
export dynamo_PLANNER_MODEL="gpt-4-custom"
export dynamo_PLANNER_CONTEXT_LIMIT=1000000
```

## Credit Balance Monitoring

dynamo monitors your API provider balance and warns you when credits are running low or exhausted. When this happens, you'll see an **Insufficient Credits** notification.

For providers that support it (such as [Tetrate Agent Router Service](https://router.tetrate.ai)), the notification includes an **Add credits** button that takes you directly to your provider's billing page.

**What to do:**
1. Click the **Add credits** button (if available) to top up your account
2. Or visit your provider's dashboard manually to add credits
3. Once credits are added, resend your message to continue the conversation

:::tip
dynamo detects low balance conditions automatically, so you won't lose your conversation contextâ€”just add credits and pick up where you left off.
:::

**Supported providers:** Tetrate Agent Router Service, OpenRouter, and other providers that report balance information via HTTP 402 responses.

## Cost Tracking
Display real-time estimated costs of your session.

<Tabs groupId="interface">
    <TabItem value="ui" label="dynamo Desktop" default>
To manage live cost tracking:
  1. Click the <PanelLeft className="inline" size={16} /> button in the top-left to open the sidebar
  2. Click the `Settings` button on the sidebar
  3. Click the `App` tab 
  4. Toggle `Cost Tracking` on/off

The session cost is shown at the bottom of the dynamo window and updates dynamically as tokens are consumed. Hover over the cost to see a detailed breakdown of token usage. If multiple models are used in the session, this includes a cost breakdown by model. Ollama and local deployments always show a cost of $0.00.

Pricing data is regularly fetched from the OpenRouter API and cached locally. The `Advanced settings` tab shows when the data was last updated and allows you to refresh. 

These costs are estimates only, and not connected to your actual provider bill. The cost shown is an approximation based on token counts and public pricing data.
</TabItem>
    <TabItem value="cli" label="dynamo CLI">
    Show estimated cost in the dynamo CLI by setting the `dynamo_CLI_SHOW_COST` [environment variable](/docs/guides/environment-variables.md#session-management) or including it in the [configuration file](/docs/guides/config-files.md).

  ```
  # Set environment variable
  export dynamo_CLI_SHOW_COST=true

  # config.yaml
  dynamo_CLI_SHOW_COST: true
  ```
  </TabItem>
</Tabs>

