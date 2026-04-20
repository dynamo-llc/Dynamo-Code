---
title: ElevenLabs Extension
description: Add ElevenLabs MCP Server as a dynamo Extension
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import YouTubeShortEmbed from '@site/src/components/YouTubeShortEmbed';
import dynamoDesktopInstaller from '@site/src/components/dynamoDesktopInstaller';
import CLIExtensionInstructions from '@site/src/components/CLIExtensionInstructions';

<YouTubeShortEmbed videoUrl="https://www.youtube.com/embed/1Z8XtjQ9El0" />


This tutorial covers how to add the [ElevenLabs MCP Server](https://github.com/elevenlabs/elevenlabs-mcp) as a dynamo extension to enable AI-powered voice generation, voice cloning, audio editing, and speech-to-text transcription.

:::tip Quick Install
<Tabs groupId="interface">
  <TabItem value="ui" label="dynamo Desktop" default>
  [Launch the installer](dynamo://extension?cmd=uvx&arg=elevenlabs-mcp&id=elevenlabs&name=ElevenLabs&description=ElevenLabs%20voice%20synthesis%20server&env=ELEVENLABS_API_KEY)
  </TabItem>
  <TabItem value="cli" label="dynamo CLI">
  **Command**
  ```sh
  uvx elevenlabs-mcp
  ```
  </TabItem>
</Tabs>

  **Environment Variable**
  ```
  ELEVENLABS_API_KEY: <YOUR_API_KEY>
  ```
:::

## Configuration

:::info
Note that you'll need [uv](https://docs.astral.sh/uv/#installation) installed on your system to run this command, as it uses `uvx`.
:::

<Tabs groupId="interface">
  <TabItem value="ui" label="dynamo Desktop" default>
    <dynamoDesktopInstaller
      extensionId="elevenlabs"
      extensionName="ElevenLabs"
      description="ElevenLabs voice synthesis server"
      command="uvx"
      args={["elevenlabs-mcp"]}
      envVars={[
        { name: "ELEVENLABS_API_KEY", label: "ElevenLabs API Key" }
      ]}
      apiKeyLink="https://elevenlabs.io/app/settings/api-keys"
      apiKeyLinkText="ElevenLabs API Key"
    />
  </TabItem>
  <TabItem value="cli" label="dynamo CLI">
    <CLIExtensionInstructions
      name="ElevenLabs"
      description="ElevenLabs voice synthesis server"
      command="uvx elevenlabs-mcp"
      envVars={[
        { key: "ELEVENLABS_API_KEY", value: "â–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ª" }
      ]}
      infoNote={
        <>
          Obtain your <a href="https://elevenlabs.io/app/settings/api-keys" target="_blank" rel="noopener noreferrer">ElevenLabs API Key</a> and paste it in.
        </>
      }
    />
  </TabItem>
</Tabs>

## Example Usage

In this example, Iâ€™ll show you how to use dynamo with the ElevenLabs Extension to create AI-generated voiceovers for a YouTube Short. dynamo will take a sample script I provided, generate a narrated version using different AI voices, and seamlessly switch tones mid-script to match the content flow.

By connecting to the ElevenLabs MCP server, dynamo can transform plain text into natural-sounding speech, offering multiple voice styles and character options â€” all without any manual recording or editing.

### dynamo Prompt

> Hey dynamo, create a script for me for my youtube short video, I want there to be two different voices. The first voice should cut me off and be a human narrator style and then switch to a casual AI tone after I read the prompt. Here's an example of a YT short script I've done in the past: 

Waitâ€¦ Within Seconds, dynamo performed Security Audits Across Multiple Projects?! ðŸ”¥

Lets, plug & play to find out how 

Letâ€™s provide dynamo with the command it needs to connect to the Filesystem MCP server extensionâ€¦

Now lets play 
prompt:  "Hey dynamo, I need to perform a security audit across multiple projects. Let's check forâ€¦ðŸ”¹ Hardcoded Credentials â€“ API keys, passwords, and secrets left in the code.ðŸ”¹ SQL Injection Risks â€“ Unsafe queries that could expose data.ðŸ”¹ Insecure Cryptographic Practices â€“ Weak encryption methods that put data at risk.ANDðŸ”¹ Exposed Config Files â€“ Sensitive information that shouldn't be public.ðŸ”¹ Outdated Dependencies â€“ Security vulnerabilities in third-party libraries."

Go dynamo, go dynamo!

âœ… dynamo scanned the entire codebase across 3 different projects, identified security risks, generated a detailed report with fixes and provided me with step by step instructions on how I can test and verify these code fixes! 

If thatâ€™s not amazing idk what is â€¦

ðŸš€ to get started visit dynamo-docs.ai_


### dynamo Output

:::note Desktop

I'll create your YouTube script for you using the given script as reference. 

â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ Text To Speech â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ Text To Speech â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ Text To Speech â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ Text To Speech â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ Text To Speech â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ Play Audio  â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ Play Audio  â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

The script has been created and read aloud using the specified voices and style. The audio files have been saved to your desktop.

Press play and hear it for yourself! ðŸ”Š

<audio controls>
  <source src="/audio/elevenlabs-mcp-demo.mp3" type="audio/mpeg" />
  Your browser does not support the audio element.
</audio>

:::
