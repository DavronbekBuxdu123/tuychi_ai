import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { availabilityDays, bookingTotal, overlaps } from "../lib/booking-core.ts";

test("booking calculates durations, table quantities, and calendar boundaries", () => {
  const start = new Date("2027-04-20T13:00:00Z");
  const end = new Date("2027-04-20T14:01:00Z");
  assert.equal(bookingTotal(200, "TABLE", 201, start, end), 4200);
  assert.equal(bookingTotal(200, "HOUR", 201, start, end), 400);
  assert.equal(overlaps(start, end, end, new Date("2027-04-20T15:00:00Z")), false);
  assert.equal(availabilityDays(start)[0]?.startsAt.toISOString(), "2027-04-19T19:00:00.000Z");
});

test("the full migration chain preserves exclusive bookings and unique successful payments", () => {
  const db = new DatabaseSync(":memory:");
  try {
    const base = new URL("../prisma/migrations/", import.meta.url);
    for (const dir of readdirSync(base, { withFileTypes: true }).filter((entry) => entry.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
      db.exec(readFileSync(new URL(`${dir.name}/migration.sql`, base), "utf8"));
    }
    db.exec(`
      INSERT INTO "Region" (id, slug, name) VALUES ('r', 'r', 'region');
      INSERT INTO "District" VALUES ('d', 'd', 'district', 'r');
      INSERT INTO "User" (id, email, name, passwordHash, updatedAt) VALUES ('u', 'demo@example.invalid', 'name', 'test-fixture', CURRENT_TIMESTAMP);
      INSERT INTO "Event" (id, name, type, startsAt, endsAt, guests, budgetUzs, ownerId, regionId, updatedAt)
        VALUES ('e', 'event', 'WEDDING', '2027-04-20T13:00:00.000Z', '2027-04-20T22:00:00.000Z', 200, 200000000, 'u', 'r', CURRENT_TIMESTAMP);
      INSERT INTO "Category" (id, slug, name) VALUES ('c', 'c', 'category');
      INSERT INTO "BusinessProfile" (id, slug, name, updatedAt) VALUES ('biz', 'biz', 'business', CURRENT_TIMESTAMP);
      INSERT INTO "Service" (id, slug, name, description, priceUzs, pricingUnit, businessId, categoryId, districtId, updatedAt)
        VALUES ('s', 's', 'service', 'sample', 2000, 'PACKAGE', 'biz', 'c', 'd', CURRENT_TIMESTAMP);
      INSERT INTO "BookableResource" (id, serviceId, name) VALUES ('res', 's', 'resource');
    `);
    const insertBooking = db.prepare(`
      INSERT INTO "Booking" (id, eventId, resourceId, startsAt, endsAt, totalUzs, status, updatedAt)
      VALUES (?, 'e', 'res', ?, ?, 2000, ?, CURRENT_TIMESTAMP)
    `);
    insertBooking.run("b1", "2027-04-20T13:00:00.000Z", "2027-04-20T15:00:00.000Z", "CONFIRMED");
    insertBooking.run("b2", "2027-04-20T14:00:00.000Z", "2027-04-20T16:00:00.000Z", "PENDING");
    assert.throws(() => db.exec('UPDATE "Booking" SET status = \'CONFIRMED\' WHERE id = \'b2\''), /booking slot unavailable/);
    insertBooking.run("b3", "2027-04-20T15:00:00.000Z", "2027-04-20T17:00:00.000Z", "CONFIRMED");
    db.exec(`INSERT INTO "Order" (id, bookingId, totalUzs, updatedAt) VALUES ('o', 'b1', 2000, CURRENT_TIMESTAMP)`);
    const insertPayment = db.prepare(`INSERT INTO "Payment" (id, orderId, reference, method, status, amountUzs) VALUES (?, 'o', ?, 'CLICK_DEMO', ?, 2000)`);
    insertPayment.run("p1", "ref1", "SIMULATED_FAILURE");
    insertPayment.run("p2", "ref2", "SIMULATED_SUCCESS");
    assert.throws(() => insertPayment.run("p3", "ref3", "SIMULATED_SUCCESS"), /UNIQUE/);
  } finally {
    db.close();
  }
});
