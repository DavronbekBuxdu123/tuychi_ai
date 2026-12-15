import assert from "node:assert/strict";
import { resolve, sep } from "node:path";
import test from "node:test";
import { databaseUrl } from "../lib/database-url.ts";

test("relative SQLite URLs resolve identically for migrations and runtime", (context) => {
  const original = process.env.DATABASE_URL;
  context.after(() => {
    if (original === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = original;
  });

  delete process.env.DATABASE_URL;
  assert.equal(databaseUrl(), `file:${resolve("prisma/dev.db").split(sep).join("/")}`);

  process.env.DATABASE_URL = "file:./prisma/test.db";
  assert.equal(databaseUrl(), `file:${resolve("prisma/test.db").split(sep).join("/")}`);

  process.env.DATABASE_URL = "file::memory:";
  assert.equal(databaseUrl(), "file::memory:");
});
