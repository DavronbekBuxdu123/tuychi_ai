-- SQLite parity checks. PostgreSQL enum types validate enum columns.
ALTER TABLE "AIPlan" ADD CONSTRAINT "AIPlan_business_check_1" CHECK ("strategy" IN ('ECONOMY', 'BALANCED', 'PREMIUM'));
ALTER TABLE "Advertisement" ADD CONSTRAINT "Advertisement_business_check_1" CHECK ("type" IN ('IMPRESSION','CLICK'));
ALTER TABLE "AvailabilityBlock" ADD CONSTRAINT "AvailabilityBlock_business_check_1" CHECK ("endsAt" > "startsAt");
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_business_check_1" CHECK ("totalUzs" >= 0);
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_business_check_2" CHECK ("status" IN ('PENDING', 'CONFIRMED', 'REJECTED', 'CANCELLED', 'COMPLETED'));
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_business_check_3" CHECK ("endsAt" > "startsAt");
ALTER TABLE "BusinessProfile" ADD CONSTRAINT "BusinessProfile_business_check_1" CHECK ("status" IN ('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'));
ALTER TABLE "BusinessSubscription" ADD CONSTRAINT "BusinessSubscription_business_check_1" CHECK ("amountUzs" >= 0);
ALTER TABLE "BusinessSubscription" ADD CONSTRAINT "BusinessSubscription_business_check_2" CHECK ("endsAt" > "startsAt");
ALTER TABLE "Campaign" ADD CONSTRAINT "Campaign_business_check_1" CHECK ("format" IN ('BANNER','SPONSORED_SERVICE','SPONSORED_PRODUCT','FEATURED_BUSINESS','PRIORITY_SEARCH'));
ALTER TABLE "Campaign" ADD CONSTRAINT "Campaign_business_check_2" CHECK ("budgetUzs" > 0);
ALTER TABLE "Campaign" ADD CONSTRAINT "Campaign_business_check_3" CHECK ("status" IN ('PENDING','APPROVED','REJECTED','PAUSED'));
ALTER TABLE "Campaign" ADD CONSTRAINT "Campaign_business_check_4" CHECK ("endsAt" > "startsAt");
ALTER TABLE "Campaign" ADD CONSTRAINT "Campaign_business_check_5" CHECK ("serviceId" IS NULL OR "productId" IS NULL);
ALTER TABLE "CartItem" ADD CONSTRAINT "CartItem_business_check_1" CHECK ("quantity" BETWEEN 1 AND 100);
ALTER TABLE "CateringItem" ADD CONSTRAINT "CateringItem_business_check_1" CHECK ("priceUzs" >= 0);
ALTER TABLE "CateringItem" ADD CONSTRAINT "CateringItem_business_check_2" CHECK ("serving" > 0);
ALTER TABLE "CateringMenu" ADD CONSTRAINT "CateringMenu_business_check_1" CHECK ("tier" IN ('ECONOMY','STANDARD','PREMIUM'));
ALTER TABLE "CateringMenuItem" ADD CONSTRAINT "CateringMenuItem_business_check_1" CHECK ("quantity" BETWEEN 1 AND 100);
ALTER TABLE "CateringOrder" ADD CONSTRAINT "CateringOrder_business_check_1" CHECK ("totalUzs" > 0);
ALTER TABLE "CateringRequest" ADD CONSTRAINT "CateringRequest_business_check_1" CHECK ("status" IN ('REQUESTED', 'QUOTED', 'ACCEPTED', 'DECLINED'));
ALTER TABLE "CateringRequest" ADD CONSTRAINT "CateringRequest_business_check_2" CHECK ("quoteUzs" > 0);
ALTER TABLE "DigitalInvitation" ADD CONSTRAINT "DigitalInvitation_business_check_1" CHECK ("template" IN ('GOLD', 'FLORAL', 'MINIMAL'));
ALTER TABLE "Event" ADD CONSTRAINT "Event_business_check_1" CHECK ("guests" > 0);
ALTER TABLE "Event" ADD CONSTRAINT "Event_business_check_2" CHECK ("budgetUzs" > 0);
ALTER TABLE "Event" ADD CONSTRAINT "Event_business_check_3" CHECK ("endsAt" > "startsAt");
ALTER TABLE "EventInvitation" ADD CONSTRAINT "EventInvitation_business_check_1" CHECK ("role" IN ('EDITOR', 'VIEWER'));
ALTER TABLE "EventMember" ADD CONSTRAINT "EventMember_business_check_1" CHECK ("role" IN ('EDITOR', 'VIEWER'));
ALTER TABLE "EventTask" ADD CONSTRAINT "EventTask_business_check_1" CHECK ("priority" BETWEEN 1 AND 3);
ALTER TABLE "Expense" ADD CONSTRAINT "Expense_business_check_1" CHECK ("amountUzs" > 0);
ALTER TABLE "Expense" ADD CONSTRAINT "Expense_business_check_2" CHECK ("status" IN ('PLANNED', 'COMMITTED', 'PAID'));
ALTER TABLE "Expense" ADD CONSTRAINT "Expense_business_check_3" CHECK ("side" IN ('SHARED', 'BRIDE', 'GROOM'));
ALTER TABLE "Expense" ADD CONSTRAINT "Expense_business_check_4" CHECK ("source" IN ('MANUAL', 'AI', 'BOOKING', 'CATERING'));
ALTER TABLE "Guest" ADD CONSTRAINT "Guest_business_check_1" CHECK ("rsvp" IN ('PENDING', 'CONFIRMED', 'DECLINED'));
ALTER TABLE "Guest" ADD CONSTRAINT "Guest_business_check_2" CHECK ("plusOnes" BETWEEN 0 AND 15);
ALTER TABLE "Order" ADD CONSTRAINT "Order_business_check_1" CHECK ("totalUzs" >= 0);
ALTER TABLE "Order" ADD CONSTRAINT "Order_business_check_2" CHECK ("status" IN ('UNPAID', 'PAID', 'CANCELLED'));
ALTER TABLE "Order" ADD CONSTRAINT "Order_business_check_3" CHECK ("commissionUzs" >= 0);
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_business_check_1" CHECK ("method" IN ('CLICK_DEMO', 'PAYME_DEMO', 'CASH'));
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_business_check_2" CHECK ("status" IN ('SIMULATED_SUCCESS', 'SIMULATED_FAILURE', 'CANCELLED', 'REFUNDED_SIMULATION'));
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_business_check_3" CHECK ("amountUzs" >= 0);
ALTER TABLE "PlatformSetting" ADD CONSTRAINT "PlatformSetting_business_check_1" CHECK ("value" >= 0);
ALTER TABLE "Product" ADD CONSTRAINT "Product_business_check_1" CHECK ("priceUzs" >= 0);
ALTER TABLE "Product" ADD CONSTRAINT "Product_business_check_2" CHECK ("stock" >= 0);
ALTER TABLE "ProductOrder" ADD CONSTRAINT "ProductOrder_business_check_1" CHECK ("totalUzs" >= 0);
ALTER TABLE "ProductOrder" ADD CONSTRAINT "ProductOrder_business_check_2" CHECK ("commissionUzs" >= 0);
ALTER TABLE "ProductOrder" ADD CONSTRAINT "ProductOrder_business_check_3" CHECK ("method" IN ('CLICK_DEMO','PAYME_DEMO','CASH'));
ALTER TABLE "ProductOrderItem" ADD CONSTRAINT "ProductOrderItem_business_check_1" CHECK ("unitUzs" >= 0);
ALTER TABLE "ProductOrderItem" ADD CONSTRAINT "ProductOrderItem_business_check_2" CHECK ("quantity" BETWEEN 1 AND 100);
ALTER TABLE "RSVP" ADD CONSTRAINT "RSVP_business_check_1" CHECK ("status" IN ('CONFIRMED', 'DECLINED'));
ALTER TABLE "RSVP" ADD CONSTRAINT "RSVP_business_check_2" CHECK ("plusOnes" BETWEEN 0 AND 15);
ALTER TABLE "Review" ADD CONSTRAINT "Review_business_check_1" CHECK ("rating" BETWEEN 1 AND 5);
ALTER TABLE "Review" ADD CONSTRAINT "Review_business_check_2" CHECK ("status" IN ('PENDING','APPROVED','REJECTED'));
ALTER TABLE "SarpoItem" ADD CONSTRAINT "SarpoItem_business_check_1" CHECK ("priceUzs" >= 0);
ALTER TABLE "SarpoItem" ADD CONSTRAINT "SarpoItem_business_check_2" CHECK ("side" IN ('BRIDE','GROOM','SHARED'));
ALTER TABLE "SeatingTable" ADD CONSTRAINT "SeatingTable_business_check_1" CHECK ("capacity" BETWEEN 1 AND 30);
ALTER TABLE "Service" ADD CONSTRAINT "Service_business_check_1" CHECK ("priceUzs" >= 0);
ALTER TABLE "Service" ADD CONSTRAINT "Service_business_check_2" CHECK ("pricingUnit" IN ('PERSON', 'TABLE', 'HOUR', 'DAY', 'ITEM', 'PACKAGE'));
ALTER TABLE "Service" ADD CONSTRAINT "Service_business_check_3" CHECK ("capacity" > 0);
ALTER TABLE "Service" ADD CONSTRAINT "Service_business_check_4" CHECK ("ratingAverage" BETWEEN 0 AND 5);
ALTER TABLE "Service" ADD CONSTRAINT "Service_business_check_5" CHECK ("ratingCount" >= 0);
ALTER TABLE "ServicePackage" ADD CONSTRAINT "ServicePackage_business_check_1" CHECK ("priceUzs" >= 0);
ALTER TABLE "TableConfiguration" ADD CONSTRAINT "TableConfiguration_business_check_1" CHECK ("shape" IN ('ROUND', 'RECTANGLE'));
ALTER TABLE "TableConfiguration" ADD CONSTRAINT "TableConfiguration_business_check_2" CHECK ("seats" IN (6, 8, 10, 12));
ALTER TABLE "TableConfiguration" ADD CONSTRAINT "TableConfiguration_business_check_3" CHECK ("cloth" IN ('IVORY', 'GOLD', 'ROSE', 'SAGE'));
ALTER TABLE "TableConfiguration" ADD CONSTRAINT "TableConfiguration_business_check_4" CHECK ("guests" > 0);
ALTER TABLE "TableConfiguration" ADD CONSTRAINT "TableConfiguration_business_check_5" CHECK ("budgetUzs" >= 0);
ALTER TABLE "TableConfiguration" ADD CONSTRAINT "TableConfiguration_business_check_6" CHECK ("totalUzs" >= 0);
ALTER TABLE "TableConfigurationItem" ADD CONSTRAINT "TableConfigurationItem_business_check_1" CHECK ("quantity" > 0);
ALTER TABLE "TableConfigurationItem" ADD CONSTRAINT "TableConfigurationItem_business_check_2" CHECK ("priceUzs" >= 0);
ALTER TABLE "User" ADD CONSTRAINT "User_business_check_1" CHECK ("role" IN ('CUSTOMER', 'BUSINESS', 'ADMIN'));

