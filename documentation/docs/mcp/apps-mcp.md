---
title: Apps Extension
description: Create, manage, and launch custom HTML apps in standalone windows
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import { PlatformExtensionNote } from '@site/src/components/PlatformExtensionNote';
import dynamoBuiltinInstaller from '@site/src/components/dynamoBuiltinInstaller';

The Apps extension lets you create, manage, and launch simple custom apps through chat. This feature is ideal for:
- Quick utilities and tools like calculators and converters
- Data visualizations like graphs and dashboards
- Simple games and interactive widgets

Custom apps are single-file HTML applications with JavaScript, CSS, and HTML (no external dependencies or npm packages). They're exposed as [MCP App resources](/docs/guides/interactive-chat/mcp-ui) that run in standalone, sandboxed windows that you can launch from the `Apps` page or by asking dynamo in chat.

You can create, modify, and delete apps through chat without needing to edit files directly. Behind the scenes, the Apps extension stores each app as an HTML file in:

- **macOS/Linux:** `~/.local/share/dynamo/apps/`
- **Windows:** `%APPDATA%\Block\dynamo\data\apps\`

## Configuration

<PlatformExtensionNote/>

<Tabs groupId="interface">
  <TabItem value="ui" label="dynamo Desktop" default>
  <dynamoBuiltinInstaller
    extensionName="Apps"
    description="Create and manage custom dynamo apps through chat. Apps are HTML/CSS/JavaScript and run in sandboxed windows."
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
  â”‚  â— apps
  // highlight-end  
  â””  Extension settings updated successfully
  ```
  </TabItem>
</Tabs>

## Example Usage

Let's ask dynamo to create a utility app.

:::info LLM
Anthropic's Claude Sonnet 4.5 was used for this example.
:::

### dynamo Prompt

> _Create a JSON formatter app_

### dynamo Output

:::note Desktop
I'll create a JSON formatter app for you. This will be a useful tool for formatting, validating, and beautifying JSON data.

Perfect! I've created a JSON formatter app called "json-beautifier" that should have opened in a new window. 

The app includes:

âœ… **Input & Output Areas**: Split view with input on the left and formatted output on the right  
âœ… **Format Button**: Prettifies JSON with proper indentation  
âœ… **Minify Button**: Compresses JSON to a single line  
âœ… **Validate Button**: Checks JSON validity and shows errors  
âœ… **Copy Button**: Copies the formatted JSON to clipboard  
âœ… **Clear Button**: Resets everything  
âœ… **Syntax Highlighting**: Color-coded keys, strings, numbers, and booleans  
âœ… **Indentation Options**: Choose between 2 or 4 spaces  
âœ… **Error Display**: Clear error messages in red  
âœ… **Character/Line Count**: Shows statistics about your JSON  
âœ… **Dark Theme**: Modern, easy-on-the-eyes design

You can paste JSON into the left panel and use the buttons to format, minify, validate, or copy it. The app should be ready to use right away!
:::

### Results

Here's what the JSON formatter looks like:

[![JSON Formatter App](/img/apps-extension-results.png)](/img/apps-extension-results.png)

The first iteration of my app looks and works great, but you can just ask dynamo to add features, change the styling, and more!

