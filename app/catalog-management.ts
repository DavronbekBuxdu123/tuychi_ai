"use server";

import { randomUUID } from "node:crypto";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "../lib/current-user";
import { db } from "../lib/db";
import { readPhoto } from "../lib/upload";

const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const uzs = z.coerce.number().int().min(0).max(2_147_483_647);

async function activeBusiness() {
  const user = await requireRole("BUSINESS");
  const business = await db.businessProfile.findUnique({ where: { ownerId: user.id, status: "APPROVED" } });
  if (!business) notFound();
  return { user, business };
}

export async function saveBusinessProfile(form: FormData) {
  const user = await requireRole("BUSINESS");
  const parsed = z.object({ name: text(2, 120), description: text(0, 1000), contact: text(0, 120) }).safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect("/business/profile?error=1");
  const result = await db.businessProfile.updateMany({ where: { ownerId: user.id }, data: parsed.data });
  if (!result.count) notFound();
  revalidatePath("/business/profile");
}

export async function addCatalogPhoto(entity: "service" | "product", id: string, form: FormData) {
  const { user, business } = await activeBusiness();
  if (entity !== "service" && entity !== "product") notFound();
  const alt = text(2, 120).safeParse(form.get("alt"));
  if (!alt.success) redirect(`/business/${entity}s?error=photo`);
  const photo = await readPhoto(form.get("photo")).catch(() => null);
  if (!photo) redirect(`/business/${entity}s?error=photo`);

  await db.$transaction(async (tx) => {
    const owned = entity === "service" ? await tx.service.count({ where: { id, businessId: business.id } }) : await tx.product.count({ where: { id, businessId: business.id } });
    if (!owned) notFound();
    const count = entity === "service" ? await tx.serviceImage.count({ where: { serviceId: id } }) : await tx.productImage.count({ where: { productId: id } });
    if (count >= 6) redirect(`/business/${entity}s?error=photo`);
    const asset = await tx.mediaAsset.create({ data: { ...photo, ownerId: user.id } });
    const fields = { assetId: asset.id, path: `/api/media/${asset.id}`, alt: alt.data };
    if (entity === "service") await tx.serviceImage.create({ data: { ...fields, serviceId: id } });
    else await tx.productImage.create({ data: { ...fields, productId: id } });
  });
  revalidatePath(`/business/${entity}s`);
}

export async function saveServicePackage(serviceId: string, form: FormData) {
  const { business } = await activeBusiness();
  const parsed = z.object({ name: text(2, 100), description: text(3, 500), priceUzs: uzs }).safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect("/business/services?error=package");
  if (!(await db.service.count({ where: { id: serviceId, businessId: business.id } }))) notFound();
  const { name } = parsed.data;
  await db.servicePackage.upsert({
    where: { serviceId_name: { serviceId, name } }, create: { ...parsed.data, serviceId }, update: parsed.data,
  });
  revalidatePath("/business/services");
}

export async function createFood(form: FormData) {
  const { business } = await activeBusiness();
  const parsed = z.object({
    name: text(2, 100), category: text(2, 60), priceUzs: uzs,
    serving: z.coerce.number().int().min(1).max(100),
    visual: z.enum(["BOWL", "PLATE", "FRUIT", "DRINK", "DESSERT"]),
  }).safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect("/business/menus?error=food");
  await db.cateringItem.create({ data: { ...parsed.data, slug: randomUUID(), businessId: business.id } });
  revalidatePath("/business/menus");
}

export async function saveCateringMenu(form: FormData) {
  const { business } = await activeBusiness();
  const parsed = z.object({ name: text(2, 110), tier: z.enum(["ECONOMY", "STANDARD", "PREMIUM"]) }).safeParse(Object.fromEntries(form));
  const productIds = [...new Set(form.getAll("item").filter((item): item is string => typeof item === "string" && item.length <= 100))].slice(0, 25);
  if (!parsed.success || !productIds.length) redirect("/business/menus?error=menu");
  const { name, tier } = parsed.data;

  await db.$transaction(async (tx) => {
    const products = await tx.cateringItem.count({
      where: { id: { in: productIds }, isActive: true, OR: [{ businessId: null }, { businessId: business.id }] },
    });
    if (products !== productIds.length) notFound();
    const menu = await tx.cateringMenu.upsert({
      where: { businessId_name: { businessId: business.id, name } },
      create: { name, tier, businessId: business.id }, update: { tier },
    });
    await tx.cateringMenuItem.deleteMany({ where: { menuId: menu.id } });
    await tx.cateringMenuItem.createMany({ data: productIds.map((itemId) => ({ menuId: menu.id, itemId, quantity: 1 })) });
  });
  revalidatePath("/business/menus");
}

export async function saveCatalogNode(kind: "region" | "district" | "category", form: FormData) {
  await requireRole("ADMIN");
  const parsed = z.object({ name: text(2, 100), slug: text(2, 70).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), parentId: text(0, 100).optional() }).safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect("/admin/categories?error=1");
  const { name, slug, parentId } = parsed.data;
  if (kind === "region") await db.region.upsert({ where: { slug }, create: { slug, name }, update: { name } });
  else if (kind === "category") {
    if (parentId && !(await db.category.count({ where: { id: parentId, slug: { not: slug }, parentId: null } }))) notFound();
    await db.category.upsert({ where: { slug }, create: { slug, name, parentId: parentId || null }, update: { name } });
  } else if (kind === "district" && parentId) {
    if (!(await db.region.count({ where: { id: parentId } }))) notFound();
    await db.district.upsert({ where: { regionId_slug: { regionId: parentId, slug } }, create: { regionId: parentId, slug, name }, update: { name } });
  } else notFound();

  revalidatePath("/admin/categories");
  revalidatePath("/admin/regions");
}

export async function moderateService(serviceId: string, isSuspended: boolean) {
  await requireRole("ADMIN");
  const result = await db.service.update({ where: { id: serviceId }, data: { isSuspended }, select: { slug: true } });
  revalidatePath("/admin/services");
  revalidatePath(`/services/${result.slug}`);
}

export async function addResource(serviceId: string, form: FormData) {
  const { business } = await activeBusiness();
  const parsed = text(2, 80).safeParse(form.get("name"));
  if (!parsed.success) redirect("/business/services?error=resource");
  if (!(await db.service.count({ where: { id: serviceId, businessId: business.id, isSuspended: false } }))) notFound();
  if (await db.bookableResource.count({ where: { serviceId } }) >= 30) redirect("/business/services?error=resource");
  await db.bookableResource.upsert({
    where: { serviceId_name: { serviceId, name: parsed.data } },
    create: { serviceId, name: parsed.data }, update: {},
  });
  revalidatePath("/business/services");
}
