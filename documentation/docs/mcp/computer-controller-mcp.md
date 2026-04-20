---
title: Computer Controller Extension
description: Use Computer Controller MCP Server as a dynamo Extension
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import YouTubeShortEmbed from '@site/src/components/YouTubeShortEmbed';
import dynamoBuiltinInstaller from '@site/src/components/dynamoBuiltinInstaller';

<YouTubeShortEmbed videoUrl="https://www.youtube.com/embed/EuMzToNOQtw" />

The Computer Controller extension helps automate everyday computer tasks and web interactions such as searching the web, controlling system settings, processing data files, and controlling applications without needing to know how to code.

This tutorial covers enabling and using the Computer Controller MCP Server, which is a built-in dynamo extension.

:::tip
Let dynamo complete its tasks without interruption - avoid using your mouse or keyboard until it's done.
:::

## Configuration

<Tabs groupId="interface">
  <TabItem value="ui" label="dynamo Desktop" default>
  <dynamoBuiltinInstaller
    extensionName="Computer Controller"
    description="Automate everyday computer tasks and web interactions"
  />
  </TabItem>
  <TabItem value="cli" label="dynamo CLI">

  1. Run the `configure` command:
  ```sh
  dynamo configure
  ```

  2. Choose to `Toggle Extensions`
  ```sh
  â”Œ   dynamo-configure 
  â”‚
  â—‡  What would you like to configure?
  â”‚  Toggle Extensions 
  â”‚
  â—†  Enable extensions: (use "space" to toggle and "enter" to submit)
  // highlight-start    
  â”‚  â— computercontroller
  // highlight-end
  |
  â””  Extension settings updated successfully
  ```
  </TabItem>
</Tabs>

## Example Usage

In this example, I'll show you how dynamo can multitask, handling everything from system controls and music playback to web research and data organization.

<Tabs groupId="interface">
  <TabItem value="ui" label="dynamo Desktop" default>
   1. Open a new session in dynamo Desktop
  </TabItem>
  <TabItem value="cli" label="dynamo CLI">

  1. Open a terminal and start a new dynamo session:

  ```sh
  dynamo session
  ```

  </TabItem>
</Tabs>

### dynamo Prompt
```
dynamo, I need to decompress while researching AI models for tomorrow's meeting. Can you create a relaxing environment and help me research?

1. Play classical music in Safari
2. Dim screen brightness (2 levels)
3. Research current flagship AI models (Anthropic, OpenAI, Google):
    * Verify availability
    * Collect: release date, features, pricing, context window
    * Use official sources only
4. Create "ai-models-comparison.csv" on desktop with collected data
5. Launch Numbers and open the CSV file
6. Reset brightness and close Safari
```

### dynamo Output
```md
I'll help you create a relaxing research environment and gather information about AI models. I'll break this down into steps:

1. First, let's set up the relaxing environment with classical music and dimmed screen:

â”€â”€â”€ computer_control | computercontroller â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
script: ...



2. Now, let's research the AI models. I'll use web search and scraping to gather
 information from official sources:

â”€â”€â”€ web_search | computercontroller â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
query: Claude




â”€â”€â”€ web_search | computercontroller â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
query: GPT4




â”€â”€â”€ web_search | computercontroller â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
query: Gemini



3. Let's create the CSV file with the collected information:

â”€â”€â”€ automation_script | computercontroller â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
language: shell
script: ...



4. Now, let's open the CSV file in Numbers and reset the environment:

â”€â”€â”€ computer_control | computercontroller â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
script: ...

I've completed all the requested tasks:
1. âœ… Played classical music in Safari
2. âœ… Dimmed screen brightness
3. âœ… Researched current flagship AI models
4. âœ… Created the CSV file on desktop
5. âœ… Launched Numbers and opened the CSV file
6. âœ… Reset brightness and closed Safari

The CSV file has been created on your desktop with the following information for each model:
- Model name
- Company
- Release date
- Key features
- Context window size
- Pricing information

The file is now open in Numbers for your review. The environment has been reset to normal settings. Is there anything specific about any of the models you'd like me to elaborate on?
```

### Results
![Computer Controller MCP Output](../assets/guides/computer-controller-csv-result.png)
