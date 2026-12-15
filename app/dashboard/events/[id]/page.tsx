import Link from "next/link";
import { notFound } from "next/navigation";
import { addExpense, deleteExpense } from "../../../event-actions";
import { LedgerChart } from "../../../ledger-chart";
import { ExpenseEditor } from "../../../expense-editor";
import { AccountShell } from "../../../account-shell";
import { requireRole } from "../../../../lib/current-user";
import { formatUzs } from "../../../../lib/currency";
import { eventTypes, expenseSides, expenseStatuses, formatEventDate, summarizeBudget } from "../../../../lib/event-budget";
import { eventDetails } from "../../../../lib/events";

export default async function EventPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const user = await requireRole("CUSTOMER");
  const { id } = await params;
  const [{ error }, event] = await Promise.all([searchParams, eventDetails(id, user.id)]);
  if (!event) notFound();

  const canEdit = event.ownerId === user.id || event.members.some((member) => member.role === "EDITOR");
  const budget = summarizeBudget(event.budgetUzs, event.guests, event.expenses);
  const categories = new Map<string, number>();
  for (const expense of event.expenses) categories.set(expense.category, (categories.get(expense.category) ?? 0) + expense.amountUzs);
  const chart = Array.from(categories, ([label, value]) => ({ label, value }));
  const amounts = [
    ["Jami byudjet", event.budgetUzs], ["Rejadagi xarajatlar", budget.planned],
    ["Tasdiqlangan xarajatlar", budget.committed], ["To‘langan", budget.paid],
    ["To‘lanmagan majburiyatlar", budget.unpaid], ["Qolgan byudjet", budget.remaining],
    ["Reja bo‘yicha qoldiq", budget.projectedRemaining], ["Mehmonga o‘rtacha", budget.costPerGuest],
  ] as const;

  return (
    <AccountShell title={event.name} name={user.name}>
      <p className="mt-4 text-stone-700">{eventTypes[event.type]} · {event.district?.name ?? event.region.name} · {event.guests} mehmon · {formatEventDate(event.startsAt)}</p>
      <Link className="mt-3 inline-block text-sm font-semibold text-bronze underline" href="/dashboard/events">Tadbirlarimga qaytish</Link>
      <Link className="ml-4 mt-3 inline-block text-sm font-semibold text-bronze underline" href={`/dashboard/events/${event.id}/coordination`}>Vazifalar, mehmonlar va taklifnoma</Link>
      {(event.type === "WEDDING" || event.type === "ENGAGEMENT") && <Link href={`/dashboard/events/${event.id}/sarpo`} className="ml-4 inline-block text-sm font-semibold text-bronze underline">Sarpo</Link>}
      <section className="mt-8"><h2 className="font-serif text-3xl">Byudjet</h2>
        <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">{amounts.map(([label, amount]) => <div key={label} className="rounded-2xl border border-bronze/15 bg-white p-4"><dt className="text-sm text-stone-700">{label}</dt><dd className="mt-1 font-bold">{formatUzs(amount)}</dd></div>)}</dl>
      </section>
      {chart.length > 0 && <section className="mt-6 rounded-3xl border border-bronze/15 bg-white p-6"><h2 className="mb-3 font-serif text-2xl">Toifalar bo‘yicha xarajatlar</h2><LedgerChart data={chart} /></section>}
      <section className="mt-8 rounded-3xl border border-bronze/15 bg-white p-6">
        <h2 className="font-serif text-3xl">Xarajatlar</h2>
        {event.expenses.length === 0 && <p className="mt-4 text-stone-700">Xarajatlar hali qo‘shilmagan.</p>}
        <ul className="divide-y divide-stone-200">{event.expenses.map((expense) => <li key={expense.id} className="flex flex-wrap justify-between gap-4 py-4"><div><p className="font-semibold">{expense.label} · {formatUzs(expense.amountUzs)}</p><p className="text-sm text-stone-700">{expense.category} · {expenseStatuses[expense.status]} · {expenseSides[expense.side]}</p>{canEdit && expense.source === "MANUAL" && <ExpenseEditor eventId={event.id} expense={expense} wedding={event.type === "WEDDING"} />}</div>{canEdit && expense.source === "MANUAL" && <form action={deleteExpense.bind(null, event.id, expense.id)}><button type="submit" className="text-sm font-semibold text-red-800 underline">O‘chirish</button></form>}</li>)}</ul>
        {canEdit && <form action={addExpense.bind(null, event.id)} className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="field">Xarajat nomi <input name="label" minLength={2} maxLength={120} required /></label>
          <label className="field">Toifa <input name="category" minLength={2} maxLength={80} required /></label>
          <label className="field">Miqdor (so‘m) <input name="amountUzs" type="number" min={1} max={2147483647} required /></label>
          <label className="field">Holat <select name="status">{Object.entries(expenseStatuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
          {event.type === "WEDDING" ? <label className="field">Tomon <select name="side">{Object.entries(expenseSides).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label> : <input type="hidden" name="side" value="SHARED" />}
          <div className="self-end"><button type="submit" className="primary-button">Xarajat qo‘shish</button></div>
        </form>}
        {error && <p role="alert" className="mt-3 text-red-800">Xarajat ma’lumotlarini tekshiring.</p>}
      </section>
    </AccountShell>
  );
}
