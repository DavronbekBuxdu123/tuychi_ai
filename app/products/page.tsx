import { SponsoredResults } from "../sponsored-results";
import Link from "next/link";
import { db } from "../../lib/db";
import { formatUzs } from "../../lib/currency";

export default async function Products({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const { q, category } = await searchParams;
  const term = typeof q === "string" ? q.trim().slice(0, 100) : "";
  const [products, categories] = await Promise.all([
    db.product.findMany({
      where: {
        isPublished: true, isSuspended: false, business: { status: "APPROVED" },
        category: category ? { slug: category } : undefined,
        OR: term ? [{ name: { contains: term } }, { description: { contains: term } }] : undefined,
      },
      include: { business: { select: { name: true, isDemo: true } }, category: { select: { name: true } } },
      orderBy: [{ createdAt: "desc" }, { slug: "asc" }], take: 60,
    }),
    db.category.findMany({ where: { products: { some: { isPublished: true, isSuspended: false } } }, orderBy: { name: "asc" } }),
  ]);

  return <main className="page-width py-12"><h1 className="font-serif text-5xl">Tadbir mahsulotlari</h1>
    <form action="/products" className="mt-6 grid gap-3 rounded-2xl border border-bronze/15 bg-white p-5 sm:grid-cols-3">
      <label className="field">Mahsulot<input name="q" defaultValue={term} maxLength={100} /></label>
      <label className="field">Toifa<select name="category" defaultValue={category ?? ""}><option value="">Barchasi</option>{categories.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}</select></label>
      <div className="self-end"><button className="primary-button" type="submit">Qidirish</button></div>
    </form>
    <SponsoredResults surface="PRODUCTS" />
    <p className="mt-5 text-sm">{products.length} ta mahsulot</p>
    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{products.map((product) => <article key={product.id} className="rounded-3xl border border-bronze/15 bg-white p-6">
      <p className="text-sm font-semibold text-bronze">{product.category.name} {product.business.isDemo && "· Demo mahsulot"}</p>
      <h2 className="mt-3 font-serif text-2xl"><Link href={`/products/${product.slug}`} className="hover:underline">{product.name}</Link></h2>
      <p className="mt-2 text-sm">{product.description}</p><p className="mt-4 font-bold">{formatUzs(product.priceUzs)}</p>
    </article>)}</div>
  </main>;
}
