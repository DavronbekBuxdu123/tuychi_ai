CREATE TABLE "Event" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "startsAt" DATETIME NOT NULL,
    "endsAt" DATETIME NOT NULL,
    "guests" INTEGER NOT NULL CHECK ("guests" > 0),
    "budgetUzs" INTEGER NOT NULL CHECK ("budgetUzs" > 0),
    "style" TEXT,
    "preferences" TEXT,
    "ownerId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    "regionId" TEXT NOT NULL REFERENCES "Region"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    "districtId" TEXT REFERENCES "District"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CHECK ("endsAt" > "startsAt")
);
CREATE INDEX "Event_ownerId_startsAt_idx" ON "Event"("ownerId", "startsAt");

CREATE TABLE "EventMember" (
    "eventId" TEXT NOT NULL REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "role" TEXT NOT NULL CHECK ("role" IN ('EDITOR', 'VIEWER')),
    PRIMARY KEY ("eventId", "userId")
);
CREATE INDEX "EventMember_userId_idx" ON "EventMember"("userId");

CREATE TABLE "Expense" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "eventId" TEXT NOT NULL REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "label" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "amountUzs" INTEGER NOT NULL CHECK ("amountUzs" > 0),
    "status" TEXT NOT NULL CHECK ("status" IN ('PLANNED', 'COMMITTED', 'PAID')),
    "side" TEXT NOT NULL DEFAULT 'SHARED' CHECK ("side" IN ('SHARED', 'BRIDE', 'GROOM')),
    "source" TEXT NOT NULL DEFAULT 'MANUAL' CHECK ("source" IN ('MANUAL', 'AI', 'BOOKING', 'CATERING')),
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
CREATE INDEX "Expense_eventId_status_idx" ON "Expense"("eventId", "status");
