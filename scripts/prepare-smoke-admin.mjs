import assert from "node:assert/strict";
import { lstatSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const database = process.env.SMOKE_DATABASE_FILE;
const email = process.env.SMOKE_ADMIN_EMAIL;
assert.match(database ?? "", /^prisma\/smoke[-\w]*\.db$/, "Choose a disposable smoke database under prisma/.");
assert.ok(lstatSync(database).isFile(), "Run db:init and db:seed on the disposable database first.");
assert.match(email ?? "", /^[\w.+-]+@example\.invalid$/, "Use a reserved test email address.");
const db = new DatabaseSync(database);
try {
  const result = db.prepare(`INSERT INTO "User" (id, email, name, "passwordHash", role, "updatedAt")
    SELECT ?, ?, 'Verification Admin', "passwordHash", 'ADMIN', CURRENT_TIMESTAMP
    FROM "User" WHERE email = 'admin@demo.tuychi-ai.uz'`)
    .run("production-smoke-admin", email);
  assert.equal(result.changes, 1, "The disposable database needs the seeded admin account.");
} finally {
  db.close();
}