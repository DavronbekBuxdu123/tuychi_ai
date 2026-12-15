import Link from "next/link";
import { requireRole } from "../../../lib/current-user";
import { db } from "../../../lib/db";
import { eventScope } from "../../../lib/events";
import { formatEventDate } from "../../../lib/event-budget";
import { formatUzs } from "../../../lib/currency";
import { bookingStatuses, paymentMethods } from "../../../lib/booking-core";
import { cancelBooking, simulatePayment } from "../../booking-actions";
import { reviewService } from "../../community-actions";
import { AccountShell } from "../../account-shell";

export default async function CustomerBookings({ searchParams }: { searchParams: Promise<{ receipt?: string; error?: string }> }) {
  const user = await requireRole("CUSTOMER");
  const { receipt, error } = await searchParams;
  const [bookings, payment] = await Promise.all([
    db.booking.findMany({
      where: { event: eventScope(user.id) }, orderBy: { createdAt: "desc" },
      include: { event: { select: { id: true, name: true, ownerId: true, members: { where: { userId: user.id }, select: { role: true } } } }, resource: { include: { service: { select: { name: true, slug: true } } } }, order: { include: { review: { select: { status: true } } } } },
    }),
    receipt ? db.payment.findFirst({ where: { id: receipt, order: { booking: { event: eventScope(user.id) } } } }) : null,
  ]);

  return <AccountShell title="Bronlarim" name={user.name}>
    {error && <p role="alert" className="mt-4 text-red-800">Demo to‘lovni tasdiqlang.</p>}
    {payment && <section className="mt-6 rounded-2xl border border-bronze/15 bg-white p-6"><h2 className="font-serif text-2xl">Demo chek</h2><p className="mt-2">{payment.status === "SIMULATED_SUCCESS" ? "Muvaffaqiyatli" : "Muvaffaqiyatsiz"} · {paymentMethods[payment.method]} · {formatUzs(payment.amountUzs)}</p><p className="mt-2 break-all text-sm">{payment.reference}</p><p className="mt-2 text-sm">Bu demo to‘lov. Haqiqiy pul yechilmaydi.</p></section>}
    {bookings.length === 0 && <p className="mt-6">Bronlar hali yo‘q. <Link className="text-bronze underline" href="/services">Xizmatlarni ko‘rish</Link></p>}
    <div className="mt-6 space-y-4">{bookings.map((booking) => {
      const editable = booking.event.ownerId === user.id || booking.event.members.some((member) => member.role === "EDITOR");
      return <article key={booking.id} className="rounded-2xl border border-bronze/15 bg-white p-6">
        <Link className="text-xl font-bold text-bronze underline" href={`/services/${booking.resource.service.slug}`}>{booking.resource.service.name}</Link>
        <p className="mt-1 text-sm">{bookingStatuses[booking.status]} · {formatEventDate(booking.startsAt)} · {formatUzs(booking.totalUzs)}</p>
        <Link className="mt-2 inline-block text-sm text-bronze underline" href={`/dashboard/events/${booking.event.id}`}>{booking.event.name}</Link>
        {editable && booking.order?.status === "UNPAID" && <form action={simulatePayment.bind(null, booking.order.id)} className="my-4 grid max-w-lg gap-3">
          <p className="text-sm font-medium">Bu demo to‘lov. Haqiqiy pul yechilmaydi.</p>
          <label className="field">Usul<select name="method">{Object.entries(paymentMethods).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label className="field">Sinov natijasi<select name="result"><option value="success">Muvaffaqiyatli</option><option value="failure">Muvaffaqiyatsiz</option></select></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="confirmation" value="yes" required /> Demo to‘lovni tasdiqlayman</label>
          <button className="primary-button justify-self-start" type="submit">Demo to‘lov</button>
        </form>}
        {booking.status === "COMPLETED" && booking.order?.status === "PAID" && booking.event.ownerId === user.id && (
          booking.order.review ? <p className="mt-3 text-sm">Sharh yuborilgan.</p> :
          <form action={reviewService.bind(null, booking.order.id)} className="mt-4 grid max-w-md gap-3"><label className="field">Reyting<select name="rating" defaultValue={5}>{[5,4,3,2,1].map((rating) => <option key={rating}>{rating}</option>)}</select></label><label className="field">Sharh<textarea name="comment" minLength={3} maxLength={1100} required /></label><button type="submit" className="primary-button justify-self-start">Sharh yuborish</button></form>
        )}
        {booking.order?.status === "PAID" && <p className="mt-3 font-semibold text-green-800">Demo to‘lov qabul qilindi</p>}
        {editable && (booking.status === "PENDING" || booking.status === "CONFIRMED") && booking.order?.status !== "PAID" && <form className="mt-3" action={cancelBooking.bind(null, booking.id)}><button type="submit" className="text-sm font-semibold text-red-800 underline">Bronni bekor qilish</button></form>}
      </article>;
    })}</div>
  </AccountShell>;
}
