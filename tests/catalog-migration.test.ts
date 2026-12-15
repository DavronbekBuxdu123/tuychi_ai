import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

const migration = readFileSync(
  new URL("../prisma/migrations/20261215000100_catalog_foundation/migration.sql", import.meta.url),
  "utf8",
);

test("catalog migration enforces region relationships and district uniqueness", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(migration);
    const addDistrict = db.prepare('INSERT INTO "District" VALUES (?, ?, ?, ?)');
    assert.throws(() => addDistrict.run("d1", "city", "City", "r1"), /FOREIGN KEY/);
    db.prepare('INSERT INTO "Region" VALUES (?, ?, ?)').run("r1", "buxoro", "Buxoro");
    addDistrict.run("d1", "city", "City", "r1");
    assert.throws(() => addDistrict.run("d2", "city", "Duplicate", "r1"), /UNIQUE/);
  } finally {
    db.close();
  }
});

test("catalog migration rejects negative prices and invalid pricing units", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(migration);
    db.exec(`
      INSERT INTO "Region" VALUES ('r1', 'buxoro', 'Buxoro');
      INSERT INTO "District" VALUES ('d1', 'city', 'City', 'r1');
      INSERT INTO "Category" (id, slug, name) VALUES ('c1', 'venues', 'Venues');
      INSERT INTO "BusinessProfile" (id, slug, name, updatedAt)
        VALUES ('b1', 'demo', 'Demo', CURRENT_TIMESTAMP);
    `);
    const addService = db.prepare(`
      INSERT INTO "Service"
        (id, slug, name, description, priceUzs, pricingUnit, businessId, categoryId, districtId, updatedAt)
      VALUES ('s1', 'demo', 'Demo', 'Description', ?, ?, 'b1', 'c1', 'd1', CURRENT_TIMESTAMP)
    `);
    assert.throws(() => addService.run(-1, "PERSON"), /CHECK/);
    assert.throws(() => addService.run(1000, "UNKNOWN"), /CHECK/);
    addService.run(1000, "PERSON");
    assert.equal(db.prepare('SELECT priceUzs FROM "Service"').get()?.priceUzs, 1000);
  } finally {
    db.close();
  }
});
