import assert from "node:assert/strict";
import test from "node:test";
import { databaseUrl } from "../lib/database-url.ts";

test("the database defaults to a persistent workspace file and honors an override", (context) => {
  const original = process.env.DATABASE_URL;
  context.after(() => {
    if (original === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = original;
  });

  delete process.env.DATABASE_URL;
  assert.equal(databaseUrl(), "file:./prisma/dev.db");

  process.env.DATABASE_URL = "file:./prisma/test.db";
  assert.equal(databaseUrl(), "file:./prisma/test.db");
});
