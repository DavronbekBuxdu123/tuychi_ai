import "dotenv/config";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { databaseUrl } from "../lib/database-url.ts";

const [command, ...arguments_] = process.argv.slice(2);
if (!["deploy", "dev", "status"].includes(command)) {
  throw new Error("Expected deploy, dev, or status.");
}

const cli = fileURLToPath(new URL("../node_modules/prisma/build/index.js", import.meta.url));
if (process.platform === "win32") {
  const engine = fileURLToPath(new URL("../node_modules/@prisma/engines/schema-engine-windows.exe", import.meta.url));
  const handshake = spawnSync(engine, ["--version"], { encoding: "utf8", windowsHide: true });
  if (handshake.error || handshake.status !== 0) {
    throw new Error("Prisma schema engine unavailable", { cause: handshake.error ?? handshake.stderr });
  }
}

const result = spawnSync(process.execPath, [cli, "migrate", command, ...arguments_], {
  env: {
    ...process.env,
    DATABASE_URL: databaseUrl(),
    // Prisma issue #29355: enable schema engine diagnostics before spawning the CLI.
    RUST_LOG: process.env.RUST_LOG || "schema_engine=info",
    DEBUG: process.env.DEBUG || "prisma:schemaEngine:stderr",
  },
  stdio: "inherit",
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
