import { requireRole } from "../../../lib/current-user";
import { db } from "../../../lib/db";
import { bookingStatuses } from "../../../lib/booking-core";
import { formatEventDate } from "../../../lib/event-budget";
import { formatUzs } from "../../../lib/currency";
import { finishBooking, reviewBooking } from "../../booking-actions";
import { AccountShell } from "../../account-shell";

export default async function BusinessBookings({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireRole("BUSINESS");
  const { error } = await searchParams;
  const bookings = await db.booking.findMany({
    where: { resource: { service: { business: { ownerId: user.id } } } },
    include: { order: { select: { status: true } }, resource: { include: { service: { select: { name: true } } } } },
    orderBy: { startsAt: "asc" },
  });

  return <AccountShell title="Bron so‘rovlari" name={user.name}>
    {error && <p role="alert" className="mt-4 text-red-800">Bu vaqt oralig‘i band yoki o‘tgan.</p>}
    {bookings.length === 0 && <p className="mt-6">Bron so‘rovlari hali yo‘q.</p>}
    <div className="mt-6 space-y-4">{bookings.map((booking) => <article key={booking.id} className="rounded-2xl border border-bronze/15 bg-white p-6">
      <h2 className="text-xl font-bold">{booking.resource.service.name}</h2><p className="mt-2 text-sm">{bookingStatuses[booking.status]} · {formatEventDate(booking.startsAt)} · {formatUzs(booking.totalUzs)}</p>
      {booking.status === "PENDING" && <div className="mt-4 flex items-center gap-4"><form action={reviewBooking.bind(null, booking.id, "CONFIRMED")}><button type="submit" className="primary-button">Tasdiqlash</button></form><form action={reviewBooking.bind(null, booking.id, "REJECTED")}><button type="submit" className="text-sm font-semibold text-red-800 underline">Rad etish</button></form></div>}
      {booking.status === "CONFIRMED" && booking.order?.status === "PAID" && <form className="mt-3" action={finishBooking.bind(null, booking.id)}><button type="submit" className="text-sm font-semibold text-bronze underline">Yakunlash</button><span className="ml-2 text-xs text-stone-700">Tadbir tugagandan keyin</span></form>}
    </article>)}</div>
  </AccountShell>;
}
