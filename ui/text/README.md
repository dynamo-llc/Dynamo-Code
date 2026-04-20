# dynamo ACP TUI

Early stage and part of dynamo's broader move to ACP

https://github.com/aaif-dynamo/dynamo/issues/6642
https://github.com/aaif-dynamo/dynamo/discussions/7309

## Running

The TUI automatically launches the dynamo ACP server using the `dynamo acp` command.

### Development (from source)

When running from source, `npm start` automatically builds the Rust binary from the workspace root if needed:

```bash
cd ui/text
npm i
npm run start
```

The `dev:binary` script checks if the Rust binary needs rebuilding by comparing timestamps of:
- `target/release/dynamo` binary
- `Cargo.toml` and `Cargo.lock` 
- `crates/dynamo-cli/Cargo.toml`

If any source files are newer, it runs `cargo build --release -p dynamo-cli` automatically.

### Production (with prebuilt binaries)

In production, the TUI uses prebuilt binaries from the `@aaif/dynamo-binary-*` packages installed via `postinstall`.

### Custom server URL

To use a custom server URL instead of the built-in binary:

```bash
npm run start -- --server http://localhost:8080
```

