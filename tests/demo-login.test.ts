import assert from "node:assert/strict";
import test from "node:test";
import { localDemoAllowed } from "../lib/demo-login.ts";

test("quick demo access requires development, an explicit flag and a matching loopback host", () => {
  assert.equal(localDemoAllowed("development", "1", "http://localhost:3000", "localhost:3000"), true);
  assert.equal(localDemoAllowed("development", "1", "http://[::1]:3000", "[::1]:3000"), true);
  assert.equal(localDemoAllowed("production", "1", "http://localhost:3000", "localhost:3000"), false);
  assert.equal(localDemoAllowed("development", "0", "http://localhost:3000", "localhost:3000"), false);
  assert.equal(localDemoAllowed("development", "1", "http://localhost:3000", "public.test"), false);
  assert.equal(localDemoAllowed("development", "1", "https://public.test", "public.test"), false);
});
