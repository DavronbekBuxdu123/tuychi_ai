"use server";

import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "../lib/current-user";
import { financialTransaction } from "../lib/db-transaction";
import { eventScope } from "../lib/events";

export async function sendCateringRequest(configurationId: string, form: FormData) {
  const user = await requireRole("CUSTOMER");
  const businessId = String(form.get("businessId") ?? "");
  if (!businessId || businessId.length > 100) notFound();

  await financialTransaction(async (tx) => {
    const config = await tx.tableConfiguration.findFirst({
      where: { id: configurationId, userId: user.id },
      include: { items: { include: { item: { select: { name: true } } } }, requests: { select: { status: true } } },
    });
    const business = await tx.businessProfile.findFirst({
      where: { id: businessId, status: "APPROVED", ownerId: { not: null }, services: { some: { isPublished: true, isSuspended: false, category: { slug: "catering" } } } },
    });
    if (!config || !business || !config.items.length || config.requests.some((request) => request.status === "ACCEPTED")) notFound();
    const tables = Math.ceil(config.guests / config.seats);
    const snapshot = JSON.stringify({
      name: config.name, guests: config.guests, seats: config.seats, tables, totalUzs: config.totalUzs,
      items: config.items.map((line) => ({ name: line.item.name, perTable: line.quantity, total: tables * line.quantity })),
    });
    await tx.cateringRequest.upsert({
      where: { configurationId_businessId: { configurationId, businessId } },
      create: { configurationId, businessId, snapshot }, update: {},
    });
  });
  redirect(`/table-builder?id=${configurationId}`);
}

const quote = z.object({ totalUzs: z.coerce.number().int().min(1).max(2_147_483_647), note: z.string().trim().max(1000) });

export async function sendCateringQuote(requestId: string, form: FormData) {
  const user = await requireRole("BUSINESS");
  const parsed = quote.safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect("/business/catering?error=quote");
  await financialTransaction(async (tx) => {
    const request = await tx.cateringRequest.findFirst({
      where: { id: requestId, business: { ownerId: user.id, status: "APPROVED" }, status: { in: ["REQUESTED", "QUOTED"] } },
      select: { quoteUzs: true, quoteNote: true, configuration: { select: { id: true, userId: true, name: true } } },
    });
    if (!request) notFound();
    const { totalUzs, note } = parsed.data;
    if (request.quoteUzs === totalUzs && request.quoteNote === note) return;

    const result = await tx.cateringRequest.updateMany({
      where: { id: requestId, status: { in: ["REQUESTED", "QUOTED"] } },
      data: { status: "QUOTED", quoteUzs: totalUzs, quoteNote: note },
    });
    if (!result.count) notFound();
    await tx.notification.create({
      data: {
        userId: request.configuration.userId,
        title: "Katering narx taklifi",
        body: request.configuration.name,
        path: `/table-builder?id=${request.configuration.id}`,
      },
    });
  });
  revalidatePath("/business/catering");
  revalidatePath("/dashboard/notifications");
}

export async function acceptCateringQuote(requestId: string, form: FormData) {
  const user = await requireRole("CUSTOMER");
  if (form.get("confirm") !== "yes") notFound();
  const configurationId = await financialTransaction(async (tx) => {
    const request = await tx.cateringRequest.findFirst({
      where: { id: requestId, status: "QUOTED", configuration: { userId: user.id }, business: { status: "APPROVED" } },
      include: { configuration: { select: { id: true, name: true, eventId: true } } },
    });
    if (!request?.quoteUzs) notFound();
    const config = request.configuration;
    if (config.eventId && !(await tx.event.count({ where: { id: config.eventId, ...eventScope(user.id, true) } }))) notFound();

    const changed = await tx.cateringRequest.updateMany({ where: { id: requestId, status: "QUOTED" }, data: { status: "ACCEPTED" } });
    if (!changed.count) notFound();
    await tx.cateringRequest.updateMany({
      where: { configurationId: config.id, id: { not: requestId }, status: { in: ["REQUESTED", "QUOTED"] } }, data: { status: "DECLINED" },
    });
    await tx.cateringOrder.create({ data: { requestId, totalUzs: request.quoteUzs } });
    if (config.eventId) {
      const expense = { eventId: config.eventId, label: config.name, category: "Katering", amountUzs: request.quoteUzs, status: "COMMITTED" as const, source: "CATERING" as const };
      await tx.expense.upsert({
        where: { tableConfigurationId: config.id }, create: { ...expense, tableConfigurationId: config.id }, update: expense,
      });
    }
    return config.id;
  });
  redirect(`/table-builder?id=${configurationId}`);
}
