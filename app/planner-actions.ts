"use server";

import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "../lib/current-user";
import { db } from "../lib/db";
import { eventScope } from "../lib/events";
import { consumeLimit } from "../lib/login-limit";
import { generatePlan, readPlan } from "../lib/planner";
import { extractEventBrief } from "../lib/planner-core";

const plannerFields = z.object({
  prompt: z.string().trim().max(1500),
  regionId: z.string().max(100), date: z.string().max(10).optional(),
  group: z.string().trim().max(80),
  guests: z.coerce.number().int().min(0).max(100_000),
  budget: z.coerce.number().int().min(0).max(2_147_483_647),
  strategy: z.enum(["ECONOMY", "BALANCED", "PREMIUM"]),
});

export async function createPlan(form: FormData) {
  const user = await requireRole("CUSTOMER");
  const parsed = plannerFields.safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect("/ai-planner?error=invalid");
  const input = parsed.data;
  const regions = await db.region.findMany({ select: { id: true, name: true } });
  const interpreted = extractEventBrief(input.prompt, regions);
  const guests = input.guests || interpreted.guests;
  const budget = input.budget || interpreted.budget;
  if (!guests || guests > 100_000) redirect("/ai-planner?error=guests");
  if (!budget || budget > 2_147_483_647) redirect("/ai-planner?error=budget");
  const region = regions.find((option) => option.id === (input.regionId || interpreted.regionId));
  if (!region) redirect("/ai-planner?error=region");
  if (!(await consumeLimit(`planner:${user.id}`, 12))) redirect("/ai-planner?error=limit");

  const snapshot = await generatePlan({
    prompt: input.prompt, group: input.group || interpreted.group || "Tadbir", date: input.date || interpreted.date, style: interpreted.style, region: region.name, guests, budget, strategy: input.strategy,
  }, region.id);
  const plan = await db.aIPlan.create({
    data: { userId: user.id, regionId: region.id, strategy: input.strategy, snapshot: JSON.stringify(snapshot) },
  });
  redirect(`/ai-planner?plan=${plan.id}`);
}

export async function applyPlan(planId: string, form: FormData) {
  const user = await requireRole("CUSTOMER");
  const eventId = form.get("eventId");
  if (typeof eventId !== "string" || form.get("confirm") !== "yes") redirect(`/ai-planner?plan=${planId}&error=confirm`);

  await db.$transaction(async (tx) => {
    const plan = await tx.aIPlan.findFirst({ where: { id: planId, userId: user.id } });
    const event = await tx.event.findFirst({ where: { id: eventId, ...eventScope(user.id, true) } });
    if (!plan || !event) notFound();
    const snapshot = readPlan(plan.snapshot);
    if (!snapshot || plan.regionId !== event.regionId || snapshot.guestCount !== event.guests) {
      redirect(`/ai-planner?plan=${planId}&error=event`);
    }
    const applied = await tx.aIPlan.updateMany({
      where: { id: plan.id, eventId: null }, data: { eventId: event.id },
    });
    if (!applied.count) redirect(`/ai-planner?plan=${planId}&error=applied`);

    const chosenIds = snapshot.allocation.flatMap((line) => line.choice ? [line.choice.id] : []);
    const validServices = new Set((await tx.service.findMany({
      where: { id: { in: chosenIds }, isPublished: true, isSuspended: false, business: { status: "APPROVED" } },
      select: { id: true },
    })).map((service) => service.id));
    const expenses = snapshot.allocation
      .filter((line) => line.key !== "reserve" && (line.choice?.estimate ?? line.allocated) > 0)
      .map((line) => ({
        eventId: event.id, label: line.choice?.name ?? line.name, category: line.name,
        amountUzs: line.choice?.estimate ?? line.allocated, catalogServiceId: line.choice && validServices.has(line.choice.id) ? line.choice.id : null, status: "PLANNED" as const, source: "AI" as const,
      }));

    if (expenses.length) await tx.expense.createMany({ data: expenses });
    await tx.eventTask.createMany({
      data: snapshot.notes.checklist.map((title) => ({ eventId: event.id, title: title.slice(0, 120), category: "AI reja" })),
    });
  });

  redirect(`/dashboard/events/${eventId}`);
}
