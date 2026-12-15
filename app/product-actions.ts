"use server";

import { randomUUID } from "node:crypto";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { checkoutTotal, tariffDefaults } from "../lib/commerce";
import { requireRole } from "../lib/current-user";
import { db } from "../lib/db";
import { financialTransaction } from "../lib/db-transaction";

const fields = z.object({
  name: z.string().trim().min(2).max(120), description: z.string().trim().min(8).max(1600),
  categoryId: z.string().min(1).max(100), priceUzs: z.coerce.number().int().min(0).max(2_147_483_647),
  stock: z.coerce.number().int().min(0).max(100_000),
});

export async function saveProduct(id: string | null, form: FormData) {
  const user = await requireRole("BUSINESS");
  const business = await db.businessProfile.findUnique({ where: { ownerId: user.id } });
  if (business?.status !== "APPROVED") notFound();
  const parsed = fields.safeParse(Object.fromEntries(form));
  if (!parsed.success || !(await db.category.count({ where: { id: parsed.data.categoryId } }))) redirect("/business/products?error=1");

  if (!id) await db.product.create({ data: { ...parsed.data, slug: randomUUID(), businessId: business.id } });
  else if (!(await db.product.updateMany({ where: { id, businessId: business.id }, data: parsed.data })).count) notFound();
  revalidatePath("/business/products");
}

export async function publishProduct(id: string, isPublished: boolean) {
  const user = await requireRole("BUSINESS");
  const updated = await db.product.updateMany({
    where: { id, isSuspended: false, business: { ownerId: user.id, status: "APPROVED" } }, data: { isPublished },
  });
  if (!updated.count) notFound();
  revalidatePath("/business/products");
  revalidatePath("/products");
}

export async function suspendProduct(id: string, isSuspended: boolean) {
  await requireRole("ADMIN");
  await db.product.update({ where: { id }, data: { isSuspended } });
  revalidatePath("/admin/products");
  revalidatePath("/products");
}

export async function cartQuantity(productId: string, form: FormData) {
  const user = await requireRole("CUSTOMER");
  const parsed = z.coerce.number().int().min(0).max(100).safeParse(form.get("quantity"));
  if (!parsed.success) redirect("/dashboard/cart?error=quantity");
  const quantity = parsed.data;
  const key = { userId: user.id, productId };

  if (!quantity) await db.cartItem.deleteMany({ where: key });
  else {
    const product = await db.product.findFirst({
      where: { id: productId, stock: { gte: quantity }, isPublished: true, isSuspended: false, business: { status: "APPROVED" } },
    });
    if (!product) redirect("/dashboard/cart?error=stock");
    await db.cartItem.upsert({ where: { userId_productId: key }, create: { ...key, quantity }, update: { quantity } });
  }
  redirect("/dashboard/cart");
}

export async function checkoutCart(form: FormData) {
  const user = await requireRole("CUSTOMER");
  const parsed = z.object({ method: z.enum(["CLICK_DEMO", "PAYME_DEMO", "CASH"]), confirm: z.literal("yes") }).safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect("/dashboard/cart?error=payment");

  const order = await financialTransaction(async (tx) => {
    const lines = await tx.cartItem.findMany({ where: { userId: user.id }, include: { product: true } });
    if (!lines.length) redirect("/dashboard/cart?error=empty");
    const rate = await tx.platformSetting.findUnique({ where: { key: "marketplaceCommissionBps" } });
    const { total, commission } = checkoutTotal(lines.map((line) => ({ priceUzs: line.product.priceUzs, quantity: line.quantity })), rate?.value ?? tariffDefaults.marketplaceCommissionBps);
    if (!Number.isSafeInteger(total) || total > 2_147_483_647) redirect("/dashboard/cart?error=total");

    for (const line of lines) {
      const update = await tx.product.updateMany({
        where: {
          id: line.productId, stock: { gte: line.quantity }, isPublished: true, isSuspended: false,
          business: { status: "APPROVED" },
        },
        data: { stock: { decrement: line.quantity } },
      });
      if (!update.count) redirect("/dashboard/cart?error=stock");
    }
    const saved = await tx.productOrder.create({
      data: {
        userId: user.id, method: parsed.data.method, totalUzs: total, commissionUzs: commission,
        reference: `DEMO-PROD-${randomUUID()}`,
        items: { create: lines.map((line) => ({ productId: line.productId, name: line.product.name, unitUzs: line.product.priceUzs, quantity: line.quantity })) },
      },
    });
    await tx.cartItem.deleteMany({ where: { userId: user.id, productId: { in: lines.map((line) => line.productId) } } });
    await tx.notification.create({ data: { userId: user.id, title: "Mahsulot buyurtmasi qabul qilindi", body: "Demo to‘lov qayd etildi.", path: "/dashboard/orders" } });
    return saved;
  });
  redirect(`/dashboard/orders?receipt=${order.id}`);
}
