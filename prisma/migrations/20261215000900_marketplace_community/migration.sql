ALTER TABLE "Service" ADD COLUMN "ratingAverage" REAL NOT NULL DEFAULT 0 CHECK ("ratingAverage" BETWEEN 0 AND 5);
ALTER TABLE "Service" ADD COLUMN "ratingCount" INTEGER NOT NULL DEFAULT 0 CHECK ("ratingCount" >= 0);
CREATE INDEX "Service_isPublished_ratingAverage_idx" ON "Service"("isPublished","ratingAverage");

CREATE TABLE "Favorite" (
  "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "serviceId" TEXT NOT NULL REFERENCES "Service"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("userId","serviceId")
);

CREATE TABLE "Review" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "serviceId" TEXT NOT NULL REFERENCES "Service"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "userId" TEXT REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "orderId" TEXT REFERENCES "Order"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "rating" INTEGER NOT NULL CHECK ("rating" BETWEEN 1 AND 5), "comment" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'PENDING' CHECK ("status" IN ('PENDING','APPROVED','REJECTED')),
  "isDemo" BOOLEAN NOT NULL DEFAULT false, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "Review_orderId_key" ON "Review"("orderId");
CREATE INDEX "Review_serviceId_status_idx" ON "Review"("serviceId","status");

CREATE TABLE "Notification" (
  "id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "title" TEXT NOT NULL, "body" TEXT NOT NULL, "path" TEXT, "readAt" DATETIME,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "Notification_userId_createdAt_idx" ON "Notification"("userId","createdAt");

CREATE TABLE "RegionalCustom" (
  "id" TEXT NOT NULL PRIMARY KEY, "slug" TEXT NOT NULL,
  "regionId" TEXT NOT NULL REFERENCES "Region"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "title" TEXT NOT NULL, "ceremony" TEXT NOT NULL, "detail" TEXT NOT NULL, "isDemo" BOOLEAN NOT NULL DEFAULT true
);
CREATE UNIQUE INDEX "RegionalCustom_slug_key" ON "RegionalCustom"("slug");
CREATE INDEX "RegionalCustom_regionId_idx" ON "RegionalCustom"("regionId");

CREATE TABLE "SarpoList" (
  "id" TEXT NOT NULL PRIMARY KEY, "eventId" TEXT NOT NULL REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "SarpoList_eventId_key" ON "SarpoList"("eventId");

CREATE TABLE "SarpoItem" (
  "id" TEXT NOT NULL PRIMARY KEY, "listId" TEXT NOT NULL REFERENCES "SarpoList"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "name" TEXT NOT NULL, "priceUzs" INTEGER NOT NULL CHECK ("priceUzs" >= 0),
  "side" TEXT NOT NULL CHECK ("side" IN ('BRIDE','GROOM','SHARED')),
  "purchased" BOOLEAN NOT NULL DEFAULT false, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "SarpoItem_listId_idx" ON "SarpoItem"("listId");
