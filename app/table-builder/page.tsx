import Link from "next/link";
import { notFound } from "next/navigation";
import { currentUser } from "../../lib/current-user";
import { db } from "../../lib/db";
import { eventScope } from "../../lib/events";
import { Quotations } from "./quotations";
import { Builder, type Saved } from "./builder";

export default async function TableBuilderPage({ searchParams }: { searchParams: Promise<{ id?: string; error?: string }> }) {
  const [query, user, catalog] = await Promise.all([
    searchParams, currentUser(),
    db.cateringItem.findMany({ where: { isActive: true }, orderBy: [{ category: "asc" }, { name: "asc" }] }),
  ]);
  const editable = user?.role === "CUSTOMER";
  const [events, saved, configurations] = user && editable ? await Promise.all([
    db.event.findMany({ where: eventScope(user.id, true), select: { id: true, name: true, guests: true } }),
    query.id ? db.tableConfiguration.findFirst({ where: { id: query.id, userId: user.id }, include: { items: true, requests: { select: { status: true } } } }) : null,
    db.tableConfiguration.findMany({ where: { userId: user.id }, select: { id: true, name: true }, take: 20, orderBy: { updatedAt: "desc" } }),
  ]) : [[], null, []] as const;
  if (query.id && !saved) notFound();
  const initial: Saved | undefined = saved ? {
    id: saved.id, name: saved.name, eventId: saved.eventId, guests: saved.guests, budget: saved.budgetUzs,
    design: { shape: saved.shape, cloth: saved.cloth, seats: saved.seats, centerpiece: saved.centerpiece, rotation: saved.rotation },
    selection: saved.items.map((item) => ({ itemId: item.itemId, quantity: item.quantity })),
  } : undefined;

  return <main className="page-width py-12 sm:py-16">
    <h1 className="font-serif text-5xl">3D dasturxon</h1>
    <p className="mt-3 text-stone-700">Bir stolni sozlang va barcha mehmonlar uchun taom miqdori hamda narxni hisoblang.</p>
    {!user && <Link href="/login" className="mt-4 inline-block text-bronze underline">Dasturxonni saqlash uchun kiring</Link>}
    {query.error && <p className="mt-4 text-red-800" role="alert">Miqdor, tadbir va dasturxon ma’lumotlarini tekshiring.</p>}
    {configurations.length > 0 && <nav className="mt-5 flex flex-wrap gap-4 text-sm text-bronze" aria-label="Dasturxonlar"><Link className="underline" href="/table-builder">Yangi dasturxon</Link>{configurations.map((configuration) => <Link key={configuration.id} className="underline" href={`/table-builder?id=${configuration.id}`}>{configuration.name}</Link>)}</nav>}
    <Builder key={saved?.id ?? "new"} catalog={catalog} events={[...events]} editable={editable} saved={initial} locked={saved?.requests.some((request) => request.status !== "DECLINED")} />
    {saved && user && saved.items.length > 0 && <Quotations configurationId={saved.id} userId={user.id} />}
  </main>;
}
