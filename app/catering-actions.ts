"use server";

import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { cateringTotals } from "../lib/catering-core";
import { requireRole } from "../lib/current-user";
import { db } from "../lib/db";
import { eventScope } from "../lib/events";

const shape = z.object({
  design: z.object({
    shape: z.enum(["ROUND", "RECTANGLE"]), seats: z.union([z.literal(6), z.literal(8), z.literal(10), z.literal(12)]),
    cloth: z.enum(["IVORY", "GOLD", "ROSE", "SAGE"]), centerpiece: z.boolean(), rotation: z.number().min(0).max(6.28),
  }),
  guests: z.number().int().min(1).max(10_000),
  budget: z.number().int().min(0).max(2_147_483_647),
  selection: z.array(z.object({ itemId: z.string().min(1).max(100), quantity: z.number().int().min(1).max(100) })).max(60),
});

function parseDesign(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || value.length > 16_000) return null;
  try {
    const parsed = shape.safeParse(JSON.parse(value));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function saveTable(form: FormData) {
  const user = await requireRole("CUSTOMER");
  const name = String(form.get("name") ?? "").trim();
  const eventId = String(form.get("eventId") ?? "").slice(0, 100);
  const configurationId = String(form.get("configurationId") ?? "").slice(0, 100);
  const addToBudget = form.get("addToBudget") === "yes";
  const input = parseDesign(form.get("payload"));
  if (!input || name.length < 2 || name.length > 120 || (addToBudget && !eventId)) redirect("/table-builder?error=invalid");

  const configuration = await db.$transaction(async (tx) => {
    const event = eventId ? await tx.event.findFirst({ where: { id: eventId, ...eventScope(user.id, true) } }) : null;
    if (eventId && (!event || event.guests !== input.guests)) redirect("/table-builder?error=event");
    const selected = new Map(input.selection.map((item) => [item.itemId, item.quantity]));
    const products = await tx.cateringItem.findMany({ where: { id: { in: [...selected.keys()] }, isActive: true, OR: [{ businessId: null }, { business: { status: "APPROVED" } }] } });
    if (products.length !== input.selection.length) redirect("/table-builder?error=items");
    const items = products.map((item) => ({ itemId: item.id, priceUzs: item.priceUzs, quantity: selected.get(item.id)! }));
    const totals = cateringTotals(input.guests, input.design.seats, items, input.budget);
    if (totals.total > 2_147_483_647) redirect("/table-builder?error=total");

    const data = { ...input.design, name, guests: input.guests, budgetUzs: input.budget, totalUzs: totals.total, eventId: event?.id ?? null };
    const existing = configurationId ? await tx.tableConfiguration.findFirst({
      where: { id: configurationId, userId: user.id },
      include: { expense: { select: { id: true, eventId: true } }, requests: { select: { status: true } } },
    }) : null;
    if (configurationId && !existing) notFound();
    if (existing?.requests.some((request) => request.status !== "DECLINED")) redirect(`/table-builder?id=${existing.id}&error=locked`);
    if (existing?.expense && existing.expense.eventId !== event?.id) redirect("/table-builder?error=event");
    const saved = existing
      ? await tx.tableConfiguration.update({ where: { id: existing.id }, data })
      : await tx.tableConfiguration.create({ data: { ...data, userId: user.id } });

    await tx.tableConfigurationItem.deleteMany({ where: { configurationId: saved.id } });
    if (items.length) await tx.tableConfigurationItem.createMany({ data: items.map((item) => ({ ...item, configurationId: saved.id })) });
    if (event && (addToBudget || existing?.expense) && totals.total > 0) {
      const expense = {
        eventId: event.id, label: name, amountUzs: totals.total, category: "Dasturxon",
        status: "PLANNED" as const, source: "CATERING" as const,
      };
      await tx.expense.upsert({
        where: { tableConfigurationId: saved.id },
        create: { ...expense, tableConfigurationId: saved.id }, update: expense,
      });
    } else if (existing?.expense && totals.total === 0) {
      await tx.expense.delete({ where: { id: existing.expense.id } });
    }
    return saved;
  });

  redirect(`/table-builder?id=${configuration.id}`);
}
