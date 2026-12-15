"use server";

import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { campaignFormats, tariffDefaults } from "../lib/commerce";
import { requireRole } from "../lib/current-user";
import { db } from "../lib/db";
import { tashkentDate } from "../lib/event-budget";

const campaignFields = z.object({
  name: z.string().trim().min(2).max(110),
  format: z.enum(Object.keys(campaignFormats) as (keyof typeof campaignFormats)[]),
  budgetUzs: z.coerce.number().int().min(1).max(2_147_483_647),
  regionId: z.string().max(100), target: z.string().max(110), start: z.string(), end: z.string(),
});

export async function createCampaign(form: FormData) {
  const user = await requireRole("BUSINESS");
  const parsed = campaignFields.safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect("/business/advertising?error=invalid");
  const input = parsed.data;
  const startsAt = tashkentDate(input.start);
  const endsAt = tashkentDate(input.end);
  if (!startsAt || !endsAt || endsAt <= startsAt || endsAt <= new Date()) redirect("/business/advertising?error=dates");

  const vendor = await db.businessProfile.findUnique({ where: { ownerId: user.id, status: "APPROVED" } });
  if (!vendor) notFound();
  const [kind, id] = input.target.split(":");
  if ((input.format === "SPONSORED_PRODUCT" && kind !== "product")
    || ((input.format === "SPONSORED_SERVICE" || input.format === "PRIORITY_SEARCH") && kind !== "service")) redirect("/business/advertising?error=target");
  const service = kind === "service" && id ? await db.service.findUnique({ where: { id, businessId: vendor.id, isPublished: true, isSuspended: false } }) : null;
  const product = kind === "product" && id ? await db.product.findUnique({ where: { id, businessId: vendor.id, isPublished: true, isSuspended: false } }) : null;
  if (input.target && !service && !product) redirect("/business/advertising?error=target");
  const region = input.regionId ? await db.region.findUnique({ where: { id: input.regionId } }) : null;
  if (input.regionId && !region) redirect("/business/advertising?error=region");

  await db.campaign.create({ data: {
    name: input.name, format: input.format, budgetUzs: input.budgetUzs, startsAt, endsAt,
    regionId: region?.id, serviceId: service?.id, productId: product?.id, businessId: vendor.id,
  } });
  revalidatePath("/business/advertising");
}

export async function moderateCampaign(id: string, status: "APPROVED" | "REJECTED") {
  await requireRole("ADMIN");
  if (status !== "APPROVED" && status !== "REJECTED") notFound();
  await db.$transaction(async (tx) => {
    const campaign = await tx.campaign.update({
      where: { id }, data: { status }, include: { business: { select: { ownerId: true } } },
    });
    if (campaign.business.ownerId) await tx.notification.create({ data: {
      userId: campaign.business.ownerId, title: "Reklama holati",
      body: campaign.name + (status === "APPROVED" ? " tasdiqlandi." : " rad etildi."), path: "/business/advertising",
    } });
  });
  revalidatePath("/admin/advertising");
}

export async function pauseCampaign(id: string) {
  const user = await requireRole("BUSINESS");
  const result = await db.campaign.updateMany({ where: { id, business: { ownerId: user.id } }, data: { status: "PAUSED" } });
  if (!result.count) notFound();
  revalidatePath("/business/advertising");
}

export async function saveTariffs(form: FormData) {
  await requireRole("ADMIN");
  const input = Object.keys(tariffDefaults).map((key) => [
    key, z.coerce.number().int().min(0).max(key.endsWith("Bps") ? 10_000 : 2_147_483_647).safeParse(form.get(key)),
  ] as const);
  if (input.some(([, value]) => !value.success)) redirect("/admin/settings?error=1");
  await db.$transaction(input.flatMap(([key, value]) => value.success ? [db.platformSetting.upsert({
    where: { key }, create: { key, value: value.data }, update: { value: value.data },
  })] : []));
  revalidatePath("/admin/settings");
}

export async function activateSubscription(form: FormData) {
  const user = await requireRole("BUSINESS");
  if (form.get("confirm") !== "yes") redirect("/business/settings");
  const vendor = await db.businessProfile.findUnique({ where: { ownerId: user.id, status: "APPROVED" } });
  if (!vendor) notFound();

  await db.$transaction(async (tx) => {
    const existing = await tx.businessSubscription.findUnique({ where: { businessId: vendor.id } });
    const now = new Date();
    if (existing?.isActive && existing.endsAt > now) return;
    const price = await tx.platformSetting.findUnique({ where: { key: "monthlySubscriptionUzs" } });
    const amountUzs = price?.value ?? tariffDefaults.monthlySubscriptionUzs;
    const updates = { amountUzs, startsAt: now, endsAt: new Date(now.getTime() + 30 * 86_400_000), isActive: true };
    await tx.businessSubscription.upsert({ where: { businessId: vendor.id }, create: { ...updates, businessId: vendor.id }, update: updates });
  });
  revalidatePath("/business/settings");
}

export async function pauseSubscription() {
  const user = await requireRole("BUSINESS");
  await db.businessSubscription.updateMany({ where: { business: { ownerId: user.id } }, data: { isActive: false } });
  revalidatePath("/business/settings");
}
