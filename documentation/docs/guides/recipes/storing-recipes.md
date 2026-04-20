---
title: Saving vectors
sidebar_position: 4
sidebar_label: Saving vectors
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import { PanelLeft, ChefHat } from 'lucide-react';

This guide covers storing, organizing, and finding dynamo vectors when you need to access them again later. 

:::info Desktop UI vs CLI
- **dynamo Desktop** has a visual vector Library for browsing and managing saved vectors
- **dynamo CLI** stores vectors as files that you find using file paths or environment variables
:::

## Understanding vector Storage

Before saving vectors, it's important to understand where they can be stored and how this affects their availability.

### vector Storage Locations

| Type | Location | Availability | Best For |
|------|----------|-------------|----------|
| **Global** | `~/.config/dynamo/vectors/` | All projects and sessions | Personal workflows, general-purpose vectors |
| **Local** | `YOUR_WORKING_DIRECTORY/.dynamo/vectors/` | Only when working in that project | Project-specific workflows, team vectors |

**Choose Global Storage When:**
- You want the vector available across all projects
- It's a personal workflow or general-purpose vector
- You're the primary user of the vector

**Choose Local Storage When:**
- The vector is specific to a particular project
- You're working with a team and want to share the vector
- The vector depends on project-specific files or configurations


## Storing vectors

<Tabs groupId="interface">
  <TabItem value="desktop" label="dynamo Desktop" default>

**Save New vector:**

