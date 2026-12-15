CREATE TABLE "CateringItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "priceUzs" INTEGER NOT NULL CHECK ("priceUzs" >= 0),
    "serving" INTEGER NOT NULL CHECK ("serving" > 0),
    "visual" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true
);
CREATE UNIQUE INDEX "CateringItem_slug_key" ON "CateringItem"("slug");

CREATE TABLE "TableConfiguration" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    "eventId" TEXT REFERENCES "Event"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    "shape" TEXT NOT NULL CHECK ("shape" IN ('ROUND', 'RECTANGLE')),
    "seats" INTEGER NOT NULL CHECK ("seats" IN (6, 8, 10, 12)),
    "cloth" TEXT NOT NULL CHECK ("cloth" IN ('IVORY', 'GOLD', 'ROSE', 'SAGE')),
    "centerpiece" BOOLEAN NOT NULL DEFAULT true,
    "rotation" REAL NOT NULL DEFAULT 0,
    "guests" INTEGER NOT NULL CHECK ("guests" > 0),
    "budgetUzs" INTEGER NOT NULL CHECK ("budgetUzs" >= 0),
    "totalUzs" INTEGER NOT NULL CHECK ("totalUzs" >= 0),
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
CREATE INDEX "TableConfiguration_userId_updatedAt_idx" ON "TableConfiguration"("userId", "updatedAt");

CREATE TABLE "TableConfigurationItem" (
    "configurationId" TEXT NOT NULL REFERENCES "TableConfiguration"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "itemId" TEXT NOT NULL REFERENCES "CateringItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    "quantity" INTEGER NOT NULL CHECK ("quantity" > 0),
    "priceUzs" INTEGER NOT NULL CHECK ("priceUzs" >= 0),
    PRIMARY KEY ("configurationId", "itemId")
);

ALTER TABLE "Expense" ADD COLUMN "tableConfigurationId" TEXT REFERENCES "TableConfiguration"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE UNIQUE INDEX "Expense_tableConfigurationId_key" ON "Expense"("tableConfigurationId");
