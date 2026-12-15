import assert from "node:assert/strict";
import test from "node:test";
import { cateringTotals } from "../lib/catering-core.ts";
import { demoCatering } from "../prisma/catering-catalog.ts";

test("200 guests require 20 fully configured tables and one service fee", () => {
  const totals = cateringTotals(200, 10, [{ priceUzs: 40_000, quantity: 2 }], 10_000_000);
  assert.deepEqual(totals, { tables: 20, pricePerTable: 80_000, fee: 80_000, total: 1_680_000, remaining: 8_320_000, costPerGuest: 8400, seatsOnLastTable: 10 });
});

test("the partial last table is charged in full and the catalog has 25 products", () => {
  const totals = cateringTotals(201, 10, [{ priceUzs: 100_000, quantity: 1 }], 10_000_000);
  assert.equal(totals.tables, 21);
  assert.equal(totals.seatsOnLastTable, 1);
  assert.equal(totals.total, 2_205_000);
  assert.equal(new Set(demoCatering.map((entry) => entry[0])).size, 25);
});
