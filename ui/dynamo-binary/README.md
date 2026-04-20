# Native Binary Packages for dynamo

This directory contains the npm package scaffolding for distributing the
`dynamo` Rust binary as platform-specific npm packages.

## Packages

| Package | Platform |
|---------|----------|
| `@aaif/dynamo-binary-darwin-arm64` | macOS Apple Silicon |
| `@aaif/dynamo-binary-darwin-x64` | macOS Intel |
| `@aaif/dynamo-binary-linux-arm64` | Linux ARM64 |
| `@aaif/dynamo-binary-linux-x64` | Linux x64 |
| `@aaif/dynamo-binary-win32-x64` | Windows x64 |

## Building

From the repository root:

```bash
# Build for current platform only
cd ui/sdk
npm run build:native

# Build for all platforms (requires cross-compilation toolchains)
npm run build:native:all

# Build for specific platform(s)
npx tsx scripts/build-native.ts darwin-arm64 linux-x64
```

The built binaries are placed into `ui/dynamo-binary/dynamo-binary-{platform}/bin/`.
These directories are git-ignored.

## Publishing

Publishing is handled by GitHub Actions. See `.github/workflows/publish-npm.yml`.

For manual publishing:

```bash
# From repository root
./ui/scripts/publish.sh --real
```

This will publish all native packages along with `@aaif/dynamo-sdk` and `@aaif/dynamo`.

## Usage

These packages are installed as optional dependencies by `@aaif/dynamo` (the TUI).
The appropriate package for the user's platform is automatically selected during
installation.

See `ui/text/scripts/postinstall.mjs` for how the binary path is resolved.