-- At most one successful simulation for each order.
CREATE UNIQUE INDEX "Payment_one_simulated_success_per_order"
  ON "Payment" ("orderId") WHERE "status" = 'SIMULATED_SUCCESS';

-- Both tables serialize writes on the same resource, including under concurrent confirmation.
CREATE FUNCTION "protect_booking_slot"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_TABLE_NAME = 'Booking' AND to_jsonb(NEW)->>'status' NOT IN ('CONFIRMED', 'COMPLETED') THEN
    RETURN NEW;
  END IF;

  UPDATE "BookableResource" SET "isActive" = "isActive" WHERE "id" = NEW."resourceId";

  IF EXISTS (
    SELECT 1 FROM "Booking" AS b
    WHERE b."resourceId" = NEW."resourceId"
      AND (TG_TABLE_NAME <> 'Booking' OR b."id" <> NEW."id")
      AND b."status" IN ('CONFIRMED', 'COMPLETED')
      AND b."startsAt" < NEW."endsAt" AND b."endsAt" > NEW."startsAt"
  ) OR (TG_TABLE_NAME = 'Booking' AND EXISTS (
    SELECT 1 FROM "AvailabilityBlock" AS a
    WHERE a."resourceId" = NEW."resourceId"
      AND a."startsAt" < NEW."endsAt" AND a."endsAt" > NEW."startsAt"
  )) THEN
    RAISE EXCEPTION 'booking slot unavailable' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END
