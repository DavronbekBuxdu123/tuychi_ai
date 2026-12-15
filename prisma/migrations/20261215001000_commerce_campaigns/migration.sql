CREATE TABLE "Product" (
 "id" TEXT NOT NULL PRIMARY KEY, "slug" TEXT NOT NULL, "name" TEXT NOT NULL, "description" TEXT NOT NULL,
 "categoryId" TEXT NOT NULL REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 "businessId" TEXT NOT NULL REFERENCES "BusinessProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 "priceUzs" INTEGER NOT NULL CHECK ("priceUzs" >= 0), "stock" INTEGER NOT NULL CHECK ("stock" >= 0),
 "isPublished" BOOLEAN NOT NULL DEFAULT false, "isSuspended" BOOLEAN NOT NULL DEFAULT false,
 "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" DATETIME NOT NULL
);
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");
CREATE INDEX "Product_isPublished_categoryId_idx" ON "Product"("isPublished","categoryId");
CREATE INDEX "Product_businessId_idx" ON "Product"("businessId");
CREATE TABLE "ProductImage" (
 "id" TEXT NOT NULL PRIMARY KEY, "productId" TEXT NOT NULL REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "path" TEXT NOT NULL, "alt" TEXT NOT NULL
);
CREATE TABLE "CartItem" (
 "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "productId" TEXT NOT NULL REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "quantity" INTEGER NOT NULL CHECK ("quantity" BETWEEN 1 AND 100), PRIMARY KEY ("userId","productId")
);
CREATE TABLE "ProductOrder" (
 "id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 "totalUzs" INTEGER NOT NULL CHECK ("totalUzs" >= 0), "commissionUzs" INTEGER NOT NULL CHECK ("commissionUzs" >= 0),
 "method" TEXT NOT NULL CHECK ("method" IN ('CLICK_DEMO','PAYME_DEMO','CASH')), "reference" TEXT NOT NULL,
 "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "ProductOrder_reference_key" ON "ProductOrder"("reference");
CREATE INDEX "ProductOrder_userId_createdAt_idx" ON "ProductOrder"("userId","createdAt");
CREATE TABLE "ProductOrderItem" (
 "id" TEXT NOT NULL PRIMARY KEY, "orderId" TEXT NOT NULL REFERENCES "ProductOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 "productId" TEXT NOT NULL REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 "name" TEXT NOT NULL, "unitUzs" INTEGER NOT NULL CHECK ("unitUzs" >= 0), "quantity" INTEGER NOT NULL CHECK ("quantity" BETWEEN 1 AND 100)
);
CREATE INDEX "ProductOrderItem_orderId_idx" ON "ProductOrderItem"("orderId");

CREATE TABLE "Campaign" (
 "id" TEXT NOT NULL PRIMARY KEY, "businessId" TEXT NOT NULL REFERENCES "BusinessProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 "serviceId" TEXT REFERENCES "Service"("id") ON DELETE SET NULL ON UPDATE CASCADE,
 "productId" TEXT REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE,
 "regionId" TEXT REFERENCES "Region"("id") ON DELETE SET NULL ON UPDATE CASCADE,
 "name" TEXT NOT NULL, "format" TEXT NOT NULL CHECK ("format" IN ('BANNER','SPONSORED_SERVICE','SPONSORED_PRODUCT','FEATURED_BUSINESS','PRIORITY_SEARCH')),
 "budgetUzs" INTEGER NOT NULL CHECK ("budgetUzs" > 0), "startsAt" DATETIME NOT NULL, "endsAt" DATETIME NOT NULL,
 "status" TEXT NOT NULL DEFAULT 'PENDING' CHECK ("status" IN ('PENDING','APPROVED','REJECTED','PAUSED')),
 "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CHECK ("endsAt" > "startsAt"),
 CHECK ("serviceId" IS NULL OR "productId" IS NULL)
);
CREATE INDEX "Campaign_status_startsAt_endsAt_idx" ON "Campaign"("status","startsAt","endsAt");

CREATE TABLE "Advertisement" (
 "campaignId" TEXT NOT NULL REFERENCES "Campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "visitKey" TEXT NOT NULL, "type" TEXT NOT NULL CHECK ("type" IN ('IMPRESSION','CLICK')),
 "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY ("campaignId","visitKey","type")
);
CREATE TABLE "PlatformSetting" (
 "key" TEXT NOT NULL PRIMARY KEY, "value" INTEGER NOT NULL CHECK ("value" >= 0), "updatedAt" DATETIME NOT NULL
);
ALTER TABLE "Order" ADD COLUMN "commissionUzs" INTEGER NOT NULL DEFAULT 0 CHECK ("commissionUzs" >= 0);

CREATE TABLE "BusinessSubscription" (
 "businessId" TEXT NOT NULL PRIMARY KEY REFERENCES "BusinessProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "amountUzs" INTEGER NOT NULL CHECK ("amountUzs" >= 0), "startsAt" DATETIME NOT NULL, "endsAt" DATETIME NOT NULL,
 "isActive" BOOLEAN NOT NULL DEFAULT true, CHECK ("endsAt" > "startsAt")
);
