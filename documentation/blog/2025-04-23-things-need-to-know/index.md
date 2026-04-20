---
title: "4 Things You Need to Know Before Using dynamo"
description: "Learn what you need to get started with dynamo - a local open source AI agent that's powered by the LLM of your choice."
authors: 
    - ebony
---
![blog cover](cover.png)

# 4 Things You *Actually* Need to Know Before Using dynamo

So youâ€™ve heard about dynamo. Maybe you saw a livestream, someone on your team mentioned it, or you just stumbled into our corner of the internet while trying to automate your dev setup.  Either wayâ€”love that for you.

dynamo is a local, open source AI agent that can automate tasks, interact with your codebase, and connect to a growing ecosystem of tools. But before you hit install, here are four things you should know to get the most out of it.


<!-- truncate -->

---

## So Waitâ€”What *Is* dynamo, Actually?

dynamo is an **MCP client**.

That means it connects to tools and data through something called the [**Model Context Protocol (MCP)**](https://www.anthropic.com/news/model-context-protocol)â€”an open standard that makes it possible for AI agents to interact with external systems through natural language. If youâ€™ve used Claude Desktop, Windsurf, Agent mode in VS Code or Cursor youâ€™ve already used an MCP client, even if you didnâ€™t realize it.

Hereâ€™s what makes dynamo different:

- It runs **locally**, not in someone elseâ€™s cloud
- You **bring your own LLM**, allowing you to use the one that works best for you
- You can **add new capabilities**, using open-source MCP servers

Think of it less like â€œan AI assistantâ€ and more like â€œyour personal automation toolkit.â€ You decide which LLM to use, what tools it should have access to, and what tasks it can perform. You're not locked in; you're in charge.

---

## 1. Pick the Right LLM

dynamo doesnâ€™t bundle in an LLM. You bring your own LLM. That means you get to choose what kind of model works best for you, whether itâ€™s a fancy hosted one like Claude or Gemini, or something more private and local like Ollama.

But heads up: not every model is created equal, especially when it comes to privacy, performance, or how much they charge you per token. If you're just exploring, a cloud-hosted LLM with a free tier is a great place to start. But if youâ€™re working with sensitive data or just donâ€™t want to send things off to a third-party server, local is the way to go.

Either way, dynamo gives you the flexibility.

That said, if youâ€™re looking for the best performance with dynamo right now, Anthropic's Claude 3.5 Sonnet and OpenAI's GPT-4o (2024-11-20) are recommended, as they currently offer the strongest support for tool calling. 

Curious how other models stack up? Check out the [Community-Inspired Benchmark Leaderboard](https://dynamo-docs.ai/blog/2025/03/31/dynamo-benchmark/#leaderboard) to see how your favorite model performs with dynamo.

And if youâ€™re still deciding, hereâ€™s the full list of [available LLM providers](https://dynamo-docs.ai/docs/getting-started/providers#available-providers).

---

## 2. Understand What MCP Servers Are

Hereâ€™s where things get fun. dynamo is a client that speaks **MCP**. MCP is what makes it possible to talk to other apps and tools *as part of your prompt*. Want to read emails, check GitHub issues, run an automated test, or scrape a webpage? Thatâ€™s where MCP servers come in.

Each server gives dynamo a new ability.

The real question is: *what do you want dynamo to be able to do?* If there's a server for it, you can probably make it happen. And yes, there's an entire [directory of MCP servers](https://glama.ai/mcp/servers) where you can search by tool, downloads, you name it.

---

## 3. There *Can* Be Costs

dynamo itself? Totally free and open source. ðŸŽ‰ But your LLM provider might not be as generous.

Most models give you a free tier to play around with, but if you're doing anything intensive or using it often, youâ€™ll eventually run into rate limits or token charges. Thatâ€™s normal but it can sneak up on you if youâ€™re not expecting it.

To help you manage this, there is a [Handling Rate Limits Guide](https://dynamo-docs.ai/docs/guides/handling-llm-rate-limits-with-dynamo/) that you can check out. 

---

## 4. Tap Into the Community 

This part matters more than most people realize.

dynamo has an entire community behind itâ€”folks building, exploring, breaking things (and fixing them), and sharing everything they learn along the way. We hang out on [Discord](https://discord.gg/dynamo-oss), we answer questions in [GitHub Discussions](https://github.com/aaif-dynamo/dynamo/discussions), and we host livestreams every week to show off what dynamo can do and how to make it do more.

Thereâ€™s:

- **Goosing Around** â€“ casual deep dives where we build in public  
- **Wild dynamo Case** â€“ showcasing cool community projects
- **Great dynamo Off** - same task, same time limit, but different prompts, MCP servers, and strategies

Youâ€™ll find those livestreams on our [YouTube channel](https://www.youtube.com/@dynamo-oss/streams), and upcoming ones on the Discord calendar. Plus, if you prefer documentation, the [dynamo docs](https://dynamo-docs.ai/) and [blog](https://dynamo-docs.ai/blog) are constantly being updated with new guides, tips, and tutorials.

---

If you've got those four things: a performant LLM, the right MCP servers, a basic understanding of LLM cost, and a place to ask questions, you're more than ready to dynamo.

Now, head over to the [Quickstart Guide](https://dynamo-docs.ai/docs/quickstart) and get started.  

Oh and when you get to the [Tic-Tac-Toe game](https://dynamo-docs.ai/docs/quickstart/#write-prompt), Iâ€™ll bet you 10 dynamobucks you wonâ€™t beat the bot. 



<head>
  <meta property="og:title" content="4 Things You Need to Know Before Using dynamo" />
  <meta property="og:type" content="article" />
  <meta property="og:url" content="https://dynamo-docs.ai/blog/2025/04/23/things-need-to-know" />
  <meta property="og:description" content="Learn what you need to get started with dynamo - a local open source AI agent that's powered by the LLM of your choice." />
  <meta property="og:image" content="https://dynamo-docs.ai/assets/images/cover-2ba7c2e15786be2db6108c91d27dc1ec.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta property="twitter:domain" content="dynamo-docs.ai" />
  <meta name="twitter:title" content="4 Things You Need to Know Before Using dynamo" />
  <meta name="twitter:description" content="Learn what you need to get started with dynamo - a local open source AI agent that's powered by the LLM of your choice." />
  <meta name="twitter:image" content="https://dynamo-docs.ai/assets/images/cover-2ba7c2e15786be2db6108c91d27dc1ec.png" />
</head>
