---
title: Todo Extension
description: Breaks complex work into trackable steps to help dynamo stay organized
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import { PlatformExtensionNote } from '@site/src/components/PlatformExtensionNote';
import dynamoBuiltinInstaller from '@site/src/components/dynamoBuiltinInstaller';

The Todo extension helps dynamo stay organized by breaking complex work into a series of steps and keeping you updated as it completes each step.

dynamo automatically knows to use the Todo extension for tasks involving multiple files/components or uncertain scope. At the start of the task, dynamo will create an internal checklist, read and update progress as it works, and verify that all tasks are completed.

:::tip
You can ask dynamo to "show me the current todo list" at any time to see what's being tracked.
:::

This tutorial will cover enabling and using the Todo extension.

## Configuration

<PlatformExtensionNote/>

<Tabs groupId="interface">
  <TabItem value="ui" label="dynamo Desktop" default>
  <dynamoBuiltinInstaller
    extensionName="Todo"
    description="Manage complex tasks with structured checklists and progress tracking"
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
  â”‚  â— todo
  // highlight-end  
  â””  Extension settings updated successfully
  ```
  </TabItem>
</Tabs>

## Example Usage

In this example, I'm going to have dynamo help me fix formatting inconsistencies in documentation files. This demonstrates how the Todo extension helps dynamo stay organized when working through systematic improvements.

### dynamo Prompt

```
I need to update our documentation to fix formatting inconsistencies between two tutorial files. There are several sections that don't match the expected pattern. Can you help me systematically work through these issues and track our progress?
```

### dynamo Output

```md
I'll help you fix the documentation inconsistencies systematically. Let me break this down into organized tasks and track our progress.

## Fix Documentation Tutorial Inconsistencies

### Missing Components (vs Reference Pattern)
- [x] Add video embed at the top
- [x] Add LLM info box in Example Usage section  
- [x] Remove extra sections not in reference pattern

### Configuration Section Issues
- [x] Change terminology to match reference format
- [x] Fix CLI configuration section format
  - [x] Show exact command flow
  - [x] Include proper menu output with syntax highlighting
  - [x] Remove vague instructions

### Introduction/Description Issues
- [x] Simplify intro paragraph to match reference style
- [x] Fix tutorial description line to match pattern
- [x] Fix capitalization consistency throughout

### Example Structure Issues
- [x] Simplify example to match reference format
  - [x] Use clear "Prompt" and "Output" sections
  - [x] Add timing information
  - [x] Show actual response in proper code blocks
- [x] Use focused, achievable example
- [x] Show clear before/after states

### Formatting Consistency
- [x] Ensure code blocks use proper syntax highlighting
- [x] Match tone and structure of reference
- [x] Use consistent terminology throughout
- [x] Fix capitalization issues

## Documentation Update Complete! âœ…

All tutorial inconsistencies have been resolved:

âœ… **Structure aligned** - Matches reference pattern exactly
âœ… **Components added** - Video embed, info boxes, proper tabs  
âœ… **Terminology fixed** - Consistent language throughout
âœ… **Example updated** - Simple, focused, with clear timing
âœ… **CLI instructions** - Exact command flow with highlighting
âœ… **Formatting consistent** - Proper code blocks and syntax

The documentation now follows a consistent pattern and provides a clear, organized experience for users.
```

