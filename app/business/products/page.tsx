import { addCatalogPhoto } from "../../catalog-management";
import type { Product } from "../../../generated/prisma/client";
import { requireRole } from "../../../lib/current-user";
import { db } from "../../../lib/db";
import { AccountShell } from "../../account-shell";
import { publishProduct, saveProduct } from "../../product-actions";

export default async function BusinessProducts({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireRole("BUSINESS");
  const [{ error }, business, categories] = await Promise.all([
    searchParams,
    db.businessProfile.findUnique({ where: { ownerId: user.id }, include: { products: { orderBy: { name: "asc" } } } }),
    db.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  function form(product?: Product) {
    return <form action={saveProduct.bind(null, product?.id ?? null)} className="mt-4 grid gap-3 sm:grid-cols-2">
      <label className="field">Nomi<input name="name" defaultValue={product?.name} minLength={2} maxLength={120} required /></label>
      <label className="field">Toifa<select name="categoryId" defaultValue={product?.categoryId} required>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>
      <label className="field sm:col-span-2">Tavsif<textarea name="description" minLength={8} maxLength={1600} defaultValue={product?.description} required /></label>
      <label className="field">Narx (so‘m)<input name="priceUzs" type="number" min={0} max={2147483647} defaultValue={product?.priceUzs} required /></label>
      <label className="field">Ombordagi miqdor<input name="stock" type="number" min={0} max={100000} defaultValue={product?.stock} required /></label>
      <button type="submit" className="primary-button justify-self-start">{product ? "Saqlash" : "Mahsulot yaratish"}</button>
    </form>;
  }
  return <AccountShell title="Mahsulotlarim" name={user.name}>
    {error && <p role="alert" className="mt-4 text-red-800">Mahsulot ma’lumotlarini tekshiring.</p>}
    {business?.status === "APPROVED" ? <div className="mt-6 grid items-start gap-5 lg:grid-cols-2">
      <section className="rounded-3xl border border-bronze/15 bg-white p-6"><h2 className="font-serif text-3xl">Yangi mahsulot</h2>{form()}</section>
      <div className="space-y-4">{business.products.map((product) => <article className="rounded-3xl border border-bronze/15 bg-white p-6" key={product.id}>
        <details><summary className="cursor-pointer font-bold">{product.name} · {product.stock} dona</summary>{form(product)}</details>
        {product.isSuspended ? <p className="mt-2 text-sm text-red-800">Administrator tomonidan yashirilgan</p> : <form className="mt-3" action={publishProduct.bind(null, product.id, !product.isPublished)}><button className="text-sm font-semibold text-bronze underline" type="submit">{product.isPublished ? "Yashirish" : "E’lon qilish"}</button></form>}
        <details className="mt-4"><summary className="cursor-pointer text-sm text-bronze underline">Mahsulot rasmi</summary><form action={addCatalogPhoto.bind(null, "product", product.id)} className="mt-3 grid gap-3"><label className="field">Rasm (850 KB gacha)<input type="file" name="photo" accept="image/jpeg,image/png,image/webp" required /></label><label className="field">Rasm tavsifi<input name="alt" minLength={2} maxLength={120} required /></label><button className="primary-button justify-self-start" type="submit">Rasm qo‘shish</button></form></details>
      </article>)}</div>
    </div> : <p className="mt-6">Avval administrator hamkor hisobini tasdiqlashi kerak.</p>}
  </AccountShell>;
}
