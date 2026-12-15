import { containsText } from "../../../lib/database-url";
import { requireRole } from "../../../lib/current-user";
import { db } from "../../../lib/db";
import { AccountShell } from "../../account-shell";
import { moderateService } from "../../catalog-management";

export default async function AdminServices({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const user = await requireRole("ADMIN");
  const query = await searchParams;
  const q = String(query.q ?? "").trim().slice(0, 100);
  const page = Math.min(1000, Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1));
  const items = await db.service.findMany({
    where: q ? { name: containsText(q) } : {},
    include: { business: { select: { name: true } } },
    orderBy: { name: "asc" }, take: 25, skip: (page - 1) * 25,
  });
  return <AccountShell title="Xizmatlar moderatsiyasi" name={user.name}>
    <form action="/admin/services" className="mt-5 flex max-w-xl items-end gap-3"><label className="field flex-1">Xizmat nomi<input name="q" defaultValue={q} /></label><button className="primary-button" type="submit">Qidirish</button></form>
    <ul className="mt-6 space-y-3">{items.map((item) => <li key={item.id} className="flex flex-wrap justify-between gap-3 rounded-2xl border border-bronze/15 bg-white p-5"><div><p className="font-bold">{item.name}</p><p className="text-sm">{item.business.name} · {item.isSuspended ? "Moderatsiyada yashirilgan" : item.isPublished ? "E’lon qilingan" : "Qoralama"}</p></div><form action={moderateService.bind(null, item.id, !item.isSuspended)}><button type="submit" className="text-sm text-bronze underline">{item.isSuspended ? "Tiklash" : "Yashirish"}</button></form></li>)}</ul>
    <nav className="mt-5 flex gap-5 text-sm text-bronze" aria-label="Sahifalar">{page > 1 && <a className="underline" href={`?q=${encodeURIComponent(q)}&page=${page - 1}`}>Oldingi</a>}{items.length === 25 && <a className="underline" href={`?q=${encodeURIComponent(q)}&page=${page + 1}`}>Keyingi</a>}</nav>
  </AccountShell>;
}
