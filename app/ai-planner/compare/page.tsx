import Link from "next/link";
import { db } from "../../../lib/db";
import { requireRole } from "../../../lib/current-user";
import { formatUzs } from "../../../lib/currency";
import { readPlan } from "../../../lib/planner";
import { strategyLabels } from "../../../lib/planner-core";

export default async function ComparePlans({ searchParams }: { searchParams: Promise<{ id?: string | string[] }> }) {
  const user = await requireRole("CUSTOMER");
  const { id } = await searchParams;
  const ids = [...new Set(Array.isArray(id) ? id : id ? [id] : [])].filter((value) => value.length <= 100).slice(0, 3);
  const plans = await db.aIPlan.findMany({ where: { id: { in: ids }, userId: user.id }, orderBy: { createdAt: "desc" } });
  return <main className="page-width py-12"><h1 className="font-serif text-5xl">AI rejalarni taqqoslash</h1>
    <Link href="/ai-planner" className="mt-4 inline-block text-bronze underline">Rejalarga qaytish</Link>
    {plans.length < 2 && <p className="mt-6">Taqqoslash uchun kamida ikki saqlangan rejani belgilang.</p>}
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{plans.map((plan) => {
      const snapshot = readPlan(plan.snapshot);
      if (!snapshot) return null;
      return <article className="rounded-3xl border border-bronze/15 bg-white p-6" key={plan.id}><h2 className="font-serif text-3xl">{strategyLabels[plan.strategy]}</h2>
        <p className="mt-2">{snapshot.guestCount} mehmon · {formatUzs(snapshot.budgetUzs)}</p>
        <ul className="mt-3 divide-y divide-stone-200">{snapshot.allocation.map((line) => <li className="py-2 text-sm" key={line.key}><div className="font-semibold">{line.name} · {formatUzs(line.allocated)}</div>{line.choice && <Link href={`/services/${line.choice.slug}`} className="text-bronze underline">{line.choice.name}</Link>}</li>)}</ul>
        <Link href={`/ai-planner?plan=${plan.id}`} className="mt-4 inline-block text-sm text-bronze underline">Rejani ochish</Link>
      </article>;
    })}</div>
  </main>;
}
