# Terminal Integration

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Talk to dynamo directly from your shell prompt. Instead of switching to a separate REPL session, stay in your terminal and call dynamo when you need it.

## Setup

<Tabs groupId="shells">
<TabItem value="zsh" label="zsh" default>

Add to `~/.zshrc`:
```bash
eval "$(dynamo term init zsh)"
```

</TabItem>
<TabItem value="bash" label="bash">

Add to `~/.bashrc`:
```bash
eval "$(dynamo term init bash)"
```

</TabItem>
<TabItem value="fish" label="fish">

Add to `~/.config/fish/config.fish`:
```fish
dynamo term init fish | source
```

</TabItem>
<TabItem value="powershell" label="PowerShell">

Add to `$PROFILE`:
```powershell
Invoke-Expression (dynamo term init powershell)
```

</TabItem>
</Tabs>

Restart your terminal or source the config, and that's it!

## Usage

Just type `@dynamo` (or `@g` for short) followed by your question:

```bash
npm install express
    npm ERR! code EACCES
    npm ERR! permission denied

@dynamo "how do I fix this error?"
```

dynamo automatically sees the commands you've run since your last question, so you don't need to explain what you've been doing. Use quotes around your prompt if it contains special characters like `?`, `*`, or `'`:

```bash
@dynamo "what's in this directory?"
@g "analyze the error: 'permission denied'"
```

## Named Sessions
By default, each terminal gets its own dynamo session that lasts until you close it. Named sessions let you continue conversations across terminal restarts and share context between windows.

<Tabs groupId="shells">
<TabItem value="zsh" label="zsh" default>

```bash
eval "$(dynamo term init zsh --name my-project)"
```

</TabItem>
<TabItem value="bash" label="bash">

```bash
eval "$(dynamo term init bash --name my-project)"
```

</TabItem>
<TabItem value="fish" label="fish">

```fish
dynamo term init fish --name my-project | source
```

</TabItem>
<TabItem value="powershell" label="PowerShell">

```powershell
Invoke-Expression (dynamo term init powershell --name my-project)
```

</TabItem>
</Tabs>

Named sessions persist in dynamo's database, so they're available anytime, even after restarting your computer. Reopen later and run the same command to continue:

```bash
# Start debugging
eval "$(dynamo term init zsh --name auth-bug)"
@dynamo help me debug this login timeout

# Close terminal, come back later
eval "$(dynamo term init zsh --name auth-bug)"
@dynamo "what was the solution we discussed?"
# Continues the same conversation with context
```

## Show Context Status in Your Prompt

Add `dynamo term info` to your prompt to see how much context you've used and which model is active during a terminal dynamo session. 

<Tabs groupId="shells">
<TabItem value="zsh" label="zsh" default>

```bash
PROMPT='$(dynamo term info) %~ $ '
```

</TabItem>
<TabItem value="bash" label="bash">

```bash
PS1='$(dynamo term info) \w $ '
```

</TabItem>
<TabItem value="fish" label="fish">

```fish
function fish_prompt
    dynamo term info
    echo -n ' '(prompt_pwd)' $ '
end
```

</TabItem>
<TabItem value="powershell" label="PowerShell">

```powershell
function prompt {
    $dynamoInfo = & dynamo term info
    "$dynamoInfo $(Get-Location) PS> "
}
```

</TabItem>
</Tabs>

Your terminal prompt now shows the context usage and model name (shortened for readability) for the active dynamo session. For example:

```bash
â—â—â—‹â—‹â—‹ sonnet ~/projects $
```
## Shell Completion for dynamo Commands

`@dynamo` provides context-aware assistance based on your command history. To enable tab completion of dynamo CLI commands (like `dynamo session`, `dynamo run`, etc.), see the [shell completion documentation](/docs/guides/dynamo-cli-commands#completion).

## Troubleshooting

**dynamo doesn't see recent commands:**
If you run commands but dynamo says it doesn't see any recent activity, check if terminal integration is properly [set up in your shell config](#setup).
You can also check the id of the dynamo session in your current terminal:
```bash
# Check if session ID exists
echo $AGENT_SESSION_ID
# Should show something like: 20251209_151730
```
To share context across terminal windows, use a [named session](#named-sessions) instead.

**Session getting too full** (prompt shows `â—â—â—â—â—`):
If dynamo's responses are getting slow or hitting context limits, start a fresh dynamo session in the terminal. The new dynamo session sees your command history, but not the conversation history from the previous session. 
```bash
# Start a new dynamo session in the same shell
eval "$(dynamo term init zsh)"
```

