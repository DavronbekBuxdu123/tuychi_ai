import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "../../../../../lib/current-user";
import { db } from "../../../../../lib/db";
import { eventScope } from "../../../../../lib/events";
import { expenseSides } from "../../../../../lib/event-budget";
import { formatUzs } from "../../../../../lib/currency";
import { AccountShell } from "../../../../account-shell";
import { addSarpo, markSarpo } from "../../../../community-actions";

export default async function Sarpo({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const user = await requireRole("CUSTOMER");
  const [{ id }, { error }] = await Promise.all([params, searchParams]);
  const event = await db.event.findFirst({
    where: { id, ...eventScope(user.id), type: { in: ["WEDDING", "ENGAGEMENT"] } },
    include: { sarpo: { include: { items: { orderBy: { createdAt: "desc" } } } }, members: { where: { userId: user.id }, select: { role: true } } },
  });
  if (!event) notFound();
  const edit = event.ownerId === user.id || event.members.some((member) => member.role === "EDITOR");
  const items = event.sarpo?.items ?? [];
  const total = items.reduce((sum, item) => sum + item.priceUzs, 0);
  return <AccountShell title="Sarpo ro‘yxati" name={user.name}>
    <p className="mt-3">{event.name} · Jami {formatUzs(total)}</p><Link className="mt-2 inline-block text-bronze underline" href="/services?category=gifts">Katalogdagi sovg‘alar</Link>
    {error && <p role="alert" className="mt-4 text-red-800">Nomi va narxini tekshiring.</p>}
    {edit && <form className="mt-5 grid max-w-2xl gap-4 rounded-2xl border border-bronze/15 bg-white p-6 sm:grid-cols-2" action={addSarpo.bind(null, event.id)}>
      <label className="field">Nomi<input name="name" minLength={2} maxLength={100} required /></label>
      <label className="field">Narxi (so‘m)<input type="number" name="priceUzs" min={0} max={2147483647} required /></label>
      <label className="field">Mas’ul tomon<select name="side">{Object.entries(expenseSides).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select></label>
      <button className="primary-button self-end" type="submit">Sarpo qo‘shish</button>
    </form>}
    <ul className="mt-6 space-y-3">{items.map((item) => <li key={item.id} className="flex flex-wrap justify-between gap-3 rounded-2xl border border-bronze/15 bg-white p-4"><span>{item.name} · {expenseSides[item.side]} · {formatUzs(item.priceUzs)} · {item.purchased ? "Olindi" : "Rejada"}</span>{edit && <form action={markSarpo.bind(null, event.id, item.id, !item.purchased)}><button type="submit" className="font-semibold text-bronze underline">{item.purchased ? "Rejaga qaytarish" : "Olindi deb belgilash"}</button></form>}</li>)}</ul>
  </AccountShell>;
}
