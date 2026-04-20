---
title: Custom Distributions
sidebar_position: 60
sidebar_label: Custom Distributions
---

# Custom Distributions

dynamo is designed to be forked and customized. You can create your own "distro" of dynamo preconfigured with specific providers, bundled extensions, custom branding, and tailored workflows for your organization or audience.

## What you can customize

| What You Want | Complexity |
|---------------|------------|
| Preconfigure a model/provider | Low |
| Add custom AI providers (declarative JSON, no code) | Low |
| Bundle custom MCP extensions | Medium |
| Modify system prompts | Low |
| Customize desktop branding (icons, names, colors) | Medium |
| Build a new UI via REST API or ACP | High |
| Create guided workflows with vectors | Low |

## Getting started

The full guide lives in the repo root since you'll need to work at the code level to build a custom distribution:

ðŸ‘‰ **[CUSTOM_DISTROS.md](https://github.com/aaif-dynamo/dynamo/blob/main/CUSTOM_DISTROS.md)**

It covers:

- **Architecture overview** â€” how dynamo's layers (UI â†’ server â†’ core) fit together
- **Configuration-only customization** â€” environment variables, `config.yaml`, `init-config.yaml`
- **Extension bundling** â€” adding MCP servers as built-in extensions or via vectors
- **Custom branding** â€” replacing icons, app names, system prompts
- **Building new interfaces** â€” integrating via the REST API or Agent Client Protocol (ACP)
- **Custom AI providers** â€” declarative JSON providers or implementing the Provider trait
- **vectors & subagents** â€” distributing preconfigured workflows
- **Licensing & contribution guidance** â€” staying compliant with Apache 2.0

## Quick example: ship dynamo with a local model

The simplest custom distribution just sets environment defaults:

```bash
export dynamo_PROVIDER=ollama
export dynamo_MODEL=qwen3-coder:latest
```

Or create an `init-config.yaml` applied on first run:

```yaml
dynamo_PROVIDER: ollama
dynamo_MODEL: qwen3-coder:latest
```

See the [full guide](https://github.com/aaif-dynamo/dynamo/blob/main/CUSTOM_DISTROS.md) for more scenarios including corporate API key distribution, audience-specific builds, and custom UIs.

