---
sidebar_position: 20
title: dynamo Permission Modes
sidebar_label: dynamo Permissions
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import { PanelLeft, Tornado } from 'lucide-react';

dynamoâ€™s permissions determine how much autonomy it has when modifying files, using extensions, and performing automated actions. By selecting a permission mode, you have full control over how dynamo interacts with your development environment.

<details>
  <summary>Permission Modes Video Walkthrough</summary>
  <iframe
  class="aspect-ratio"
  src="https://www.youtube.com/embed/bMVFFnPS_Uk"
  title="dynamo Permission Modes Explained"
  frameBorder="0"
  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
  allowFullScreen
  ></iframe>
</details>

## Permission Modes

| Mode | Description | Best For |
|------|-------------|----------|
| **Completely Autonomous** | dynamo can modify files, use extensions, and delete files **without requiring approval** | Users who want **full automation** and seamless integration into their workflow |
| **Manual Approval** | dynamo **asks for confirmation** before using any tools or extensions (supports granular [tool permissions](/docs/guides/managing-tools/tool-permissions)) | Users who want to **review and approve** every change and tool usage |
| **Smart Approval** | dynamo uses a risk-based approach to **automatically approve low-risk actions** and **flag others** for approval (supports granular [tool permissions](/docs/guides/managing-tools/tool-permissions))  | Users who want a **balanced mix of autonomy and oversight** based on the actionâ€™s impact |
| **Chat Only** | dynamo **only engages in chat**, with no extension use or file modifications | Users who prefer a **conversational AI experience** for analysis, writing, and reasoning tasks without automation |

:::warning
`Autonomous Mode` is applied by default.
:::

## Configuring dynamo mode

Here's how to configure:

<Tabs groupId="interface">
  <TabItem value="ui" label="dynamo Desktop" default>

    You can change modes before or during a session and it will take effect immediately.

     <Tabs groupId="method">
      <TabItem value="session" label="In Session" default>

      Click the <Tornado className="inline" size={16} /> mode button from the bottom menu. 
      </TabItem>
      <TabItem value="settings" label="From Settings">
        1. Click the <PanelLeft className="inline" size={16} /> button on the top-left to open the sidebar.
        2. Click the `Settings` button on the sidebar.
        3. Click `Chat`.
        4. Under `Mode`, choose the mode you'd like.
      </TabItem>
    </Tabs>   
  </TabItem>
  <TabItem value="cli" label="dynamo CLI">

    <Tabs groupId="method">
      <TabItem value="session" label="In Session" default>
        To change modes mid-session, use the `/mode` command.

        * Autonomous: `/mode auto`
        * Smart Approve: `/mode smart_approve`
        * Approve: `/mode approve`
        * Chat: `/mode chat`     
      </TabItem>
      <TabItem value="settings" label="From Settings">
        1. Run the following command:

        ```sh
        dynamo configure
        ```

        2. Select `dynamo settings` from the menu and press Enter.

        ```sh
        â”Œ dynamo-configure
        â”‚
        â—† What would you like to configure?
        | â—‹ Configure Providers
        | â—‹ Add Extension
        | â—‹ Toggle Extensions
        | â—‹ Remove Extension
        // highlight-start
        | â— dynamo settings (Set the dynamo mode, Tool Output, Tool Permissions, Experiment, dynamo vector github repo and more)
        // highlight-end
        â””
        ```

        3. Choose `dynamo mode` from the menu and press Enter.

        ```sh
        â”Œ   dynamo-configure
        â”‚
        â—‡  What would you like to configure?
        â”‚  dynamo settings 
        â”‚
        â—†  What setting would you like to configure?
        // highlight-start
        â”‚  â— dynamo mode (Configure dynamo mode)
        // highlight-end
        â”‚  â—‹ Router Tool Selection Strategy 
        â”‚  â—‹ Tool Permission 
        â”‚  â—‹ Tool Output 
        â”‚  â—‹ Max Turns 
        â”‚  â—‹ Toggle Experiment 
        â”‚  â—‹ dynamo vector github repo 
        â”‚  â—‹ Scheduler Type 
        â””
        ```

        4.  Choose the dynamo mode you would like to configure.

        ```sh
        â”Œ   dynamo-configure
        â”‚
        â—‡  What would you like to configure?
        â”‚  dynamo settings
        â”‚
        â—‡  What setting would you like to configure?
        â”‚  dynamo mode
        â”‚
        â—†  Which dynamo mode would you like to configure?
        // highlight-start
        â”‚  â— Auto Mode (Full file modification, extension usage, edit, create and delete files freely)
        // highlight-end
        |  â—‹ Approve Mode
        |  â—‹ Smart Approve Mode    
        |  â—‹ Chat Mode
        |
        â””  Set to Auto Mode - full file modification enabled
        ```     
      </TabItem>
    </Tabs>
  </TabItem>
</Tabs>

  :::info
  In manual and smart approval modes, you will see "Allow" and "Deny" buttons in your session windows during tool calls. 
  dynamo will only ask for permission for tools that it deems are 'write' tools, e.g. any 'text editor write', 'text editor edit', 'bash - rm, cp, mv' commands. 
  
  Read/write approval makes best effort attempt at classifying read or write tools. This is interpreted by your LLM provider. 
  :::

## CLI Provider Permission Integration

When using [CLI providers](/docs/guides/cli-providers) like Claude Code, dynamo integrates with the provider's native permission system. In approve mode, permission requests from Claude Code are routed through dynamo's confirmation interface, giving you a unified experience.

For example, with Claude Code in approve mode:
- Claude Code detects sensitive operations (file writes, shell commands, tool calls)
- The permission prompt appears in dynamo's interface (CLI or Desktop)
- Your allow/deny decision is sent back to Claude Code
- Claude Code proceeds or adapts based on your response

This integration uses the same mechanism as the official Claude Agent SDKs, ensuring compatibility and consistent behavior.

See [CLI Providers - Claude Code Configuration](/docs/guides/cli-providers#claude-code-configuration) for setup details.

