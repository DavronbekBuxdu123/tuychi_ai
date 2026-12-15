"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { bookingTotal } from "../lib/booking-core";
import { slotUnavailable } from "../lib/bookings";
import { requireRole } from "../lib/current-user";
import { checkoutTotal, tariffDefaults } from "../lib/commerce";
import { db } from "../lib/db";
import { financialTransaction } from "../lib/db-transaction";
import { tashkentDate } from "../lib/event-budget";
import { eventScope } from "../lib/events";

const bookingFields = z.object({
  resourceId: z.string().min(1).max(100), eventId: z.string().min(1).max(100),
  startsAt: z.string(), endsAt: z.string(),
});

class UnavailableSlot extends Error {}

export async function requestBooking(slug: string, form: FormData) {
  const user = await requireRole("CUSTOMER");
  const parsed = bookingFields.safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect(`/services/${slug}?error=booking`);
  const { resourceId, eventId } = parsed.data;
  const startsAt = tashkentDate(parsed.data.startsAt);
  const endsAt = tashkentDate(parsed.data.endsAt);
  if (!startsAt || !endsAt || startsAt <= new Date() || endsAt <= startsAt) redirect(`/services/${slug}?error=dates`);

  try {
    await financialTransaction(async (tx) => {
      const [event, resource] = await Promise.all([
        tx.event.findFirst({ where: { id: eventId, ...eventScope(user.id, true) } }),
        tx.bookableResource.findFirst({
          where: { id: resourceId, isActive: true, service: { slug, isPublished: true, isSuspended: false, business: { status: "APPROVED" } } },
          include: { service: { include: { business: { select: { ownerId: true } } } } },
        }),
      ]);
      if (!event || !resource) notFound();
      if (resource.service.capacity && resource.service.capacity < event.guests) redirect(`/services/${slug}?error=capacity`);
      if (await slotUnavailable(tx, resource.id, startsAt, endsAt)) throw new UnavailableSlot();
      const totalUzs = bookingTotal(resource.service.priceUzs, resource.service.pricingUnit, event.guests, startsAt, endsAt);
      if (!Number.isSafeInteger(totalUzs) || totalUzs > 2_147_483_647) redirect(`/services/${slug}?error=price`);
      await tx.booking.create({ data: { eventId, resourceId, startsAt, endsAt, totalUzs } });
      if (resource.service.business.ownerId) await tx.notification.create({
        data: { userId: resource.service.business.ownerId, title: "Yangi bron", body: resource.service.name, path: "/business/bookings" },
      });
    });
  } catch (error) {
    if (error instanceof UnavailableSlot) redirect(`/services/${slug}?error=unavailable`);
    throw error;
  }
  redirect("/dashboard/bookings");
}

export async function reviewBooking(bookingId: string, decision: "CONFIRMED" | "REJECTED") {
  const user = await requireRole("BUSINESS");
  if (decision !== "CONFIRMED" && decision !== "REJECTED") notFound();
  try {
    await financialTransaction(async (tx) => {
      const booking = await tx.booking.findFirst({
        where: { id: bookingId, status: "PENDING", resource: { service: { business: { ownerId: user.id, status: "APPROVED" } } } },
        include: { event: { select: { ownerId: true } }, resource: { include: { service: true } } },
      });
      if (!booking) notFound();

      if (decision === "CONFIRMED") {
        if (booking.startsAt <= new Date() || !booking.resource.isActive || await slotUnavailable(tx, booking.resourceId, booking.startsAt, booking.endsAt)) throw new UnavailableSlot();
      }

      const changed = await tx.booking.updateMany({ where: { id: booking.id, status: "PENDING" }, data: { status: decision } });
      if (!changed.count) notFound();
      await tx.notification.create({ data: {
        userId: booking.event.ownerId, title: decision === "CONFIRMED" ? "Bron tasdiqlandi" : "Bron rad etildi",
        body: booking.resource.service.name, path: "/dashboard/bookings",
      } });
      if (decision === "CONFIRMED") {
        const tariff = await tx.platformSetting.findUnique({ where: { key: "bookingCommissionBps" } });
        const { commission } = checkoutTotal([{ priceUzs: booking.totalUzs, quantity: 1 }], tariff?.value ?? tariffDefaults.bookingCommissionBps);
        await tx.order.create({ data: { bookingId: booking.id, totalUzs: booking.totalUzs, commissionUzs: commission } });
        if (booking.totalUzs > 0) {
          const planned = await tx.expense.findFirst({
            where: { eventId: booking.eventId, catalogServiceId: booking.resource.serviceId, status: "PLANNED", source: "AI" },
            orderBy: { createdAt: "asc" },
          });
          const data = {
            eventId: booking.eventId, bookingId: booking.id, catalogServiceId: booking.resource.serviceId,
            amountUzs: booking.totalUzs, label: booking.resource.service.name, category: "Bron",
            status: "COMMITTED" as const, source: "BOOKING" as const,
          };
          if (planned) await tx.expense.update({ where: { id: planned.id }, data });
          else await tx.expense.create({ data });
        }
      }
    });
  } catch (error) {
    if (error instanceof UnavailableSlot || (error instanceof Error && error.message.includes("booking slot unavailable"))) redirect("/business/bookings?error=unavailable");
    throw error;
  }
  revalidatePath("/business/bookings");
  revalidatePath("/dashboard/bookings");
}

