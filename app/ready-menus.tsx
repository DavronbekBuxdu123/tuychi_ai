import Link from "next/link";
import { db } from "../lib/db";
import { formatUzs } from "../lib/currency";

const labels = { ECONOMY: "Tejamkor", STANDARD: "Standart", PREMIUM: "Premium" };

export async function ReadyMenus() {
  const menus = await db.cateringMenu.findMany({
    where: { business: { status: "APPROVED" } },
    include: { items: { where: { item: { isActive: true } }, include: { item: true } } },
    orderBy: { tier: "asc" }, take: 6,
  });
  if (!menus.length) return null;
  return <section className="page-width py-12"><h2 className="font-serif text-4xl">Tayyor taomnomalar</h2>
    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{menus.map((menu) => <article key={menu.id} className="rounded-3xl border border-bronze/15 bg-white p-6">
      <p className="text-sm font-bold text-bronze">{labels[menu.tier]}</p><h3 className="mt-2 font-serif text-2xl">{menu.name}</h3>
      <p className="mt-2 text-sm">{menu.items.map((line) => line.item.name).join(", ")}</p>
      <p className="mt-3 font-bold">{formatUzs(menu.items.reduce((sum, line) => sum + line.quantity * line.item.priceUzs, 0))} / stol</p>
      <Link className="mt-3 inline-block text-sm text-bronze underline" href={`/table-builder?menu=${menu.id}`}>Dasturxonga qo‘shish</Link>
    </article>)}</div>
  </section>;
}
