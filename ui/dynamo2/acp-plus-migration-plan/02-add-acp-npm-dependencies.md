# Step 02: Add ACP NPM Dependencies to dynamo2

## Objective

Add `@aaif/dynamo-acp` and `@agentclientprotocol/sdk` as dependencies of the dynamo2 frontend so we can use the TypeScript ACP client.

## Why

The `@aaif/dynamo-acp` package (located at `ui/acp/` in the monorepo) already provides:

- **`dynamoClient`** â€” a full TypeScript ACP client wrapping `ClientSideConnection`
- **`dynamoExtClient`** â€” generated typed client for dynamo extension methods (`dynamo/providers/list`, `dynamo/session/export`, etc.)
- **`createHttpStream`** â€” an HTTP+SSE transport (we won't use this â€” we'll use WebSocket instead, see Step 03)
- **Generated types + Zod validators** for all dynamo ACP extension method request/response shapes

This package is already used by `ui/desktop` (Electron) and `ui/text` (Ink TUI). dynamo2 currently does NOT depend on it.

## Changes

### 1. Add dependencies

**File:** `ui/dynamo2/package.json`

dynamo2 has its own `pnpm-lock.yaml` and is not part of the `ui/pnpm-workspace.yaml` workspace. Use the published npm packages:

```bash
cd ui/dynamo2
pnpm add @aaif/dynamo-acp @agentclientprotocol/sdk@^0.14.1
```

The `@aaif/dynamo-acp` package declares `@agentclientprotocol/sdk` as a peer dependency (`"*"`). Pin to `^0.14.1` to match the version used by `ui/acp/package.json`.

### 2. Verify the dependency resolves

After installation, verify the imports work:

```bash
cd ui/dynamo2
pnpm typecheck
```

Create a temporary test file to confirm imports resolve:

```typescript
// src/shared/api/_test_acp_import.ts (DELETE AFTER VERIFICATION)
import { dynamoClient } from "@aaif/dynamo-acp";
import type { Client, SessionNotification } from "@agentclientprotocol/sdk";

console.log("dynamoClient:", dynamoClient);
```

Run `pnpm typecheck` to confirm no type errors. Then delete the test file.

### 3. Verify key exports are available

The following imports must resolve â€” these are what Steps 03â€“06 will use:

From `@aaif/dynamo-acp`:
```typescript
import { dynamoClient } from "@aaif/dynamo-acp";
```

From `@agentclientprotocol/sdk`:
```typescript
import type {
  Client,
  SessionNotification,
  SessionUpdate,
  ContentBlock,
  ToolCallContent,
  RequestPermissionRequest,
  RequestPermissionResponse,
  NewSessionRequest,
  NewSessionResponse,
  LoadSessionRequest,
  LoadSessionResponse,
  PromptRequest,
  PromptResponse,
  CancelNotification,
  SetSessionConfigOptionRequest,
  SetSessionConfigOptionResponse,
  ForkSessionRequest,
  ForkSessionResponse,
  ListSessionsRequest,
  ListSessionsResponse,
  InitializeRequest,
  ProtocolVersion,
  Implementation,
  SessionModelState,
  SessionInfoUpdate,
  SessionConfigOption,
  SessionConfigKind,
  SessionConfigSelectOptions,
  SessionConfigOptionCategory,
} from "@agentclientprotocol/sdk";
```

## Verification

1. `pnpm typecheck` passes with no errors related to the new dependencies.
2. `pnpm check` (Biome lint + file sizes) passes.
3. `pnpm test` still passes (no existing tests should break).

## Files Modified

| File | Change |
|------|--------|
| `package.json` | Add `@aaif/dynamo-acp` and `@agentclientprotocol/sdk` to dependencies |
| `pnpm-lock.yaml` | Auto-updated by pnpm |

## Notes

- `dynamoClient` wraps `ClientSideConnection` from `@agentclientprotocol/sdk` and adds dynamo-specific extension methods via `dynamoExtClient`.
- The package ships `createHttpStream` (HTTP+SSE transport), but we will use **WebSocket** transport instead. `dynamoClient` accepts any `Stream` (a `{ readable, writable }` pair of `ReadableStream<AnyMessage>` and `WritableStream<AnyMessage>`). In Step 03 we'll create a `createWebSocketStream` helper.
- The `dynamo serve` WebSocket endpoint at `/acp` uses simple framing: each WS text frame is a single JSON-RPC message (no newline delimiters needed). This is the same transport the Rust Tauri backend already uses in `thread.rs`.

