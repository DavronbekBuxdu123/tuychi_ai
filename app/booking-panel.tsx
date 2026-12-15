import Link from "next/link";
import { requestBooking } from "./booking-actions";
import { serviceCalendar } from "../lib/bookings";
import { currentUser } from "../lib/current-user";
import { eventScope } from "../lib/events";
import { db } from "../lib/db";

const labels = { OPEN: "Bo‘sh", PENDING: "Kutilmoqda", BUSY: "Band vaqt bor" };
const colors = { OPEN: "bg-green-100 text-green-900", PENDING: "bg-amber-100 text-amber-900", BUSY: "bg-red-100 text-red-900" };
const errors: Record<string, string> = {
  booking: "Bron ma’lumotlarini tekshiring.", dates: "Kelajakdagi, to‘g‘ri vaqt oralig‘ini tanlang.",
  unavailable: "Tanlangan vaqt band. Boshqa vaqtni tanlang.", capacity: "Xizmat sig‘imi mehmonlar soniga yetmaydi.",
  price: "Hisoblangan narx juda katta. Hamkordan alohida taklif so‘rang.",
};
const dateFormat = new Intl.DateTimeFormat("uz-UZ", { day: "numeric", month: "short", timeZone: "Asia/Tashkent" });

export async function BookingPanel({ serviceId, slug, error }: { serviceId: string; slug: string; error?: string }) {
  const [resources, user] = await Promise.all([serviceCalendar(serviceId), currentUser()]);
  if (resources.length === 0) return null;
  const events = user?.role === "CUSTOMER" ? await db.event.findMany({
    where: eventScope(user.id, true), select: { id: true, name: true }, orderBy: { startsAt: "asc" },
  }) : [];

  return <section className="my-8 rounded-3xl border border-bronze/15 bg-white p-6 sm:p-9">
    <h2 className="font-serif text-3xl">Kalendar va bron</h2>
    <p className="mt-2 text-sm text-stone-700">Keyingi 14 kun. Band deb ko‘rsatilgan kunlarda ayrim vaqtlar bo‘sh bo‘lishi mumkin.</p>
    <div className="mt-4 space-y-4">{resources.map((resource) => <div key={resource.id}><h3 className="mb-2 font-semibold">{resource.name}</h3><ul className="flex flex-wrap gap-2">{resource.days.map(({ startsAt, status }) => <li key={startsAt.getTime()} className={`rounded-lg px-2.5 py-2 text-xs font-semibold ${colors[status]}`}>{dateFormat.format(startsAt)} · {labels[status]}</li>)}</ul></div>)}</div>
    {error && <p role="alert" className="mt-4 text-red-800">{errors[error] ?? errors.booking}</p>}
    {user?.role === "CUSTOMER" && (events.length ? <form action={requestBooking.bind(null, slug)} className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <label className="field">Tadbir<select name="eventId" required>{events.map((event) => <option key={event.id} value={event.id}>{event.name}</option>)}</select></label>
      <label className="field">Zal yoki jamoa<select name="resourceId" required>{resources.map((resource) => <option key={resource.id} value={resource.id}>{resource.name}</option>)}</select></label>
      <label className="field">Boshlanish vaqti<input name="startsAt" type="datetime-local" required /></label>
      <label className="field">Tugash vaqti<input name="endsAt" type="datetime-local" required /></label>
      <div className="lg:col-span-4"><button type="submit" className="primary-button">Bron so‘rovini yuborish</button></div>
    </form> : <Link className="mt-5 inline-block text-bronze underline" href="/dashboard/events">Bron qilish uchun tadbir yarating</Link>)}
    {!user && <Link className="mt-5 inline-block text-bronze underline" href="/login">Bron qilish uchun hisobga kiring</Link>}
  </section>;
}
