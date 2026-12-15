import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { normalizedGuestName, tashkentFormDate } from "../lib/coordination.ts";

test("guest names and invitation times are stable across browsers", () => {
  assert.equal(normalizedGuestName(" G’ulom   Axadov "), "g‘ulom axadov");
  assert.equal(tashkentFormDate(new Date("2027-06-18T13:30:00.000Z")), "2027-06-18T18:30");
});

test("SQLite prevents assigning guests to a full table", () => {
  const db = new DatabaseSync(":memory:");
  try {
    const base = new URL("../prisma/migrations/", import.meta.url);
    const dirs = readdirSync(base, { withFileTypes: true }).filter((entry) => entry.isDirectory()).sort((a, b) => a.name.localeCompare(b.name));
    for (const dir of dirs) db.exec(readFileSync(new URL(`${dir.name}/migration.sql`, base), "utf8"));
    db.exec(`
      INSERT INTO "Region" VALUES ('r', 'r', 'Region');
      INSERT INTO "User" (id, email, name, passwordHash, updatedAt) VALUES ('u', 'sample@example.invalid', 'Name', 'fixture', CURRENT_TIMESTAMP);
      INSERT INTO "Event" (id,name,type,startsAt,endsAt,guests,budgetUzs,ownerId,regionId,updatedAt)
        VALUES ('e','Event','WEDDING','2027-04-20T13:00:00.000Z','2027-04-20T15:00:00.000Z',3,1000,'u','r',CURRENT_TIMESTAMP);
      INSERT INTO "SeatingTable" (id, eventId, label, capacity) VALUES ('t','e','Table',2);
    `);
    const add = db.prepare('INSERT INTO "Guest" (id, eventId, tableId, name, groupName, plusOnes) VALUES (?, \'e\', \'t\', ?, \'Oila\', ?)');
    add.run("g1", "Person", 1);
    assert.throws(() => add.run("g2", "Person 2", 0), /seating capacity exceeded/);
  } finally {
    db.close();
  }
});
