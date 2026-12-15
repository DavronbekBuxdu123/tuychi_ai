CREATE TABLE "CateringRequest" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "configurationId" TEXT NOT NULL REFERENCES "TableConfiguration"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "businessId" TEXT NOT NULL REFERENCES "BusinessProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "snapshot" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'REQUESTED' CHECK ("status" IN ('REQUESTED', 'QUOTED', 'ACCEPTED', 'DECLINED')),
  "quoteUzs" INTEGER CHECK ("quoteUzs" > 0), "quoteNote" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" DATETIME NOT NULL
);
CREATE UNIQUE INDEX "CateringRequest_configurationId_businessId_key" ON "CateringRequest"("configurationId", "businessId");
CREATE INDEX "CateringRequest_businessId_status_idx" ON "CateringRequest"("businessId", "status");
CREATE UNIQUE INDEX "CateringRequest_one_acceptance" ON "CateringRequest"("configurationId") WHERE "status" = 'ACCEPTED';

CREATE TABLE "CateringOrder" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "requestId" TEXT NOT NULL REFERENCES "CateringRequest"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "totalUzs" INTEGER NOT NULL CHECK ("totalUzs" > 0),
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "CateringOrder_requestId_key" ON "CateringOrder"("requestId");
