"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "../lib/current-user";
import { db } from "../lib/db";
import { tashkentDate } from "../lib/event-budget";

export async function businessStatus(id: string, status: "APPROVED" | "REJECTED" | "SUSPENDED") {
  await requireRole("ADMIN");
  if (!["APPROVED", "REJECTED", "SUSPENDED"].includes(status)) notFound();
  await db.$transaction(async (tx) => {
    const business = await tx.businessProfile.update({ where: { id }, data: { status } });
    if (business.ownerId) await tx.notification.create({ data: {
      userId: business.ownerId, title: "Hamkor hisobi",
      body: status === "APPROVED" ? "Hisob tasdiqlandi." : status === "REJECTED" ? "Ariza rad etildi." : "Hisob vaqtincha to‘xtatildi.",
      path: "/business",
    } });
  });
  revalidatePath("/admin");
  revalidatePath("/services");
}

export async function userActivity(id: string, active: boolean) {
  const admin = await requireRole("ADMIN");
  if (id === admin.id || typeof active !== "boolean") notFound();
  const update = await db.user.updateMany({ where: { id, role: { not: "ADMIN" } }, data: { isActive: active } });
  if (!update.count) notFound();
  revalidatePath("/admin");
}

const serviceFields = z.object({
  name: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(2000),
  priceUzs: z.coerce.number().int().min(0).max(2_147_483_647),
  pricingUnit: z.enum(["PERSON", "TABLE", "HOUR", "DAY", "ITEM", "PACKAGE"]),
  capacity: z.coerce.number().int().min(0).max(100_000),
  categoryId: z.string().min(1).max(100),
  districtId: z.string().min(1).max(100),
});

export async function saveService(id: string | null, form: FormData) {
  const user = await requireRole("BUSINESS");
  const business = await db.businessProfile.findUnique({ where: { ownerId: user.id } });
  if (business?.status !== "APPROVED") notFound();

  const parsed = serviceFields.safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect("/business/services?error=service");
  const { capacity, ...fields } = parsed.data;
  const data = { ...fields, capacity: capacity || null };
  const [category, district] = await Promise.all([
    db.category.count({ where: { id: data.categoryId } }), db.district.count({ where: { id: data.districtId } }),
  ]);
  if (!category || !district) redirect("/business/services?error=service");
  if (id) {
    const changed = await db.service.updateMany({ where: { id, businessId: business.id }, data });
    if (!changed.count) notFound();
  } else {
    await db.service.create({
      data: { ...data, businessId: business.id, slug: randomUUID(), resources: { create: { name: "Asosiy xizmat" } } },
    });
  }

  revalidatePath("/business/services");
}

export async function setServicePublished(id: string, published: boolean) {
  const user = await requireRole("BUSINESS");
  const changed = await db.service.updateMany({
    where: { id, business: { ownerId: user.id, status: "APPROVED" } }, data: { isPublished: published },
  });
  if (!changed.count) notFound();
  revalidatePath("/business/services");
  revalidatePath("/services");
}

export async function blockAvailability(form: FormData) {
  const user = await requireRole("BUSINESS");
  const resourceId = String(form.get("resourceId") ?? "");
  const startsAt = tashkentDate(String(form.get("startsAt") ?? ""));
  const endsAt = tashkentDate(String(form.get("endsAt") ?? ""));
  if (!startsAt || !endsAt || startsAt <= new Date() || endsAt <= startsAt) redirect("/business/calendar?error=dates");
  const resource = await db.bookableResource.findFirst({
    where: { id: resourceId, isActive: true, service: { business: { ownerId: user.id, status: "APPROVED" } } },
  });
  if (!resource) notFound();
  try {
    await db.availabilityBlock.create({ data: { resourceId, startsAt, endsAt } });
  } catch (error) {
    if (error instanceof Error && error.message.includes("booking slot unavailable")) redirect("/business/calendar?error=booked");
    throw error;
  }
  revalidatePath("/business/calendar");
}

export async function removeAvailabilityBlock(id: string) {
  const user = await requireRole("BUSINESS");
  const result = await db.availabilityBlock.deleteMany({
    where: { id, resource: { service: { business: { ownerId: user.id, status: "APPROVED" } } } },
  });
  if (!result.count) notFound();
  revalidatePath("/business/calendar");
}
