import test from "node:test";
import assert from "node:assert/strict";
import { checkoutTotal } from "../lib/commerce.ts";

test("product cart calculates integer UZS and rounds the commission once", () => {
  assert.deepEqual(checkoutTotal([{ priceUzs: 75_000, quantity: 2 }, { priceUzs: 55_005, quantity: 1 }], 500), {
    total: 205_005, commission: 10_250,
  });
});