export async function cancelBooking(bookingId: string) {
  const user = await requireRole("CUSTOMER");
  await financialTransaction(async (tx) => {
    const booking = await tx.booking.findFirst({
      where: { id: bookingId, status: { in: ["PENDING", "CONFIRMED"] }, event: eventScope(user.id, true) },
      include: { order: true },
    });
    if (!booking || booking.order?.status === "PAID") notFound();
    await tx.booking.update({ where: { id: booking.id }, data: { status: "CANCELLED" } });
    if (booking.order) await tx.order.update({ where: { id: booking.order.id }, data: { status: "CANCELLED" } });
    await tx.expense.deleteMany({ where: { bookingId: booking.id, source: "BOOKING" } });
    await tx.notification.create({ data: {
      userId: user.id, title: "Bron bekor qilindi", body: "Tanlangan vaqt bo‘shatildi.", path: "/dashboard/bookings",
    } });
  });
  revalidatePath("/dashboard/bookings");
}

export async function simulatePayment(orderId: string, form: FormData) {
  const user = await requireRole("CUSTOMER");
  const parsed = z.object({
    method: z.enum(["CLICK_DEMO", "PAYME_DEMO", "CASH"]),
    result: z.enum(["success", "failure"]),
    confirmation: z.literal("yes"),
  }).safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect("/dashboard/bookings?error=payment");
  const { method, result } = parsed.data;
  const payment = await financialTransaction(async (tx) => {
    const order = await tx.order.findFirst({
      where: { id: orderId, status: "UNPAID", booking: { status: "CONFIRMED", event: eventScope(user.id, true) } },
    });
    if (!order) notFound();
    if (result === "success") {
      const changed = await tx.order.updateMany({ where: { id: order.id, status: "UNPAID" }, data: { status: "PAID" } });
      if (!changed.count) notFound();
      await tx.expense.updateMany({ where: { bookingId: order.bookingId, source: "BOOKING" }, data: { status: "PAID" } });
    }
    await tx.notification.create({ data: {
      userId: user.id, title: "Demo to‘lov", body: result === "success" ? "To‘lov qabul qilindi." : "To‘lov muvaffaqiyatsiz.",
      path: "/dashboard/bookings",
    } });
    return tx.payment.create({ data: {
      orderId, method, amountUzs: order.totalUzs,
      reference: `DEMO-${randomUUID()}`,
      status: result === "success" ? "SIMULATED_SUCCESS" : "SIMULATED_FAILURE",
    } });
  });
  redirect(`/dashboard/bookings?receipt=${payment.id}`);
}

export async function finishBooking(id: string) {
  const user = await requireRole("BUSINESS");
  const result = await db.booking.updateMany({
    where: { id, status: "CONFIRMED", endsAt: { lte: new Date() }, order: { status: "PAID" }, resource: { service: { business: { ownerId: user.id } } } },
    data: { status: "COMPLETED" },
  });
  if (!result.count) notFound();
  revalidatePath("/business/bookings");
  revalidatePath("/dashboard/bookings");
}
