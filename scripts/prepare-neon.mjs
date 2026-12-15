import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { appendFileSync } from "node:fs";

if (!/^postgres(?:ql)?:\/\//i.test(process.env.DATABASE_URL ?? "")) {
  throw new Error("Configure DATABASE_URL in the ignored .env.deploy.local file.");
}
const pooled = new URL(process.env.DATABASE_URL);
const direct = new URL(process.env.DIRECT_URL || process.env.DATABASE_URL);
if (!process.env.DIRECT_URL) {
  direct.hostname = direct.hostname.replace(/-pooler(?=\.)/, "");
  process.env.DIRECT_URL = direct.href;
}
const unpooledHost = pooled.hostname.replace(/-pooler(?=\.)/, "");
if (direct.hostname !== unpooledHost || pooled.pathname !== direct.pathname) {
  throw new Error("Use pooled and direct URLs for the same Neon branch and database.");
}

const generated = [];
const supply = (name, value) => {
  if (process.env[name]) return;
  process.env[name] = value;
  generated.push(`${name}=${value}`);
};
const randomSecret = () => randomBytes(32).toString("base64url");
supply("AUTH_SECRET", randomSecret());
supply("DEPLOY_CUSTOMER_EMAIL", "demo-mijoz@tuychi-ai.uz");
supply("DEPLOY_BUSINESS_EMAIL", "demo-hamkor@tuychi-ai.uz");
supply("DEPLOY_ADMIN_EMAIL", "demo-boshqaruv@tuychi-ai.uz");
for (const role of ["CUSTOMER", "BUSINESS", "ADMIN"]) {
  supply(`DEPLOY_${role}_PASSWORD`, randomSecret());
}
if (generated.length) {
  appendFileSync(".env.deploy.local", `\n# Generated deployment credentials\n${generated.join("\n")}\n`, { encoding: "utf8", mode: 0o600 });
  console.info("Missing account credentials and AUTH_SECRET were written to .env.deploy.local.");
}

const run = (...args) => {
  const result = spawnSync(process.execPath, ["node_modules/prisma/build/index.js", ...args], { stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`Prisma ${args.join(" ")} failed.`);
};

try {
  run("generate");
  run("migrate", "deploy");
  process.env.DATABASE_URL = process.env.DIRECT_URL;
  run("db", "seed");
} finally {
  // Regenerate the local SQLite client after running with PostgreSQL credentials.
  const result = spawnSync(process.execPath, ["node_modules/prisma/build/index.js", "generate"], {
    env: { ...process.env, DATABASE_URL: "file:./prisma/dev.db" },
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error("Regenerating the local SQLite client failed.");
}
