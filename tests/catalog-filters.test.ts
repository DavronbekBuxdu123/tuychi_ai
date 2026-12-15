import assert from "node:assert/strict";
import test from "node:test";
import { catalogFilters, catalogUrl } from "../lib/catalog-filters.ts";
import { formatUzs } from "../lib/currency.ts";

test("catalog filters normalize inputs and bound numeric values", () => {
  const result = catalogFilters({ q: "  to’y ", min: "400", max: "100", page: "0", capacity: "1e4", sort: "other", region: ["a", "b"] });
  assert.deepEqual(
    [result.q, result.min, result.max, result.page, result.capacity, result.sort, result.region],
    ["to‘y", 100, 400, 1, undefined, "featured", ""],
  );
  assert.equal(catalogFilters({ min: "2147483648" }).min, undefined);
});

test("pagination preserves filters and formats UZS using spaces", () => {
  assert.equal(catalogUrl({ region: "buxoro", q: "to‘y", page: 3 }), "/services?region=buxoro&q=to%E2%80%98y&page=3");
  assert.equal(formatUzs(200_000_000), "200 000 000 so‘m");
});
