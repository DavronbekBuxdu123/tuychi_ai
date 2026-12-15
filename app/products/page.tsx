import { containsText } from "../../lib/database-url";
import { SponsoredResults } from "../sponsored-results";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { productPhoto } from "../../lib/catalog-art";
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
        OR: term ? [{ name: containsText(term) }, { description: containsText(term) }] : undefined,
      },
      include: { business: { select: { name: true, isDemo: true } }, category: { select: { name: true } }, images: { take: 1, orderBy: { id: "asc" }, select: { path: true, alt: true } } },
      orderBy: [{ createdAt: "desc" }, { slug: "asc" }], take: 60,
    }),
    db.category.findMany({ where: { products: { some: { isPublished: true, isSuspended: false } } }, orderBy: { name: "asc" } }),
  ]);

  return <main className="page-width py-12"><header className="catalog-heading"><p className="eyebrow">To‘ychi AI katalogi</p><h1>Tadbir mahsulotlari</h1><p className="mt-3 text-stone-700">Sovg‘alar, taklifnomalar va tadbir anjomlari.</p></header>
    <form action="/products" className="mt-6 grid gap-3 rounded-2xl border border-bronze/15 bg-white p-5 sm:grid-cols-3">
      <label className="field">Mahsulot<input name="q" defaultValue={term} maxLength={100} /></label>
      <label className="field">Toifa<select name="category" defaultValue={category ?? ""}><option value="">Barchasi</option>{categories.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}</select></label>
      <div className="self-end"><button className="primary-button" type="submit">Qidirish</button></div>
    </form>
    <SponsoredResults surface="PRODUCTS" />
    <p className="mt-5 text-sm">{products.length} ta mahsulot</p>
    {!products.length && <p className="mt-4 rounded-2xl border border-bronze/15 bg-white p-5">Bu qidiruv bo‘yicha mahsulot topilmadi.</p>}
    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{products.map((product) => {
      const uploaded = product.images[0];
      const photo = uploaded?.path ?? (product.business.isDemo ? productPhoto(product.slug) : undefined);
      const href = `/products/${product.slug}`;
      return <article key={product.id} className="market-card">
        {photo && <div className="market-photo">
          <Image src={photo} fill alt={uploaded?.alt ?? ""} unoptimized={photo.startsWith("/api/media/")} sizes="(max-width: 640px) 95vw, (max-width: 1024px) 47vw, 380px" />
          {!uploaded && <span className="image-note">Illyustrativ rasm</span>}
        </div>}
        <div className="market-body">
          <div className="flex flex-wrap items-center justify-between gap-2"><p className="eyebrow">{product.category.name}</p>{product.business.isDemo && <span className="pill">Demo mahsulot</span>}</div>
          <h2 className="mt-2 font-serif text-2xl"><Link href={href} className="hover:underline">{product.name}</Link></h2>
          <p className="market-description">{product.description}</p>
          <div className="market-bottom">
            <div><p className="market-price">{formatUzs(product.priceUzs)}</p><p className="text-xs text-stone-600">{product.stock > 0 ? `${product.stock} dona mavjud` : "Omborda tugagan"}</p></div>
            <Link href={href} className="view-button market-action" aria-label={`${product.name} tafsilotlari`}><ArrowUpRight size={19} aria-hidden="true" /></Link>
          </div>
        </div>
      </article>;
    })}</div>
  </main>;
}
