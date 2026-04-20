---
sidebar_position: 15
title: Managing Projects
sidebar_label: Managing Projects
---

dynamo Projects automatically track your working directories and associated sessions, making it easy to resume work across multiple codebases with full context preservation.

A **project** in dynamo is a record of a working directory where you've used dynamo. Every time you run dynamo, it automatically tracks the current directory as a project, storing:

- **Path**: The absolute path to the project directory
- **Last accessed**: When you last worked on this project  
- **Last instruction**: The most recent command you gave to dynamo
- **Session ID**: The associated session for context continuity

Projects are stored in `~/.local/share/dynamo/projects.json`.

:::info CLI Only Feature
Projects are currently available only through the dynamo CLI. Desktop support is planned for future releases.
:::

## Basic Usage

**Resume your most recent project:**

```bash
dynamo project  
```

**Browse all your projects:**

```bash
dynamo projects  
```
:::tip
When resuming a project, you can continue the previous session or start fresh in that directory.
:::

For complete command syntax and options, see the [CLI Commands Guide](/docs/guides/dynamo-cli-commands#project).

## Workflow Example

Let's follow Sarah, a developer working on multiple projects throughout her day:

### Morning: API Development
```bash
cd ~/projects/ecommerce-api
dynamo session --name "api-auth-work"
```
*Sarah asks dynamo to help implement JWT token refresh logic*

### Mid-Morning: Mobile App Bug Fix  
```bash
cd ~/projects/mobile-app
dynamo session
```
*Sarah gets help debugging an iOS crash in the login screen*

### Afternoon: Admin Dashboard
```bash
cd ~/projects/admin-dashboard  
dynamo session --name "dashboard-ui"
```
*Sarah works on creating user management interface components*

### Next Day: Quick Resume
```bash
# From any directory, quickly resume the most recent project
dynamo project
```

dynamo shows:
```
â”Œ dynamo Project Manager
â”‚
â—† Choose an option:
â”‚  â—‹ Resume project with session: .../admin-dashboard
â”‚    Continue with the previous session
â”‚  â—‹ Resume project with fresh session: .../admin-dashboard  
â”‚    Change to the project directory but start a new session
â”‚  â—‹ Start new project in current directory: /Users/sarah
â”‚    Stay in the current directory and start a new session
â””
```

### Later: Browse All Projects
```bash
dynamo projects
```

dynamo displays:
```
â”Œ dynamo Project Manager
â”‚
â—† Select a project:
â”‚  â—‹ 1  .../admin-dashboard (2025-01-07 09:15:30) [create user management interface]
â”‚  â—‹ 2  .../mobile-app (2025-01-06 11:45:20) [login screen crashing on iOS]  
â”‚  â—‹ 3  .../ecommerce-api (2025-01-06 09:30:15) [JWT token refresh logic]
â”‚  â—‹ Cancel
â””
```

Sarah can see her recent projects with timestamps and context, making it easy to choose where to continue working.

## Benefits

:::tip Time Savings
Projects eliminate the typical 2-5 minutes lost when switching between codebases, especially valuable for developers working on multiple projects daily.
:::

- **Eliminate context switching friction** - Jump between projects instantly without manual navigation
- **Preserve work context** - Resume exactly where you left off with full conversation history
- **Seamless session integration** - Maintain continuity across different codebases


