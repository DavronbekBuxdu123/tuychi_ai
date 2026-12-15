import { requireRole } from "../../../lib/current-user";
import { db } from "../../../lib/db";
import { AccountShell } from "../../account-shell";
import { suspendProduct } from "../../product-actions";

export default async function AdminProducts() {
  const user = await requireRole("ADMIN");
  const items = await db.product.findMany({ include: { business: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 100 });
  return <AccountShell title="Mahsulotlar nazorati" name={user.name}><ul className="mt-6 space-y-3">{items.map((item) => <li key={item.id} className="flex flex-wrap justify-between gap-4 rounded-2xl border border-bronze/15 bg-white p-5"><div><p className="font-bold">{item.name}</p><p className="text-sm">{item.business.name} · {item.stock} dona</p></div><form action={suspendProduct.bind(null, item.id, !item.isSuspended)}><button type="submit" className="text-sm text-bronze underline">{item.isSuspended ? "Tiklash" : "Moderatsiyada yashirish"}</button></form></li>)}</ul></AccountShell>;
}
