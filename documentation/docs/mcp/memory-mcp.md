---
title: Memory Extension
description: Use Memory MCP Server as a dynamo Extension
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import YouTubeShortEmbed from '@site/src/components/YouTubeShortEmbed';
import dynamoBuiltinInstaller from '@site/src/components/dynamoBuiltinInstaller';

<YouTubeShortEmbed videoUrl="https://youtube.com/embed/BZ0yrSLXQwk" />

The Memory extension turns dynamo into a knowledgeable assistant by allowing you to teach it personalized key information (e.g. commands, code snippets, preferences and configurations) that it can recall and apply later. Whether itâ€™s project-specific (local) or universal (global) knowledge, dynamo learns and remembers what matters most to you.

This tutorial covers enabling and using the Memory MCP Server, which is a built-in dynamo extension.  

## Configuration

<Tabs groupId="interface">
  <TabItem value="ui" label="dynamo Desktop" default>
  <dynamoBuiltinInstaller
    extensionName="Memory"
    description="Store and recall personalized information for consistent assistance"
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
  â”‚  â— memory
  // highlight-end
  |
  â””  Extension settings updated successfully
  ```
  </TabItem>
</Tabs>

## Storage Locations

Memories are stored as files on disk in one of two locations:

| Scope | Path | When to use |
|-------|------|-------------|
| Local (project) | `.dynamo/memory/` in your working directory | Project-specific preferences and configs |
| Global (user) | `~/.config/dynamo/memory/` | Preferences that apply across all projects |

dynamo loads all saved memories at the start of a session and includes them in every prompt sent to the LLM.

## Tool Reference

| Tool | What it does |
|------|-------------|
| `remember_memory(category, data, tags, is_global)` | Store information with a category, optional tags, and scope (local/global) |
| `retrieve_memories(category, is_global)` | Retrieve memories by category. Use `"*"` to retrieve all. |
| `remove_memory_category(category, is_global)` | Remove all memories in a category. Use `"*"` to clear all. |
| `remove_specific_memory(category, memory_content, is_global)` | Remove a single memory by matching its content within a category |

## Why Use Memory?  
With the Memory extension, youâ€™re not just storing static notes, youâ€™re teaching dynamo how to assist you better. Imagine telling dynamo:  

> _learn everything about MCP servers and save it to memory._

Later, you can ask:
> _utilizing our MCP server knowledge help me build an MCP server._ 

dynamo will recall everything youâ€™ve saved as long as you instruct it to remember. This makes it easier to have consistent results when working with dynamo.

For large or detailed instructions, store them in files and instruct dynamo to reference those files:

> _Remember that if I ask for help writing JavaScript, I want you to refer to "/path/to/javascript_notes.txt" and follow the instructions in that file._


## Trigger Words and When to Use Them
dynamo also recognizes certain trigger words that signal when to store, retrieve, or remove memory.

| **Trigger Words**   | **When to Use** |
|---------------------|----------------|
| remember            | Store useful info for later use |
| forget           | Remove a stored memory |
| memory           | General memory-related actions |
| save             | Save a command, config, or preference |
| remove memory    | Delete specific stored data |
| clear memory     | Wipe all stored memories |
| search memory    | Find previously stored data |
| find memory      | Locate specific saved information |

## Example Usage

In this example, Iâ€™ll show you how to make dynamo a knowledgeable development assistant by teaching it about your projectâ€™s API standards. With the Memory extension, dynamo can store structured information and recall it when needed, helping you stay consistent in your work.

This means you no longer have to repeat yourself. dynamo will remember your projectâ€™s requirements and automatically apply them to new tasks.

:::tip  
If you frequently work with API standards or other structured knowledge, dynamo may automatically suggest saving them to memory for you when it detects a pattern in your workflow.  
:::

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

### Step 1: Teach dynamo Your API Standards
    #### dynamo Prompt #1
    ```
    dynamo, learn our API development standards:

    - All endpoints must use TypeScript interfaces
    - Error responses follow RFC 7807 Problem Details spec
    - Rate limiting headers are required
    - Authentication uses JWT in Authorization header
    - All endpoints need OpenAPI documentation

    Remember this so you can help me follow these practices.
    ```

    #### dynamo Output

    ```
    I've learned your API standards. I'll help enforce these requirements when working on API endpoints.

    Storing in:
        - Category: development_standards
        - Tags: #api #typescript #security #documentation
        - Scope: global (these are general standards)

    I can now help with:
        - API endpoint implementation
        - Error handling patterns
        - Authentication flows
        - Documentation requirements
    ```
### Step 2: Use Stored Knowledge to Create a New API Endpoint
    #### dynamo Prompt # 2

    ```
    Help me create a new endpoint for user preferences
    ```
    #### dynamo Output
    ```
    I see you need a new endpoint. Based on our API development standards that I have stored in memory, I'll ensure it meets all our requirements.

    [.. Checking stored API standards ...]

    I've included all our required elements:
    
    âœ… TypeScript interfaces
    âœ… RFC 7807 error response format
    âœ… Rate limiting
    âœ… JWT auth header
    âœ… OpenAPI documentation

    Here's your compliant endpoint:

    interface UserPreferences {
        userId: string;
        theme: 'light' | 'dark';
        notifications: boolean;
        timezone: string;
    }

    interface ErrorResponse { 
        type: string;
        title: string;
        status: number;
        detail: string;
        instance: string;
    }

    @Route('/api/users/:userId/preferences')
    class UserPreferencesController {
        @Get()
        @RateLimit(100)  // Adding required rate limiting
        @OpenAPI({ ... }) // Including mandatory OpenAPI docs
        async getUserPreferences(
            @Header('Authorization') token: string,  // JWT auth as per our standard
            @Param('userId') userId: string
        ): Promise<UserPreferences | ErrorResponse> {
            // Implementation following our error handling pattern
        }
    }

    Would you like me to implement the full endpoint logic?
    ```


