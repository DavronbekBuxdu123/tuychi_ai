import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
import pg from "pg";

const url = new URL(process.env.DATABASE_URL);
assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) && /^\/smoke[_-]/.test(url.pathname),
  "Use a disposable local PostgreSQL database with a smoke_ prefix.");
const first = new pg.Client({ connectionString: url.href });
const second = new pg.Client({ connectionString: url.href });
const blocked = "pg-integrity-booking";
const order = "pg-integrity-order";
const adjacent = "pg-integrity-adjacent";
await Promise.all([first.connect(), second.connect()]);
try {
  const { rows: [fixture] } = await first.query(`
    SELECT e."id" AS event, r."id" AS resource
    FROM "Event" e CROSS JOIN "BookableResource" r
    JOIN "Service" s ON s."id" = r."serviceId"
    WHERE e."id" = 'demo-buxoro-wedding' AND s."slug" = 'demo-zarafshon-zali'
  `);
  const booking = `INSERT INTO "Booking" ("id", "eventId", "resourceId", "startsAt", "endsAt", "totalUzs", "status", "updatedAt")
    VALUES ($1, $2, $3, '2035-02-01T10:00', '2035-02-01T12:00', 1000, 'CONFIRMED', NOW())`;
  const availability = `INSERT INTO "AvailabilityBlock" ("id", "resourceId", "startsAt", "endsAt") VALUES ($1, $2, $3, $4)`;
  const payment = `INSERT INTO "Payment" ("id", "orderId", "reference", "method", "status", "amountUzs")
    VALUES ($1, $2, $1, 'CLICK_DEMO', 'SIMULATED_SUCCESS', 1000)`;
  await first.query("BEGIN");
  await first.query(booking, [blocked, fixture.event, fixture.resource]);
  let settled = false;
  const conflict = assert.rejects(second.query(availability, ["pg-integrity-conflict", fixture.resource, "2035-02-01T11:00", "2035-02-01T13:00"]),
    { code: "23514", message: "booking slot unavailable" }).finally(() => { settled = true; });
  await delay(120);
  assert.equal(settled, false, "The competing operation waits on the resource row.");
  await first.query("COMMIT");
  await conflict;
  await assert.rejects(second.query(booking, ["pg-integrity-overlap", fixture.event, fixture.resource]), { code: "23514" });
  await second.query(availability, [adjacent, fixture.resource, "2035-02-01T12:00", "2035-02-01T13:00"]);
  await first.query(`INSERT INTO "Order" ("id", "bookingId", "totalUzs", "updatedAt") VALUES ($1, $2, 1000, NOW())`, [order, blocked]);
  await first.query(payment, ["pg-integrity-payment-first", order]);
  await assert.rejects(second.query(payment, ["pg-integrity-payment-duplicate", order]), { code: "23505" });
  await assert.rejects(first.query(`UPDATE "Order" SET "totalUzs" = -1 WHERE "id" = $1`, [order]), { code: "23514" });
  console.info("PostgreSQL concurrent booking protection, adjacent slots, payment idempotency and positive amounts passed.");
} finally {
  await first.query("ROLLBACK");
  await first.query('DELETE FROM "Payment" WHERE "orderId" = $1', [order]);
  await first.query('DELETE FROM "Order" WHERE "id" = $1', [order]);
  await first.query('DELETE FROM "Booking" WHERE "id" LIKE $1', ["pg-integrity-%"]);
  await first.query('DELETE FROM "AvailabilityBlock" WHERE "id" LIKE $1', ["pg-integrity-%"]);
  await Promise.all([first.end(), second.end()]);
}