$$;

CREATE TRIGGER "Booking_protect_confirmed"
BEFORE INSERT OR UPDATE OF "status", "startsAt", "endsAt", "resourceId" ON "Booking"
FOR EACH ROW EXECUTE FUNCTION "protect_booking_slot"();

CREATE TRIGGER "AvailabilityBlock_protect_bookings"
BEFORE INSERT OR UPDATE OF "startsAt", "endsAt", "resourceId" ON "AvailabilityBlock"
FOR EACH ROW EXECUTE FUNCTION "protect_booking_slot"();

CREATE FUNCTION "protect_seating_capacity"() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  table_capacity integer;
  occupied bigint;
BEGIN
  IF NEW."tableId" IS NULL THEN RETURN NEW; END IF;
  UPDATE "SeatingTable" SET "capacity" = "capacity" WHERE "id" = NEW."tableId" RETURNING "capacity" INTO table_capacity;
  SELECT COALESCE(SUM(1 + g."plusOnes"), 0) INTO occupied
  FROM "Guest" AS g WHERE g."tableId" = NEW."tableId" AND g."id" <> NEW."id";
  IF occupied + 1 + NEW."plusOnes" > table_capacity THEN
    RAISE EXCEPTION 'seating capacity exceeded' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END
$$;

CREATE TRIGGER "Guest_protect_capacity"
BEFORE INSERT OR UPDATE OF "tableId", "plusOnes" ON "Guest"
FOR EACH ROW EXECUTE FUNCTION "protect_seating_capacity"();
