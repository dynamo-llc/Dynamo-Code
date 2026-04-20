# ACP-Plus Migration Plan: Overview

## Goal

Move all ACP protocol handling from the Rust Tauri backend into the TypeScript/WebView layer, so the frontend communicates directly with `dynamo serve` over WebSocket. The Rust layer shrinks to a thin native shell responsible only for:

1. Spawning and managing the `dynamo serve` child process
2. Providing the server URL to the frontend
3. Window management / OS integration

Long-term, config, personas, skills, projects, git, doctor, and all other native operations will also move behind `dynamo serve` ACP extension methods â€” eliminating the Rust middleware entirely.

## Current Architecture

```
Frontend (TS)
  â†’ invoke("acp_send_message")          [Tauri IPC]
    â†’ dynamoAcpManager                   [Rust singleton, dedicated thread]
      â†’ ClientSideConnection            [Rust ACP client over WebSocket]
        â†’ dynamo serve ws://127.0.0.1:<port>/acp   [child process]
      â† SessionNotification             [ACP callback in Rust]
    â† TauriMessageWriter                [emits Tauri events]
  â† listen("acp:text", ...)             [Tauri event bus]
    â†’ Zustand store updates
```

## Target Architecture (Phase A)

```
Frontend (TS)
  â†’ dynamoClient (WebSocket)
    â†’ dynamo serve ws://127.0.0.1:<port>/acp   [child process]
  â† Client callbacks â†’ direct Zustand store updates

Tauri Rust shell:
  - Spawn dynamo serve, expose URL
  - Config/personas/skills/projects/git/doctor (temporary â€” Phase B removes these)
  - Window management
```

## Target Architecture (Phase B â€” Long-Term)

```
Frontend (TS)
  â†’ dynamoClient (WebSocket)
    â†’ dynamo serve ws://127.0.0.1:<port>/acp
  â† Client callbacks â†’ direct Zustand store updates

Tauri Rust shell (~200 lines):
  - Spawn dynamo serve, expose URL
  - Window management
```

## Steps

| Step | File | Summary |
|------|------|---------|
| 01 | `01-expose-dynamo-serve-url.md` | Add Tauri command to expose the `dynamo serve` WebSocket URL to the frontend |
| 02 | `02-add-acp-npm-dependencies.md` | Add `@aaif/dynamo-acp` and `@agentclientprotocol/sdk` to dynamo2 |
| 03 | `03-create-ts-acp-connection.md` | Create the singleton TypeScript ACP connection manager (WebSocket transport), reconnection logic, and feature flag |
| 04 | `04-create-ts-notification-handler.md` | Port the Rust `SessionEventDispatcher` to TypeScript |
| 05 | `05-create-ts-session-manager.md` | Port session state management and ACP operations to TypeScript |
| 06 | `06-port-session-search.md` | Port session content search from Rust to TypeScript |
| 07 | `07-rewire-shared-api-acp.md` | Replace `invoke()` wrappers in `src/shared/api/acp.ts` with direct TS ACP calls |
| 08 | `08-rewire-hooks.md` | Remove `useAcpStream`, update `useChat`, `useAppStartup`, `AppShell` |
| 09 | `09-delete-rust-acp-code.md` | Delete the Rust ACP middleware and unused dependencies |
| 10 | `10-phase-b-future-native-migration.md` | Plan for moving config/personas/skills/projects/git/doctor to `dynamo serve` |

## Ordering & Dependencies

```
01 â”€â”€â”
     â”œâ”€â”€â†’ 03 â”€â”€â†’ 04 â”€â”€â†’ 05 â”€â”€â†’ 07 â”€â”€â†’ 08 â”€â”€â†’ 09
02 â”€â”€â”˜                    â”‚
                          â””â”€â”€â†’ 06 â”€â”€â†’ 07
```

- Steps 01 and 02 are independent and can be done in parallel.
- Steps 03â€“06 build on each other, though 06 can proceed in parallel with 04/05.
- Step 07 wires everything together.
- Step 08 removes the old Tauri event listeners.
- Step 09 is cleanup â€” only after everything works.
- Step 10 is the Phase B roadmap.

## Key Decisions

1. **WebSocket transport.** `dynamo serve` exposes a WebSocket endpoint at `/acp`. Each WS text frame is a single JSON-RPC message. This is the same transport the Rust layer already uses â€” we are moving the WebSocket client from Rust to TypeScript. WebSocket provides true bidirectional streaming with lower overhead than HTTP+SSE.

2. **Direct store updates over event bus.** The notification handler calls Zustand store methods directly instead of emitting Tauri events. This eliminates a layer of indirection and the `useAcpStream` hook.

3. **Reuse `@aaif/dynamo-acp`.** Already used by `ui/desktop` (Electron) and `ui/text` (Ink TUI). Provides `dynamoClient`, generated types, and Zod validators. A `createWebSocketStream` helper will be added (either in `@aaif/dynamo-acp` or locally in dynamo2) since the package currently only ships `createHttpStream`.

4. **Auto-approve permissions.** Same as the current Rust implementation â€” accept the first option on all `request_permission` callbacks.

## Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Tauri CSP blocks localhost WebSocket | CSP is already `null` (disabled) in `tauri.conf.json` |
| `dynamo serve` not ready when frontend initializes | Rust still does a readiness check; the URL command only resolves after the server is confirmed ready |
| WebSocket disconnection / reconnection | Implement reconnection logic in the connection manager; `dynamoClient.closed` signals when the connection drops |
| Replay timing (notifications arriving after `loadSession` resolves) | Port the drain/stabilization logic from Rust, or rely on the `replay_complete` signal from the backend |
| Session state consistency during migration | Feature flag (`useDirectAcp` in `acpFeatureFlag.ts`) routes between old Tauri IPC and new WebSocket path. Default off, flip per-user to test, flip default to on after validation, remove in Step 09 |

