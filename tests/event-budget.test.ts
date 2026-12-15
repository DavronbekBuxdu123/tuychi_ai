import assert from "node:assert/strict";
import test from "node:test";
import { summarizeBudget, tashkentDate } from "../lib/event-budget.ts";

test("budget tracks commitments and planned expenses without counting payments twice", () => {
  assert.deepEqual(summarizeBudget(200_000_000, 200, [
    { amountUzs: 25_000_000, status: "PLANNED" },
    { amountUzs: 35_000_000, status: "COMMITTED" },
    { amountUzs: 40_000_000, status: "PAID" },
  ]), { planned: 25_000_000, unpaid: 35_000_000, paid: 40_000_000, committed: 75_000_000, remaining: 125_000_000, projectedRemaining: 100_000_000, costPerGuest: 500_000 });
});

test("local event dates use Tashkent time and reject rolled-over dates", () => {
  assert.equal(tashkentDate("2027-05-20T18:00")?.toISOString(), "2027-05-20T13:00:00.000Z");
  assert.equal(tashkentDate("2027-02-30T18:00"), null);
  assert.equal(tashkentDate("2027-05-20T18:00Z"), null);
});
