import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const PLATFORMS: Record<string, string> = {
  "darwin-arm64": "@aaif/dynamo-binary-darwin-arm64",
  "darwin-x64": "@aaif/dynamo-binary-darwin-x64",
  "linux-arm64": "@aaif/dynamo-binary-linux-arm64",
  "linux-x64": "@aaif/dynamo-binary-linux-x64",
  "win32-x64": "@aaif/dynamo-binary-win32-x64",
};

/**
 * Resolves the path to the dynamo binary.
 *
 * Resolution order:
 *   1. `dynamo_BINARY` environment variable (explicit override)
 *   2. Platform-specific `@aaif/dynamo-binary-*` optional dependency
 *
 * @throws if no binary can be found
 */
export function resolvedynamoBinary(): string {
  const envBinary = process.env.dynamo_BINARY;
  if (envBinary) return envBinary;

  const key = `${process.platform}-${process.arch}`;
  const pkg = PLATFORMS[key];
  if (!pkg) {
    throw new Error(
      `No dynamo binary available for ${key}. Set dynamo_BINARY to the path of a dynamo binary.`,
    );
  }

  try {
    const require = createRequire(import.meta.url);
    const pkgDir = dirname(require.resolve(`${pkg}/package.json`));
    const binName = process.platform === "win32" ? "dynamo.exe" : "dynamo";
    return join(pkgDir, "bin", binName);
  } catch {
    throw new Error(
      `dynamo binary package ${pkg} is not installed. Set dynamo_BINARY or install the native package.`,
    );
  }
}

