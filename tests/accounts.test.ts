import assert from "node:assert/strict";
import test from "node:test";
import { hashPassword, verifyPassword } from "../lib/password.ts";
import { allowsRole } from "../lib/roles.ts";

test("password hashing salts each account and verifies only matching passwords", async () => {
  const password = "a long sample string";
  const first = await hashPassword(password);
  const second = await hashPassword(password);
  assert.notEqual(first, second);
  assert.equal(await verifyPassword(password, first), true);
  assert.equal(await verifyPassword("mismatched sample", first), false);
  assert.equal(await verifyPassword(password, undefined), false);
});

test("role checks separate customer, business and administrator accounts", () => {
  assert.ok(allowsRole("ADMIN", "ADMIN"));
  assert.equal(allowsRole("CUSTOMER", "ADMIN"), false);
  assert.equal(allowsRole("ADMIN", "BUSINESS"), false);
  assert.equal(allowsRole(undefined, "CUSTOMER"), false);
});
