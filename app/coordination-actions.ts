"use server";

import { createHash, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { guestGroups, normalizedGuestName, publicInvitationPath } from "../lib/coordination";
import { requireRole } from "../lib/current-user";
import { db } from "../lib/db";
import { eventScope } from "../lib/events";
import { tashkentDate } from "../lib/event-budget";
import { readPhoto } from "../lib/upload";
import { consumeLimit } from "../lib/login-limit";
import type { Prisma } from "../generated/prisma/client";

const coordinationPath = (id: string) => `/dashboard/events/${id}/coordination`;
const tightText = (min: number, max: number) => z.string().trim().min(min).max(max);

async function editableEvent(tx: Prisma.TransactionClient, eventId: string, userId: string) {
  const event = await tx.event.findFirst({ where: { id: eventId, ...eventScope(userId, true) } });
  if (!event) notFound();
  return event;
}

export async function saveTask(eventId: string, taskId: string | null, form: FormData) {
  const user = await requireRole("CUSTOMER");
  const parsed = z.object({
    title: tightText(2, 120), description: tightText(0, 600), category: tightText(2, 70),
    due: z.string(), priority: z.coerce.number().int().min(1).max(3), assigneeId: tightText(0, 100),
  }).safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect(`${coordinationPath(eventId)}?error=task`);
  const { due, assigneeId, ...fields } = parsed.data;
  const dueAt = due ? tashkentDate(due) : null;
  if (due && !dueAt) redirect(`${coordinationPath(eventId)}?error=task`);
  const done = form.get("done") === "yes";

  await db.$transaction(async (tx) => {
    const event = await editableEvent(tx, eventId, user.id);
    if (assigneeId && event.ownerId !== assigneeId && !(await tx.eventMember.count({ where: { eventId, userId: assigneeId } }))) notFound();
    const data = { ...fields, dueAt, assigneeId: assigneeId || null, done };
    if (!taskId) {
      await tx.eventTask.create({ data: { ...data, eventId } });
      if (dueAt && assigneeId) await tx.notification.create({ data: {
        userId: assigneeId, title: "Yangi vazifa va muddat", body: fields.title, path: coordinationPath(eventId),
      } });
    }
    else if (!(await tx.eventTask.updateMany({ where: { id: taskId, eventId }, data })).count) notFound();
  });
  revalidatePath(coordinationPath(eventId));
}

export async function saveTimeline(eventId: string, entryId: string | null, form: FormData) {
  const user = await requireRole("CUSTOMER");
  const parsed = z.object({ title: tightText(2, 120), notes: tightText(0, 600), startsAt: z.string() }).safeParse(Object.fromEntries(form));
  const startsAt = parsed.success ? tashkentDate(parsed.data.startsAt) : null;
  if (!parsed.success || !startsAt) redirect(`${coordinationPath(eventId)}?error=timeline`);

  await db.$transaction(async (tx) => {
    const event = await editableEvent(tx, eventId, user.id);
    if (startsAt < event.startsAt || startsAt > event.endsAt) redirect(`${coordinationPath(eventId)}?error=timeline`);
    const data = { title: parsed.data.title, notes: parsed.data.notes, startsAt };
    if (!entryId) await tx.eventTimelineItem.create({ data: { ...data, eventId } });
    else if (!(await tx.eventTimelineItem.updateMany({ where: { id: entryId, eventId }, data })).count) notFound();
  });
  revalidatePath(coordinationPath(eventId));
}

export async function createSeatingTable(eventId: string, form: FormData) {
  const user = await requireRole("CUSTOMER");
  const parsed = z.object({ label: tightText(1, 60), capacity: z.coerce.number().int().min(1).max(30) }).safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect(`${coordinationPath(eventId)}?error=table`);
  await db.$transaction(async (tx) => {
    await editableEvent(tx, eventId, user.id);
    const { label, capacity } = parsed.data;
    await tx.seatingTable.upsert({ where: { eventId_label: { eventId, label } }, create: { eventId, label, capacity }, update: {} });
  });
  revalidatePath(coordinationPath(eventId));
}

export async function saveGuest(eventId: string, guestId: string | null, form: FormData) {
  const user = await requireRole("CUSTOMER");
  const parsed = z.object({
    name: tightText(2, 120), contact: tightText(0, 150), groupName: z.enum(guestGroups),
    rsvp: z.enum(["PENDING", "CONFIRMED", "DECLINED"]), plusOnes: z.coerce.number().int().min(0).max(15),
    notes: tightText(0, 600), tableId: tightText(0, 100),
  }).safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect(`${coordinationPath(eventId)}?error=guest`);

  try {
    await db.$transaction(async (tx) => {
      await editableEvent(tx, eventId, user.id);
      const { tableId, ...fields } = parsed.data;
      if (tableId && !(await tx.seatingTable.count({ where: { id: tableId, eventId } }))) notFound();
      const data = { ...fields, tableId: tableId || null, invited: form.get("invited") === "yes" };
      if (!guestId) await tx.guest.create({ data: { ...data, eventId } });
      else if (!(await tx.guest.updateMany({ where: { id: guestId, eventId }, data })).count) notFound();
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes("seating capacity exceeded")) redirect(`${coordinationPath(eventId)}?error=capacity`);
    throw error;
  }
  revalidatePath(coordinationPath(eventId));
}

export async function saveInvitation(eventId: string, form: FormData) {
  const user = await requireRole("CUSTOMER");
  const parsed = z.object({
    title: tightText(2, 100), hosts: tightText(2, 130), address: tightText(3, 240), message: tightText(2, 800),
    template: z.enum(["GOLD", "FLORAL", "MINIMAL"]), accent: z.string().regex(/^#[a-f\d]{6}$/i), startsAt: z.string(),
  }).safeParse(Object.fromEntries(form));
  const startsAt = parsed.success ? tashkentDate(parsed.data.startsAt) : null;
  if (!parsed.success || !startsAt) redirect(`${coordinationPath(eventId)}?error=invitation`);
  const { title, hosts, address, message, template, accent } = parsed.data;
  let photo;
  try {
    photo = await readPhoto(form.get("cover"));
  } catch {
    redirect(`${coordinationPath(eventId)}?error=invitation`);
  }
  const data = { title, hosts, address, message, template, accent, startsAt, isPublic: form.get("isPublic") === "yes" };

  await db.$transaction(async (tx) => {
    await editableEvent(tx, eventId, user.id);
    const cover = photo ? await tx.mediaAsset.create({ data: { ...photo, ownerId: user.id }, select: { id: true } }) : null;
    await tx.digitalInvitation.upsert({
      where: { eventId }, create: { ...data, eventId, token: randomBytes(24).toString("base64url"), coverId: cover?.id }, update: { ...data, ...(cover ? { coverId: cover.id } : {}) },
    });
  });
  revalidatePath(coordinationPath(eventId));
}

export async function submitRsvp(token: string, form: FormData) {
  if (!/^[\w-]{32}$/.test(token)) notFound();
  const parsed = z.object({
    name: tightText(2, 120), status: z.enum(["CONFIRMED", "DECLINED"]), plusOnes: z.coerce.number().int().min(0).max(15),
  }).safeParse(Object.fromEntries(form));
  const path = publicInvitationPath(token);
  if (!parsed.success) redirect(`${path}?reply=invalid`);
  if (!(await consumeLimit(`rsvp:${token}`, 100))) redirect(`${path}?reply=limit`);
  const { name, status, plusOnes } = parsed.data;
  try {
    await db.$transaction(async (tx) => {
      const invitation = await tx.digitalInvitation.findUnique({ where: { token, isPublic: true }, select: { id: true, startsAt: true } });
      if (!invitation || invitation.startsAt < new Date()) notFound();
      await tx.rSVP.create({
        data: { invitationId: invitation.id, name, nameKey: normalizedGuestName(name), status, plusOnes: status === "CONFIRMED" ? plusOnes : 0 },
      });
    });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "P2002") redirect(`${path}?reply=exists`);
    throw error;
  }
  redirect(`${path}?reply=saved`);
}

export async function inviteEventMember(eventId: string, form: FormData) {
  const user = await requireRole("CUSTOMER");
  const parsed = z.object({ email: z.string().trim().toLowerCase().email().max(254), role: z.enum(["EDITOR", "VIEWER"]) }).safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect(`${coordinationPath(eventId)}?error=team`);
  const event = await db.event.findFirst({ where: { id: eventId, ownerId: user.id } });
  if (!event) notFound();
  const token = randomBytes(24).toString("base64url");
  await db.eventInvitation.create({
    data: { eventId, ...parsed.data, tokenHash: digest(token), expiresAt: new Date(Date.now() + 7 * 86_400_000) },
  });
  redirect(`${coordinationPath(eventId)}?team=${token}`);
}

function digest(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function joinEvent(token: string) {
  const user = await requireRole("CUSTOMER");
  if (!/^[\w-]{32}$/.test(token)) notFound();
  const id = await db.$transaction(async (tx) => {
    const invitation = await tx.eventInvitation.findUnique({ where: { tokenHash: digest(token) } });
    if (!invitation || invitation.usedAt || invitation.email !== user.email || invitation.expiresAt < new Date()) notFound();
    const changed = await tx.eventInvitation.updateMany({ where: { id: invitation.id, usedAt: null }, data: { usedAt: new Date() } });
    if (!changed.count) notFound();
    await tx.eventMember.upsert({
      where: { eventId_userId: { eventId: invitation.eventId, userId: user.id } },
      create: { eventId: invitation.eventId, userId: user.id, role: invitation.role }, update: {},
    });
    return invitation.eventId;
  });
  redirect(coordinationPath(id));
}
