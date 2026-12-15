CREATE TABLE "EventTask" (
  "id" TEXT NOT NULL PRIMARY KEY, "eventId" TEXT NOT NULL REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "title" TEXT NOT NULL, "description" TEXT, "category" TEXT NOT NULL DEFAULT 'Umumiy', "dueAt" DATETIME,
  "priority" INTEGER NOT NULL DEFAULT 2 CHECK ("priority" BETWEEN 1 AND 3),
  "assigneeId" TEXT REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "done" BOOLEAN NOT NULL DEFAULT false, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "EventTask_eventId_done_idx" ON "EventTask"("eventId", "done");

CREATE TABLE "EventTimelineItem" (
  "id" TEXT NOT NULL PRIMARY KEY, "eventId" TEXT NOT NULL REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "title" TEXT NOT NULL, "startsAt" DATETIME NOT NULL, "notes" TEXT
);
CREATE INDEX "EventTimelineItem_eventId_startsAt_idx" ON "EventTimelineItem"("eventId", "startsAt");

CREATE TABLE "SeatingTable" (
  "id" TEXT NOT NULL PRIMARY KEY, "eventId" TEXT NOT NULL REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "label" TEXT NOT NULL, "capacity" INTEGER NOT NULL CHECK ("capacity" BETWEEN 1 AND 30)
);
CREATE UNIQUE INDEX "SeatingTable_eventId_label_key" ON "SeatingTable"("eventId", "label");
CREATE UNIQUE INDEX "SeatingTable_id_eventId_key" ON "SeatingTable"("id", "eventId");

CREATE TABLE "Guest" (
  "id" TEXT NOT NULL PRIMARY KEY, "eventId" TEXT NOT NULL REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "tableId" TEXT, "name" TEXT NOT NULL, "contact" TEXT, "groupName" TEXT NOT NULL, "invited" BOOLEAN NOT NULL DEFAULT false,
  "rsvp" TEXT NOT NULL DEFAULT 'PENDING' CHECK ("rsvp" IN ('PENDING', 'CONFIRMED', 'DECLINED')),
  "plusOnes" INTEGER NOT NULL DEFAULT 0 CHECK ("plusOnes" BETWEEN 0 AND 15), "notes" TEXT,
  FOREIGN KEY ("tableId", "eventId") REFERENCES "SeatingTable"("id", "eventId") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "Guest_eventId_rsvp_idx" ON "Guest"("eventId", "rsvp");

CREATE TRIGGER "Guest_capacity_on_insert" BEFORE INSERT ON "Guest"
WHEN NEW."tableId" IS NOT NULL
BEGIN
  SELECT RAISE(ABORT, 'seating capacity exceeded')
  WHERE 1 + NEW."plusOnes" + COALESCE((SELECT SUM(1 + g."plusOnes") FROM "Guest" AS g WHERE g."tableId" = NEW."tableId"), 0)
    > (SELECT "capacity" FROM "SeatingTable" WHERE "id" = NEW."tableId");
END;

CREATE TRIGGER "Guest_capacity_on_update" BEFORE UPDATE OF "tableId", "plusOnes" ON "Guest"
WHEN NEW."tableId" IS NOT NULL
BEGIN
  SELECT RAISE(ABORT, 'seating capacity exceeded')
  WHERE 1 + NEW."plusOnes" + COALESCE((SELECT SUM(1 + g."plusOnes") FROM "Guest" AS g WHERE g."tableId" = NEW."tableId" AND g."id" <> OLD."id"), 0)
    > (SELECT "capacity" FROM "SeatingTable" WHERE "id" = NEW."tableId");
END;

CREATE TABLE "DigitalInvitation" (
  "id" TEXT NOT NULL PRIMARY KEY, "eventId" TEXT NOT NULL REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "token" TEXT NOT NULL, "template" TEXT NOT NULL CHECK ("template" IN ('GOLD', 'FLORAL', 'MINIMAL')),
  "title" TEXT NOT NULL, "hosts" TEXT NOT NULL, "address" TEXT NOT NULL, "message" TEXT NOT NULL,
  "accent" TEXT NOT NULL DEFAULT '#89500A', "startsAt" DATETIME NOT NULL, "isPublic" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" DATETIME NOT NULL
);
CREATE UNIQUE INDEX "DigitalInvitation_eventId_key" ON "DigitalInvitation"("eventId");
CREATE UNIQUE INDEX "DigitalInvitation_token_key" ON "DigitalInvitation"("token");

CREATE TABLE "RSVP" (
  "id" TEXT NOT NULL PRIMARY KEY, "invitationId" TEXT NOT NULL REFERENCES "DigitalInvitation"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "name" TEXT NOT NULL, "nameKey" TEXT NOT NULL, "status" TEXT NOT NULL CHECK ("status" IN ('CONFIRMED', 'DECLINED')),
  "plusOnes" INTEGER NOT NULL DEFAULT 0 CHECK ("plusOnes" BETWEEN 0 AND 15), "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "RSVP_invitationId_nameKey_key" ON "RSVP"("invitationId", "nameKey");

CREATE TABLE "EventInvitation" (
  "id" TEXT NOT NULL PRIMARY KEY, "eventId" TEXT NOT NULL REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "tokenHash" TEXT NOT NULL, "email" TEXT NOT NULL, "role" TEXT NOT NULL CHECK ("role" IN ('EDITOR', 'VIEWER')),
  "expiresAt" DATETIME NOT NULL, "usedAt" DATETIME
);
CREATE UNIQUE INDEX "EventInvitation_tokenHash_key" ON "EventInvitation"("tokenHash");
CREATE INDEX "EventInvitation_eventId_email_idx" ON "EventInvitation"("eventId", "email");
