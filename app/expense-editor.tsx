import { updateExpense } from "./event-actions";
import { expenseSides, expenseStatuses } from "../lib/event-budget";

type Expense = {
  id: string; label: string; amountUzs: number; category: string;
  status: keyof typeof expenseStatuses; side: keyof typeof expenseSides;
};

export function ExpenseEditor({ eventId, expense, wedding }: { eventId: string; expense: Expense; wedding: boolean }) {
  return <details className="mt-2">
    <summary className="cursor-pointer text-sm font-semibold text-bronze underline">Tahrirlash</summary>
    <form action={updateExpense.bind(null, eventId, expense.id)} className="mt-3 grid gap-3 sm:grid-cols-2">
      <label className="field">Nomi<input name="label" defaultValue={expense.label} minLength={2} maxLength={120} required /></label>
      <label className="field">Toifa<input name="category" defaultValue={expense.category} minLength={2} maxLength={80} required /></label>
      <label className="field">Miqdor (so‘m)<input type="number" name="amountUzs" min={1} max={2147483647} defaultValue={expense.amountUzs} required /></label>
      <label className="field">Holat<select name="status" defaultValue={expense.status}>{Object.entries(expenseStatuses).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select></label>
      {wedding ? <label className="field">Tomon<select name="side" defaultValue={expense.side}>{Object.entries(expenseSides).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select></label> : <input type="hidden" name="side" value="SHARED" />}
      <div className="self-end"><button className="primary-button" type="submit">Saqlash</button></div>
    </form>
  </details>;
}
