import Link from "next/link";
import { requireRole } from "../../../lib/current-user";
import { db } from "../../../lib/db";
import { formatUzs } from "../../../lib/currency";

export default async function CompareTables({ searchParams }: { searchParams: Promise<{ id?: string | string[] }> }) {
  const user = await requireRole("CUSTOMER");
  const { id } = await searchParams;
  const ids = [...new Set(Array.isArray(id) ? id : id ? [id] : [])].filter((value) => value.length <= 100).slice(0, 4);
  const tables = await db.tableConfiguration.findMany({
    where: { id: { in: ids }, userId: user.id },
    include: { items: { include: { item: { select: { name: true } } } } },
  });
  return <main className="page-width py-12"><h1 className="font-serif text-5xl">Dasturxonlarni taqqoslash</h1>
    <Link href="/table-builder" className="mt-4 inline-block text-bronze underline">Dasturxonlarga qaytish</Link>
    {tables.length < 2 && <p className="mt-6">Kamida ikki saqlangan dasturxonni belgilang.</p>}
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{tables.map((table) => <article key={table.id} className="rounded-3xl border border-bronze/15 bg-white p-6">
      <h2 className="font-serif text-3xl">{table.name}</h2><p className="mt-2">{table.guests} mehmon · {Math.ceil(table.guests / table.seats)} stol</p><p className="mt-1 font-bold">{formatUzs(table.totalUzs)}</p>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">{table.items.map((line) => <li key={line.itemId}>{line.item.name} · har stolga {line.quantity}</li>)}</ul>
      <Link className="mt-4 inline-block text-sm text-bronze underline" href={`/table-builder?id=${table.id}`}>Dasturxonni ochish</Link>
    </article>)}</div>
  </main>;
}
