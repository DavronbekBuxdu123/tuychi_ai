import Link from "next/link";
import { applyPlan, createPlan } from "../planner-actions";
import { catalogOptions } from "../../lib/catalog";
import { currentUser } from "../../lib/current-user";
import { formatUzs, pricingUnits } from "../../lib/currency";
import { db } from "../../lib/db";
import { eventTypes } from "../../lib/event-budget";
import { eventScope } from "../../lib/events";
import { readPlan } from "../../lib/planner";
import { strategyLabels } from "../../lib/planner-core";

type Query = { group?: string; plan?: string; error?: string };
const messages: Record<string, string> = {
  invalid: "Reja ma’lumotlarini tekshiring.", guests: "Tadbirga nechta mehmon keladi?",
  budget: "Tadbir uchun qancha byudjet ajratdingiz?", region: "Tadbir hududini tanlang.",
  limit: "Rejalashtirish limiti tugadi. Birozdan so‘ng qayta urinib ko‘ring.",
  confirm: "Rejani qo‘shishni tasdiqlang.", event: "Hududi va mehmonlar soni rejaga mos tadbirni tanlang.",
  applied: "Bu reja tadbirga allaqachon qo‘shilgan.",
};

export default async function PlannerPage({ searchParams }: { searchParams: Promise<Query> }) {
  const [user, { regions }, query] = await Promise.all([currentUser(), catalogOptions(), searchParams]);
  const plans = user ? await db.aIPlan.findMany({
    where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 12,
    include: { region: { select: { name: true } } },
  }) : [];
  const selected = query.plan && user ? await db.aIPlan.findFirst({ where: { id: query.plan, userId: user.id } }) : null;
  const snapshot = selected ? readPlan(selected.snapshot) : null;
  const events = user && snapshot && selected ? await db.event.findMany({
    where: { ...eventScope(user.id, true), regionId: selected.regionId, guests: snapshot.guestCount },
    select: { id: true, name: true }, orderBy: { startsAt: "asc" },
  }) : [];

  return (
    <main className="page-width py-12 sm:py-16">
      <header className="catalog-heading"><p className="eyebrow">Tadbirni rejalash</p><h1>AI tadbir rejalashtiruvchi</h1>
      <p className="mt-4 max-w-2xl text-stone-700">Tadbirni tasvirlang. Reja katalogdagi mos xizmatlar, taxminiy taqsimot va tayyorgarlik vazifalarini beradi.</p></header>
      {!user ? <Link href="/login" className="primary-button mt-6">Reja yaratish uchun kirish</Link> : user.role !== "CUSTOMER" ? <p className="mt-6">Rejalashtiruvchi mijoz hisobidan foydalaniladi.</p> : (
        <form action={createPlan} className="mt-6 grid gap-4 rounded-3xl border border-bronze/15 bg-white p-6 sm:grid-cols-2 lg:grid-cols-3">
          <label className="field sm:col-span-2 lg:col-span-3">Tadbir haqida <textarea name="prompt" maxLength={1500} rows={3} placeholder="Buxoroda 200 kishilik to‘y qilmoqchiman. Byudjetim 200 million so‘m." /></label>
          <label className="field">Hudud <select name="regionId"><option value="">Matndan aniqlash</option>{regions.map((region) => <option key={region.id} value={region.id}>{region.name}</option>)}</select></label>
          <label className="field">Tadbir turi <select name="group" defaultValue={Object.values(eventTypes).find((label) => label === query.group) ?? ""}><option value="">Matndan aniqlash</option>{Object.values(eventTypes).map((name) => <option key={name}>{name}</option>)}</select></label>
          <label className="field">Strategiya <select name="strategy" defaultValue="BALANCED">{Object.entries(strategyLabels).map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select></label>
          <label className="field">Mehmonlar soni <input name="guests" type="number" min={1} max={100000} placeholder="Matndan aniqlash" /></label>
          <label className="field">Byudjet (so‘m) <input name="budget" type="number" min={1} max={2147483647} placeholder="Matndan aniqlash" /></label>
          <label className="field">Tadbir sanasi<input type="date" name="date" /></label>
          <div className="self-end"><button className="primary-button" type="submit">Reja yaratish</button></div>
        </form>
      )}
      {query.error && <p role="alert" className="mt-4 text-red-800">{messages[query.error] ?? messages.invalid}</p>}
      {selected && snapshot && (
        <section className="mt-8 rounded-3xl border border-bronze/15 bg-white p-6 sm:p-8">
          <h2 className="font-serif text-4xl">{strategyLabels[selected.strategy]} reja</h2>
          <p className="mt-2 text-sm text-bronze">{snapshot.mode === "DEMO" ? "Demo rejalashtirish rejimi" : "Groq AI tavsiyalari"} · {snapshot.guestCount} mehmon · {formatUzs(snapshot.budgetUzs)}</p>
          <p className="mt-4 text-sm text-stone-700">Taqsimot va jami narxlar taxminiy. Hamkor bilan narx va bo‘sh sanani tasdiqlang.</p>
          <ul className="mt-4 divide-y divide-stone-200">{snapshot.allocation.map((item) => <li key={item.key} className="py-4"><p className="font-bold">{item.name} · {formatUzs(item.allocated)}</p>{item.choice && <p className="mt-1 text-sm"><Link href={`/services/${item.choice.slug}`} className="font-semibold text-bronze underline">{item.choice.name}</Link> · Katalog narxi {formatUzs(item.choice.priceUzs)} {pricingUnits[item.choice.pricingUnit as keyof typeof pricingUnits]} · Taxminiy jami {formatUzs(item.choice.estimate)}</p>}</li>)}</ul>
          <div className="mt-6 grid gap-6 md:grid-cols-3">{([["Vazifalar", snapshot.notes.checklist], ["Dastur", snapshot.notes.timeline], ["Tejash", snapshot.notes.tips]] as const).map(([title, items]) => <div key={title}><h3 className="text-lg font-bold">{title}</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-stone-700">{items.map((item, index) => <li key={index}>{item}</li>)}</ul></div>)}</div>
          {selected.eventId ? <Link className="mt-6 inline-block text-bronze underline" href={`/dashboard/events/${selected.eventId}`}>Bog‘langan tadbir</Link> : events.length > 0 ? <form action={applyPlan.bind(null, selected.id)} className="mt-7 flex flex-wrap items-end gap-4"><label className="field">Tadbir<select name="eventId">{events.map((event) => <option value={event.id} key={event.id}>{event.name}</option>)}</select></label><label className="flex items-center gap-2 py-3 text-sm"><input name="confirm" value="yes" type="checkbox" required /> Xarajatlarni qo‘shishni tasdiqlayman</label><button className="primary-button" type="submit">Tadbirga qo‘shish</button></form> : <Link className="mt-6 inline-block text-bronze underline" href="/dashboard/events">Hududi va mehmonlar soni mos tadbir yarating</Link>}
        </section>
      )}
      {plans.length > 0 && <form action="/ai-planner/compare" className="mt-8"><h2 className="mb-4 font-serif text-3xl">Saqlangan rejalar</h2><ul className="space-y-2">{plans.map((plan) => <li key={plan.id}><label className="mr-2"><input type="checkbox" name="id" value={plan.id} aria-label={strategyLabels[plan.strategy]} /></label><Link className="text-bronze underline" href={`/ai-planner?plan=${plan.id}`}>{strategyLabels[plan.strategy]} · {plan.region.name} · {new Intl.DateTimeFormat("uz-UZ", { dateStyle: "medium", timeZone: "Asia/Tashkent" }).format(plan.createdAt)}</Link></li>)}</ul><button className="view-button mt-3" type="submit">Tanlangan rejalarni taqqoslash</button></form>}
    </main>
  );
}
