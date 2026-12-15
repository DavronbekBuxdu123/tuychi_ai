import assert from "node:assert/strict";
import test from "node:test";
import { buildAllocation, parseUzbekBrief } from "../lib/planner-core.ts";

test("planner parses the demonstration wording and Uzbek money suffixes", () => {
  assert.deepEqual(parseUzbekBrief("Buxoroda 200 kishilik to‘y. Byudjetim 200 million so‘m."), { guests: 200, budget: 200_000_000 });
  assert.deepEqual(parseUzbekBrief("25 mehmon uchun 1,5 mln so‘m"), { guests: 25, budget: 1_500_000 });
});

test("integer allocations preserve the total and skip undersized venues", () => {
  const base = { name: "Zal", slug: "zal", category: "venues", priceUzs: 20_000_000, pricingUnit: "PACKAGE" };
  const allocation = buildAllocation(200_000_001, 200, "BALANCED", [
    { ...base, id: "small", capacity: 120 },
    { ...base, id: "large", capacity: 250 },
  ]);
  assert.equal(allocation.reduce((sum, line) => sum + line.allocated, 0), 200_000_001);
  assert.equal(allocation[0]?.choice?.id, "large");
});
