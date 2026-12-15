CREATE TABLE "BookableResource" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "serviceId" TEXT NOT NULL REFERENCES "Service"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true
);
CREATE UNIQUE INDEX "BookableResource_serviceId_name_key" ON "BookableResource"("serviceId", "name");

CREATE TABLE "AvailabilityBlock" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "resourceId" TEXT NOT NULL REFERENCES "BookableResource"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "startsAt" DATETIME NOT NULL,
    "endsAt" DATETIME NOT NULL,
    CHECK ("endsAt" > "startsAt")
);
CREATE INDEX "AvailabilityBlock_resourceId_startsAt_endsAt_idx" ON "AvailabilityBlock"("resourceId", "startsAt", "endsAt");

CREATE TABLE "Booking" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "eventId" TEXT NOT NULL REFERENCES "Event"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    "resourceId" TEXT NOT NULL REFERENCES "BookableResource"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    "startsAt" DATETIME NOT NULL,
    "endsAt" DATETIME NOT NULL,
    "totalUzs" INTEGER NOT NULL CHECK ("totalUzs" >= 0),
    "status" TEXT NOT NULL DEFAULT 'PENDING' CHECK ("status" IN ('PENDING', 'CONFIRMED', 'REJECTED', 'CANCELLED', 'COMPLETED')),
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CHECK ("endsAt" > "startsAt")
);
CREATE INDEX "Booking_eventId_status_idx" ON "Booking"("eventId", "status");
CREATE INDEX "Booking_resourceId_status_startsAt_endsAt_idx" ON "Booking"("resourceId", "status", "startsAt", "endsAt");

CREATE TRIGGER "Booking_protect_confirmed_insert"
BEFORE INSERT ON "Booking"
WHEN NEW."status" IN ('CONFIRMED', 'COMPLETED')
BEGIN
  SELECT RAISE(ABORT, 'booking slot unavailable')
  WHERE EXISTS (
    SELECT 1 FROM "Booking" AS b WHERE b."resourceId" = NEW."resourceId"
      AND b."status" IN ('CONFIRMED', 'COMPLETED') AND b."startsAt" < NEW."endsAt" AND b."endsAt" > NEW."startsAt"
  ) OR EXISTS (
    SELECT 1 FROM "AvailabilityBlock" AS a WHERE a."resourceId" = NEW."resourceId" AND a."startsAt" < NEW."endsAt" AND a."endsAt" > NEW."startsAt"
  );
END;

CREATE TRIGGER "Booking_protect_confirmed_update"
BEFORE UPDATE OF "status", "startsAt", "endsAt", "resourceId" ON "Booking"
WHEN NEW."status" IN ('CONFIRMED', 'COMPLETED')
BEGIN
  SELECT RAISE(ABORT, 'booking slot unavailable')
  WHERE EXISTS (
    SELECT 1 FROM "Booking" AS b WHERE b."id" <> OLD."id" AND b."resourceId" = NEW."resourceId"
      AND b."status" IN ('CONFIRMED', 'COMPLETED') AND b."startsAt" < NEW."endsAt" AND b."endsAt" > NEW."startsAt"
  ) OR EXISTS (
    SELECT 1 FROM "AvailabilityBlock" AS a WHERE a."resourceId" = NEW."resourceId" AND a."startsAt" < NEW."endsAt" AND a."endsAt" > NEW."startsAt"
  );
END;

CREATE TRIGGER "AvailabilityBlock_protect_bookings"
BEFORE INSERT ON "AvailabilityBlock"
BEGIN
  SELECT RAISE(ABORT, 'booking slot unavailable')
  WHERE EXISTS (
    SELECT 1 FROM "Booking" AS b WHERE b."resourceId" = NEW."resourceId"
      AND b."status" IN ('CONFIRMED', 'COMPLETED') AND b."startsAt" < NEW."endsAt" AND b."endsAt" > NEW."startsAt"
  );
END;

CREATE TABLE "Order" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "bookingId" TEXT NOT NULL REFERENCES "Booking"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    "totalUzs" INTEGER NOT NULL CHECK ("totalUzs" >= 0),
    "status" TEXT NOT NULL DEFAULT 'UNPAID' CHECK ("status" IN ('UNPAID', 'PAID', 'CANCELLED')),
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
CREATE UNIQUE INDEX "Order_bookingId_key" ON "Order"("bookingId");

CREATE TABLE "Payment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "orderId" TEXT NOT NULL REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    "reference" TEXT NOT NULL,
    "method" TEXT NOT NULL CHECK ("method" IN ('CLICK_DEMO', 'PAYME_DEMO', 'CASH')),
    "status" TEXT NOT NULL CHECK ("status" IN ('SIMULATED_SUCCESS', 'SIMULATED_FAILURE', 'CANCELLED', 'REFUNDED_SIMULATION')),
    "amountUzs" INTEGER NOT NULL CHECK ("amountUzs" >= 0),
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "Payment_reference_key" ON "Payment"("reference");
CREATE INDEX "Payment_orderId_idx" ON "Payment"("orderId");
CREATE UNIQUE INDEX "Payment_one_simulated_success_per_order" ON "Payment"("orderId") WHERE "status" = 'SIMULATED_SUCCESS';

ALTER TABLE "Expense" ADD COLUMN "bookingId" TEXT REFERENCES "Booking"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE UNIQUE INDEX "Expense_bookingId_key" ON "Expense"("bookingId");
ALTER TABLE "Expense" ADD COLUMN "catalogServiceId" TEXT REFERENCES "Service"("id") ON DELETE SET NULL ON UPDATE CASCADE;
