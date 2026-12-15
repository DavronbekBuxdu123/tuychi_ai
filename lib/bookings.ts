import { db } from "./db";
import type { Prisma } from "../generated/prisma/client";
import { availabilityDays, overlaps } from "./booking-core";

export async function slotUnavailable(tx: Prisma.TransactionClient, resourceId: string, startsAt: Date, endsAt: Date) {
  const range = { resourceId, startsAt: { lt: endsAt }, endsAt: { gt: startsAt } };
  const [confirmed, blocked] = await Promise.all([
    tx.booking.count({ where: { ...range, status: { in: ["CONFIRMED", "COMPLETED"] } } }),
    tx.availabilityBlock.count({ where: range }),
  ]);
  return confirmed > 0 || blocked > 0;
}

export async function serviceCalendar(serviceId: string) {
  const days = availabilityDays(new Date());
  const range = { startsAt: { lt: days.at(-1)!.endsAt }, endsAt: { gt: days[0].startsAt } };
  const resources = await db.bookableResource.findMany({
    where: { serviceId, isActive: true }, orderBy: { name: "asc" },
    include: {
      bookings: { where: { ...range, status: { in: ["PENDING", "CONFIRMED", "COMPLETED"] } }, select: { status: true, startsAt: true, endsAt: true } },
      blocks: { where: range, select: { startsAt: true, endsAt: true } },
    },
  });
  return resources.map((resource) => ({
    id: resource.id,
    name: resource.name,
    days: days.map(({ startsAt, endsAt }) => {
      const hits = (entry: { startsAt: Date; endsAt: Date }) => overlaps(startsAt, endsAt, entry.startsAt, entry.endsAt);
      const blocked = resource.blocks.some(hits) || resource.bookings.some((booking) => booking.status !== "PENDING" && hits(booking));
      const pending = resource.bookings.some((booking) => booking.status === "PENDING" && hits(booking));
      return { startsAt, status: blocked ? "BUSY" as const : pending ? "PENDING" as const : "OPEN" as const };
    }),
  }));
}
