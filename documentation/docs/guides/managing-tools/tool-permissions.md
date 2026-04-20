---
title: Managing Tool Permissions
sidebar_position: 1
sidebar_label: Tool Permissions
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import { PanelLeft, Tornado, Settings } from 'lucide-react';

Tool permissions provide fine-grained control over how dynamo uses different tools within extensions. This guide will help you understand and configure these permissions effectively.

## Understanding Tools and Extensions

Before diving into permissions, let's clarify the key components:

- **Extensions** are packages that add functionality to dynamo (like Developer, Google Drive, etc.)
- **Tools** are specific functions within each extension that dynamo can use

For example, the Developer extension includes multiple tools like:

- Text editor tool for file editing
- Shell tool for running commands
- Screen capture tool for taking screenshots
:::warning Performance Optimization
dynamo performs best with fewer than 25 total tools enabled across all extensions. Consider enabling only the extensions you need for your current task.
:::

## Permission Levels

Tool permissions work alongside [dynamo permission modes](/docs/guides/dynamo-permissions). The mode sets the default behavior, while tool permissions let you override the behavior of specific tools.

Each tool can be set to one of three permission levels:

| Permission Level | Description | Best For | Examples |
|-----------------|-------------|-----------|----------|
| **Always Allow** | Tool runs without requiring approval | Safe, read-only operations | â€¢ File reading<br></br>â€¢ Directory listing<br></br>â€¢ Information retrieval |
| **Ask Before** | Requires confirmation | State-changing operations | â€¢ File writing/editing<br></br>â€¢ System commands<br></br>â€¢ Resource creation |
| **Never Allow** | Tool cannot be used | Sensitive operations | â€¢ Credential access<br></br>â€¢ System-critical files<br></br>â€¢ Resource deletion |

## Configuring Tool Permissions

<Tabs groupId="interface">
  <TabItem value="ui" label="dynamo Desktop" default>
    You can configure fine-grained tool permissions for enabled extensions when using `Manual` or `Smart` approval mode. These rules can be accessed from the mode toggle or `Settings` page.

    <Tabs>
      <TabItem value="toggle" label="Mode Toggle" default>
        1. Click the <Tornado className="inline" size={16} /> button at the bottom of the app
        2. Click the <Settings className="inline" size={16} /> button next to your selected `Manual` or `Smart` mode
        3. Click the extension whose tools you want to configure
        4. Use the dropdown next to each tool to set its permission level
        5. Click `Save Changes`
      </TabItem>
      <TabItem value="settings" label="Settings Page" default>
        1. Click the <PanelLeft className="inline" size={16} /> button in the top-left to open the sidebar
        2. Click the `Settings` button on the sidebar
        3. Click `Chat`
        4. Under `Mode`, click the <Settings className="inline" size={16} /> button next to your selected `Manual` or `Smart` mode
        5. Click the extension whose tools you want to configure
        6. Use the dropdown next to each tool to set its permission level
        7. Click `Save Changes`
      </TabItem>
    </Tabs>
  
  </TabItem>
  <TabItem value="cli" label="dynamo CLI">

    1. Run the configure command:
    ```sh
    dynamo configure
    ```

    2. Select `dynamo settings` from the menu
    ```sh
    â”Œ dynamo-configure
    â”‚
    â—† What would you like to configure?
    | â—‹ Configure Providers
    | â—‹ Add Extension
    | â—‹ Toggle Extensions
    | â—‹ Remove Extension
    // highlight-start
    | â— dynamo settings
    // highlight-end
    â””
    ```

    3. Choose `Tool Permission`
    ```sh
    â”Œ   dynamo-configure
    â”‚
    â—‡  What would you like to configure?
    â”‚  dynamo settings
    â”‚
    â—†  What setting would you like to configure?
    â”‚  â—‹ dynamo mode
    // highlight-start
    â”‚  â— Tool Permission
    // highlight-end
    |  â—‹ Tool Output
    â””
    ```

    4. Select an extension and configure permissions for its tools:
    ```sh
    â”Œ   dynamo-configure
    â”‚
    â—‡  What setting would you like to configure?
    â”‚  Tool Permission 
    â”‚
    â—‡  Choose an extension to configure tools
    â”‚  developer 
    â”‚
    â—‡  Choose a tool to update permission
    â”‚  developer__image_processor 
    â”‚
    â—†  Set permission level for tool developer__image_processor, current permission level: Not Set
    â”‚  â—‹ Always Allow 
     // highlight-start
    â”‚  â— Ask Before (Prompt before executing this tool)
    // highlight-end
    â”‚  â—‹ Never Allow 
    â””
    ```
  </TabItem>
</Tabs>

## Benefits of Permission Management

:::tip
Review and update your tool permissions as your tasks change. You can modify permissions at any time during a session.
:::

There are several reasons to configure tool permissions:

1. **Performance Optimization**
   - Keep total enabled tools under 25 for best performance
   - Disable tools you don't need for your current task
   - Reduce context window usage and improve response quality
   - Prevent tool decision paralysis

2. **Security Control**
   - Restrict access to sensitive operations
   - Prevent accidental file modifications
   - Control system resource usage

3. **Task Focus**
   - Enable only tools needed for current task
   - Help dynamo make better tool choices
   - Reduce noise in responses

## Example Permission Configuration

### Task-Based Configuration

Configure permissions based on your current task:

```
Development Task:
âœ“ File reading â†’ Always Allow
âœ“ Code editing â†’ Ask Before
âœ“ Test running â†’ Always Allow
âœ— System commands â†’ Ask Before

Documentation Task:
âœ“ File reading â†’ Always Allow
âœ“ Markdown editing â†’ Always Allow
âœ— Code editing â†’ Never Allow
âœ— System commands â†’ Never Allow
```
