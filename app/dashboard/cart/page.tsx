import Link from "next/link";
import { requireRole } from "../../../lib/current-user";
import { db } from "../../../lib/db";
import { formatUzs } from "../../../lib/currency";
import { paymentMethods } from "../../../lib/booking-core";
import { AccountShell } from "../../account-shell";
import { cartQuantity, checkoutCart } from "../../product-actions";

const messages: Record<string, string> = {
  quantity: "Mahsulot miqdorini tekshiring.", stock: "Ba’zi mahsulotlar qolmagan yoki mavjud emas.",
  payment: "Demo to‘lovni tasdiqlang.", empty: "Savat bo‘sh.", total: "Jami summa chegaradan oshdi.",
};

export default async function Cart({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireRole("CUSTOMER");
  const { error } = await searchParams;
  const lines = await db.cartItem.findMany({ where: { userId: user.id }, include: { product: true } });
  const total = lines.reduce((sum, line) => sum + line.product.priceUzs * line.quantity, 0);

  return <AccountShell title="Savatcha" name={user.name}>
    {error && <p role="alert" className="mt-4 text-red-800">{messages[error] ?? messages.quantity}</p>}
    {lines.length === 0 ? <Link className="primary-button mt-6" href="/products">Mahsulotlarni ko‘rish</Link> :
      <div className="mt-6 grid items-start gap-5 lg:grid-cols-2">
        <ul className="divide-y divide-stone-200 rounded-2xl border border-bronze/15 bg-white p-6">{lines.map((line) => <li className="py-3" key={line.productId}>
          <Link className="font-bold text-bronze underline" href={`/products/${line.product.slug}`}>{line.product.name}</Link>
          <p className="mt-1 text-sm">{line.quantity} × {formatUzs(line.product.priceUzs)}</p>
          <form className="mt-2 flex flex-wrap items-end gap-3" action={cartQuantity.bind(null, line.productId)}><label className="field w-24">Miqdor<input name="quantity" type="number" min={0} max={100} defaultValue={line.quantity} required /></label><button className="view-button" type="submit">Yangilash</button></form>
          <form action={cartQuantity.bind(null, line.productId)}><input type="hidden" name="quantity" value={0} /><button className="mt-2 text-sm text-red-800 underline" type="submit">Olib tashlash</button></form>
        </li>)}</ul>
        <form className="grid gap-4 rounded-2xl border border-bronze/15 bg-white p-6" action={checkoutCart}>
          <h2 className="font-serif text-3xl">Jami {formatUzs(total)}</h2><p className="text-sm">Bu demo to‘lov. Haqiqiy pul yechilmaydi.</p>
          <label className="field">Usul<select name="method">{Object.entries(paymentMethods).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="confirm" value="yes" required /> Demo buyurtmani tasdiqlayman</label>
          <button className="primary-button justify-self-start" type="submit">Demo buyurtma berish</button>
        </form>
      </div>}
  </AccountShell>;
}
