"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "../lib/current-user";
import { db } from "../lib/db";
import { eventScope } from "../lib/events";
import { eventTypes, expenseStatuses, expenseSides, tashkentDate } from "../lib/event-budget";

const newEvent = z.object({
  name: z.string().trim().min(2).max(120),
  type: z.enum(Object.keys(eventTypes) as (keyof typeof eventTypes)[]),
  startsAt: z.string(),
  endsAt: z.string(),
  regionId: z.string().min(1).max(100),
  districtId: z.string().max(100).optional(),
  guests: z.coerce.number().int().min(1).max(100_000),
  budgetUzs: z.coerce.number().int().min(1).max(2_147_483_647),
  style: z.string().trim().max(120).optional(),
  preferences: z.string().trim().max(1000).optional(),
});

const expenseFields = z.object({
  label: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(80),
  amountUzs: z.coerce.number().int().min(1).max(2_147_483_647),
  status: z.enum(Object.keys(expenseStatuses) as (keyof typeof expenseStatuses)[]),
  side: z.enum(Object.keys(expenseSides) as (keyof typeof expenseSides)[]),
});

export async function createEvent(form: FormData) {
  const user = await requireRole("CUSTOMER");
  const parsed = newEvent.safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect("/dashboard/events?error=invalid");
  const { startsAt, endsAt, districtId, ...details } = parsed.data;
  const start = tashkentDate(startsAt);
  const end = tashkentDate(endsAt);
  if (!start || !end || end <= start) redirect("/dashboard/events?error=dates");

  const region = await db.region.findUnique({ where: { id: details.regionId } });
  const district = districtId ? await db.district.findFirst({ where: { id: districtId, regionId: details.regionId } }) : null;
  if (!region || (districtId && !district)) redirect("/dashboard/events?error=region");

  const event = await db.event.create({
    data: { ...details, districtId: district?.id, startsAt: start, endsAt: end, ownerId: user.id },
  });
  redirect(`/dashboard/events/${event.id}`);
}

export async function addExpense(eventId: string, form: FormData) {
  const user = await requireRole("CUSTOMER");
  const parsed = expenseFields.safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect(`/dashboard/events/${eventId}?error=expense`);
  await db.$transaction(async (tx) => {
    const event = await tx.event.findFirst({ where: { id: eventId, ...eventScope(user.id, true) } });
    if (!event) notFound();
    await tx.expense.create({
      data: { ...parsed.data, side: event.type === "WEDDING" ? parsed.data.side : "SHARED", eventId },
    });
  });
  revalidatePath(`/dashboard/events/${eventId}`);
}

export async function deleteExpense(eventId: string, expenseId: string) {
  const user = await requireRole("CUSTOMER");
  const result = await db.expense.deleteMany({
    where: { id: expenseId, eventId, source: "MANUAL", event: eventScope(user.id, true) },
  });
  if (!result.count) notFound();
  revalidatePath(`/dashboard/events/${eventId}`);
}

export async function updateExpense(eventId: string, expenseId: string, form: FormData) {
  const user = await requireRole("CUSTOMER");
  const parsed = expenseFields.safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect(`/dashboard/events/${eventId}?error=expense`);
  await db.$transaction(async (tx) => {
    const event = await tx.event.findFirst({ where: { id: eventId, ...eventScope(user.id, true) } });
    if (!event) notFound();
    const changed = await tx.expense.updateMany({
      where: { id: expenseId, eventId, source: "MANUAL" },
      data: { ...parsed.data, side: event.type === "WEDDING" ? parsed.data.side : "SHARED" },
    });
    if (!changed.count) notFound();
  });
  revalidatePath(`/dashboard/events/${eventId}`);
}