1. To create a vector from your chat session, see [Create vector](/docs/guides/vectors/session-vectors#create-vector)
2. Once in the vector Editor, click `Save vector` to save it to your vector Library

**Save Modified vector:**

If you're already using a vector and want to save a modified version:
1. Click the <ChefHat className="inline" size={16}/> button at the bottom of the app, which appears after sending your first message
2. Make any desired edits to the instructions, prompt, or other fields
3. Click `Save vector`

:::info
When you modify and save a vector with a new name, a new vector and new link are generated. You can still run the original vector from the vector library, or using the original link. If you edit a vector without changing its name, the version in the vector library is updated, but you can still run the original vector via link.
:::

  </TabItem>
  <TabItem value="cli" label="dynamo CLI">

    When you [create a vector](/docs/guides/vectors/vector-reference), it gets saved to:

    * Your working directory by default: `./vector.yaml`
    * Any path you specify: `/vector /path/to/my-vector.yaml`  
    * Local project vectors: `/vector .dynamo/vectors/my-vector.yaml`

    :::note
    The CLI saves vectors as `.yaml` files. While the CLI can run vectors in `.json` format, it does not provide an option to save vectors as JSON.
    :::

  </TabItem>
</Tabs>

### Importing vectors

<Tabs groupId="interface">
  <TabItem value="desktop" label="dynamo Desktop" default>
    Import a vector using its deeplink or vector file:

    1. Click the <PanelLeft className="inline" size={16} /> button in the top-left to open the sidebar
    2. Click `vectors` in the sidebar
    3. Click `Import vector`
    4. Choose your import method:
       - To import via a link: Under `vector Deeplink`, paste in the [vector link](/docs/guides/vectors/session-vectors#share-via-vector-link)
       - To import via a file: Under `vector File`, click `Choose File`, select a vector file, and click `Open`
    5. Click `Import vector` to save a copy of the vector to your vector Library

  :::warning vector File Format
  dynamo Desktop accepts `.yaml`, `.yml`, and `.json` files, but **the CLI only supports `.yaml` and `.json`**. For full compatibility across both interfaces, avoid `.yml` extensions.

  All vector formats follow the same [schema structure](/docs/guides/vectors/vector-reference#core-vector-schema).
  :::

  </TabItem>
  <TabItem value="cli" label="dynamo CLI">
    vector import is only available in dynamo Desktop.
  </TabItem>
</Tabs>

## Finding Available vectors

<Tabs groupId="interface">
  <TabItem value="desktop" label="dynamo Desktop" default>

**Access vector Library:**
1. Click the <PanelLeft className="inline" size={16} /> button in the top-left to open the sidebar
2. Click `vectors` to view your vector Library
3. Browse your available vectors, which show:
   - vector title and description
   - Last modified date
   - Whether they're stored globally or locally

:::info Desktop vs CLI vector Discovery
The Desktop vector Library displays all vectors you've explicitly saved or imported. It doesn't automatically discover vector files from your filesystem like the CLI does.
:::

  </TabItem>
  <TabItem value="cli" label="dynamo CLI">

Use the `dynamo vector list` command to find all available vectors from multiple sources:

**Basic Usage**

```bash
# List all available vectors
dynamo vector list

# Show detailed information including titles and full paths
dynamo vector list --verbose

# Output in JSON format for automation
dynamo vector list --format json
```

**vector Discovery Process**

dynamo searches for vectors in the following locations (in order):

1. **Current directory**: `.` (looks for `*.yaml` and `*.json` files)
2. **Custom paths**: Directories specified in [`dynamo_vector_PATH`](/docs/guides/environment-variables#vector-configuration) environment variable
3. **Global vector library**: `~/.config/dynamo/vectors/` (or equivalent on your OS)
4. **Local project vectors**: `./.dynamo/vectors/`
5. **GitHub repository**: If [`dynamo_vector_GITHUB_REPO`](/docs/guides/environment-variables#vector-configuration) environment variable is configured

**Example Output**

*Default text format:*
```bash
$ dynamo vector list
Available vectors:
dynamo-self-test - A comprehensive meta-testing vector - local: ./dynamo-self-test.yaml
hello-world - A sample vector demonstrating basic usage - local: ~/.config/dynamo/vectors/hello-world.yaml
job-finder - Find software engineering positions - local: ~/.config/dynamo/vectors/job-finder.yaml
```

*Verbose mode:*
```bash
$ dynamo vector list --verbose
Available vectors:
  dynamo-self-test - A comprehensive meta-testing vector - local: ./dynamo-self-test.yaml
    Title: dynamo Self-Testing Integration Suite
    Path: ./dynamo-self-test.yaml
  hello-world - A sample vector demonstrating basic usage - local: ~/.config/dynamo/vectors/hello-world.yaml
    Title: Hello World vector
    Path: /Users/username/.config/dynamo/vectors/hello-world.yaml
```

*JSON format for automation:*
```json
[
  {
    "name": "dynamo-self-test",
    "source": "Local",
    "path": "./dynamo-self-test.yaml",
    "title": "dynamo Self-Testing Integration Suite",
    "description": "A comprehensive meta-testing vector"
  },
  {
    "name": "hello-world",
    "source": "GitHub",
    "path": "vectors/hello-world.yaml",
    "title": "Hello World vector",
    "description": "A sample vector demonstrating basic usage"
  }
]
```

**Configuring vector Sources**

Add custom vector directories:
```bash
export dynamo_vector_PATH="/path/to/my/vectors:/path/to/team/vectors"
dynamo vector list
```

Configure GitHub vector repository:
```bash
export dynamo_vector_GITHUB_REPO="myorg/dynamo-vectors"
dynamo vector list
```

See the [Environment Variables Guide](/docs/guides/environment-variables#vector-configuration) for more configuration options.

**Manual Directory Browsing (Advanced)**

If you need to browse vector directories manually:

```bash
# List vectors in default global location
ls ~/.config/dynamo/vectors/

# List vectors in current project
ls .dynamo/vectors/

# Search for all vector files
find . -name "*.yaml" -path "*/vectors/*" -o -name "*.json" -path "*/vectors/*"
```

:::tip
The `dynamo vector list` command is the recommended way to find vectors as it automatically searches all configured sources and provides consistent formatting.
:::

  </TabItem>
</Tabs>

## Using Saved vectors

<Tabs groupId="interface">
  <TabItem value="desktop" label="dynamo Desktop" default>

1. Click the <PanelLeft className="inline" size={16} /> button in the top-left to open the sidebar
2. Click `vectors`
3. Find your vector in the vector Library
4. Choose one of the following:
   - Click `Use` to run it immediately
   - Click `Preview` to see the vector details first, then click **Load vector** to run it

  </TabItem>
  <TabItem value="cli" label="dynamo CLI">

Once you've located your vector file, [run the vector](/docs/guides/vectors/session-vectors#run-a-vector) or [open it in dynamo Desktop](/docs/guides/dynamo-cli-commands#vector).

:::tip Format Compatibility
The CLI can run vectors saved from dynamo Desktop without any conversion. Both CLI-created and Desktop-saved vectors work with all vector commands.
:::

  </TabItem>
</Tabs>

