import type { Prisma } from "../generated/prisma/client";
import { db } from "./db";

export function eventScope(userId: string, write = false): Prisma.EventWhereInput {
  return {
    OR: [
      { ownerId: userId },
      { members: { some: { userId, ...(write ? { role: "EDITOR" } : {}) } } },
    ],
  };
}

export async function listEvents(userId: string) {
  return db.event.findMany({
    where: eventScope(userId), orderBy: { startsAt: "asc" },
    include: { region: { select: { name: true } } },
  });
}

export async function eventDetails(eventId: string, userId: string) {
  return db.event.findFirst({
    where: { id: eventId, ...eventScope(userId) },
    include: {
      region: { select: { name: true } },
      district: { select: { name: true } },
      members: { where: { userId }, select: { role: true } },
      expenses: { orderBy: { createdAt: "desc" } },
    },
  });
}
