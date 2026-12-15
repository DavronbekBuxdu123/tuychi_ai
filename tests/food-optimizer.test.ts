import assert from "node:assert/strict";
import test from "node:test";
import { recommendPortions } from "../lib/food-optimizer.ts";

test("portion analysis estimates shortage and waste per table", () => {
  const rice = { id: "rice", name: "Osh", category: "Issiq taom", priceUzs: 88_000, serving: 4, visual: "BOWL" };
  const water = { id: "water", name: "Suv", category: "Ichimlik", priceUzs: 6500, serving: 2, visual: "DRINK" };
  const tips = recommendPortions([{ ...rice, quantity: 5 }, { ...water, quantity: 2 }], 200, 20, 4);
  assert.deepEqual(tips.map(({ target, savings }) => [target, savings]), [[3, 3_520_000], [10, -1_040_000]]);
});
