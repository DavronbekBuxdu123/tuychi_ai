"use server";

import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { currentUser, requireRole } from "../lib/current-user";
import { db } from "../lib/db";
import { eventScope } from "../lib/events";

export async function setFavorite(slug: string, selected: boolean) {
  const user = await requireRole("CUSTOMER");
  const service = await db.service.findUnique({
    where: { slug, isPublished: true, isSuspended: false, business: { status: "APPROVED" } }, select: { id: true },
  });
  if (!service) notFound();
  const key = { userId: user.id, serviceId: service.id };
  if (selected) await db.favorite.upsert({ where: { userId_serviceId: key }, create: key, update: {} });
  else await db.favorite.deleteMany({ where: key });
  revalidatePath(`/services/${slug}`);
  revalidatePath("/dashboard/favorites");
}

export async function reviewService(orderId: string, form: FormData) {
  const user = await requireRole("CUSTOMER");
  const parsed = z.object({ rating: z.coerce.number().int().min(1).max(5), comment: z.string().trim().min(3).max(1100) }).safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect("/dashboard/bookings?error=review");
  const order = await db.order.findFirst({
    where: { id: orderId, status: "PAID", booking: { status: "COMPLETED", event: { ownerId: user.id } } },
    select: { booking: { select: { resource: { select: { serviceId: true } } } } },
  });
  if (!order) notFound();
  await db.review.upsert({
    where: { orderId }, create: { ...parsed.data, serviceId: order.booking.resource.serviceId, userId: user.id, orderId }, update: {},
  });
  revalidatePath("/dashboard/bookings");
}

export async function moderateReview(id: string, status: "APPROVED" | "REJECTED") {
  await requireRole("ADMIN");
  if (status !== "APPROVED" && status !== "REJECTED") notFound();
  const serviceSlug = await db.$transaction(async (tx) => {
    const review = await tx.review.update({ where: { id }, data: { status }, select: { serviceId: true, service: { select: { slug: true } } } });
    const ratings = await tx.review.aggregate({ where: { serviceId: review.serviceId, status: "APPROVED" }, _avg: { rating: true }, _count: true });
    await tx.service.update({ where: { id: review.serviceId }, data: { ratingAverage: ratings._avg.rating ?? 0, ratingCount: ratings._count } });
    return review.service.slug;
  });
  revalidatePath("/admin/reviews");
  revalidatePath(`/services/${serviceSlug}`);
}

export async function markNotification(id: string) {
  const user = await currentUser();
  if (!user) redirect("/login");
  await db.notification.updateMany({ where: { id, userId: user.id, readAt: null }, data: { readAt: new Date() } });
  revalidatePath("/dashboard/notifications");
}

export async function addSarpo(eventId: string, form: FormData) {
  const user = await requireRole("CUSTOMER");
  const parsed = z.object({
    name: z.string().trim().min(2).max(100), priceUzs: z.coerce.number().int().min(0).max(2_147_483_647),
    side: z.enum(["BRIDE", "GROOM", "SHARED"]),
  }).safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect(`/dashboard/events/${eventId}/sarpo?error=1`);
  await db.$transaction(async (tx) => {
    const event = await tx.event.findFirst({ where: { id: eventId, ...eventScope(user.id, true), type: { in: ["WEDDING", "ENGAGEMENT"] } } });
    if (!event) notFound();
    const list = await tx.sarpoList.upsert({ where: { eventId }, create: { eventId }, update: {} });
    await tx.sarpoItem.create({ data: { ...parsed.data, listId: list.id } });
  });
  revalidatePath(`/dashboard/events/${eventId}/sarpo`);
}

export async function markSarpo(eventId: string, id: string, purchased: boolean) {
  const user = await requireRole("CUSTOMER");
  const changed = await db.sarpoItem.updateMany({
    where: { id, list: { eventId, event: eventScope(user.id, true) } }, data: { purchased },
  });
  if (!changed.count) notFound();
  revalidatePath(`/dashboard/events/${eventId}/sarpo`);
}
