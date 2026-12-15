import { requireRole } from "../../../lib/current-user";
import { db } from "../../../lib/db";
import { formatUzs } from "../../../lib/currency";
import { AccountShell } from "../../account-shell";
import { createFood, saveCateringMenu } from "../../catalog-management";

export default async function Menus({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireRole("BUSINESS");
  const [query, business] = await Promise.all([
    searchParams, db.businessProfile.findUnique({ where: { ownerId: user.id }, include: { menus: { include: { items: { include: { item: true } } } } } }),
  ]);
  const items = business?.status === "APPROVED" ? await db.cateringItem.findMany({
    where: { isActive: true, OR: [{ businessId: business.id }, { businessId: null }] }, orderBy: { name: "asc" },
  }) : [];
  return <AccountShell title="Katering menyulari" name={user.name}>
    {query.error && <p role="alert" className="mt-4 text-red-800">Taom yoki menyu ma’lumotlarini tekshiring.</p>}
    {business?.status === "APPROVED" ? <div className="mt-6 grid items-start gap-5 lg:grid-cols-2">
      <section className="rounded-3xl border border-bronze/15 bg-white p-6"><h2 className="font-serif text-3xl">Yangi taom</h2>
        <form className="mt-4 grid gap-3 sm:grid-cols-2" action={createFood}>
          <label className="field">Nomi<input name="name" maxLength={100} required /></label><label className="field">Toifa<input name="category" maxLength={60} required /></label>
          <label className="field">Narx (so‘m)<input name="priceUzs" type="number" min={0} max={2147483647} required /></label><label className="field">Porsiya<input name="serving" type="number" min={1} max={100} required /></label>
          <label className="field">3D ko‘rinishi<select name="visual"><option value="BOWL">Kosa</option><option value="PLATE">Likopcha</option><option value="FRUIT">Meva</option><option value="DRINK">Ichimlik</option><option value="DESSERT">Shirinlik</option></select></label>
          <button className="primary-button self-end" type="submit">Taom qo‘shish</button>
        </form>
      </section>
      <section className="rounded-3xl border border-bronze/15 bg-white p-6"><h2 className="font-serif text-3xl">Menyu yaratish</h2>
        <form className="mt-4 grid gap-3" action={saveCateringMenu}>
          <label className="field">Nomi<input name="name" maxLength={110} required /></label>
          <label className="field">Paket<select name="tier"><option value="ECONOMY">Tejamkor</option><option value="STANDARD">Standart</option><option value="PREMIUM">Premium</option></select></label>
          <fieldset className="max-h-64 overflow-auto"><legend className="mb-2 text-sm font-semibold">Taomlar</legend>{items.map((item) => <label key={item.id} className="flex items-center gap-2 py-1 text-sm"><input type="checkbox" name="item" value={item.id} /> {item.name} · {formatUzs(item.priceUzs)}</label>)}</fieldset>
          <button className="primary-button justify-self-start" type="submit">Menyuni saqlash</button>
        </form>
        <ul className="mt-5 divide-y divide-stone-200">{business.menus.map((menu) => <li key={menu.id} className="py-3"><h3 className="font-semibold">{menu.name}</h3><p className="text-sm">{menu.items.map((entry) => entry.item.name).join(", ")}</p></li>)}</ul>
      </section>
    </div> : <p className="mt-6">Tasdiqlangan hamkor hisobi kerak.</p>}
  </AccountShell>;
}
