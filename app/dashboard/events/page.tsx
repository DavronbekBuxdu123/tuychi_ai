import Link from "next/link";
import { createEvent } from "../../event-actions";
import { AccountShell } from "../../account-shell";
import { catalogOptions } from "../../../lib/catalog";
import { requireRole } from "../../../lib/current-user";
import { eventTypes, formatEventDate } from "../../../lib/event-budget";
import { listEvents } from "../../../lib/events";

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireRole("CUSTOMER");
  const [{ regions }, events, { error }] = await Promise.all([catalogOptions(), listEvents(user.id), searchParams]);
  const errors: Record<string, string> = { invalid: "Tadbir ma’lumotlarini tekshiring.", dates: "Tugash vaqti boshlanish vaqtidan keyin bo‘lishi kerak.", region: "Hudud va tuman mos kelishi kerak." };

  return (
    <AccountShell title="Tadbirlarim" name={user.name}>
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-bronze/15 bg-white p-6">
          <h2 className="font-serif text-3xl">Yangi tadbir</h2>
          {error && <p role="alert" className="mt-4 text-red-800">{errors[error] ?? errors.invalid}</p>}
          <form action={createEvent} className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="field">Tadbir nomi <input name="name" minLength={2} maxLength={120} required /></label>
            <label className="field">Tadbir turi <select name="type">{Object.entries(eventTypes).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
            <label className="field">Boshlanishi <input type="datetime-local" name="startsAt" required /></label>
            <label className="field">Tugashi <input type="datetime-local" name="endsAt" required /></label>
            <label className="field">Hudud <select required name="regionId" defaultValue={regions.find((region) => region.slug === "buxoro")?.id}>{regions.map((region) => <option key={region.id} value={region.id}>{region.name}</option>)}</select></label>
            <label className="field">Tuman <select name="districtId"><option value="">Tanlanmagan</option>{regions.flatMap((region) => region.districts.map((district) => <option key={district.id} value={district.id}>{district.name}</option>))}</select></label>
            <label className="field">Mehmonlar soni <input type="number" name="guests" min={1} max={100000} required /></label>
            <label className="field">Byudjet (so‘m) <input type="number" name="budgetUzs" min={1} max={2147483647} required /></label>
            <label className="field sm:col-span-2">Uslub <input name="style" maxLength={120} /></label>
            <label className="field sm:col-span-2">Istaklar <textarea name="preferences" rows={2} maxLength={1000} /></label>
            <div className="sm:col-span-2"><button type="submit" className="primary-button">Tadbir yaratish</button></div>
          </form>
        </section>
        <section className="rounded-3xl border border-bronze/15 bg-white p-6">
          <h2 className="font-serif text-3xl">Ro‘yxat</h2>
          {events.length === 0 ? <p className="mt-4 text-stone-700">Tadbirlar hali yo‘q.</p> : (
            <ul className="mt-4 divide-y divide-stone-200">{events.map((event) => <li key={event.id} className="py-4"><Link className="font-bold text-bronze underline" href={`/dashboard/events/${event.id}`}>{event.name}</Link><p className="mt-1 text-sm text-stone-700">{event.region.name} · {formatEventDate(event.startsAt)} · {event.guests} mehmon</p></li>)}</ul>
          )}
        </section>
      </div>
    </AccountShell>
  );
}
