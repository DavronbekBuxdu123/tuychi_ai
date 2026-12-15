import Link from "next/link";
import { SponsoredResults } from "../sponsored-results";
import { ServiceCard } from "../catalog-components";
import { catalogOptions, searchCatalog } from "../../lib/catalog";
import { catalogFilters, catalogUrl } from "../../lib/catalog-filters";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ServicesPage({ searchParams }: Props) {
  const filters = catalogFilters(await searchParams);
  const [{ regions, categories }, { services, total, page, pageCount }] = await Promise.all([
    catalogOptions(), searchCatalog(filters),
  ]);
  const districts = regions.filter((region) => !filters.region || region.slug === filters.region)
    .flatMap((region) => region.districts);

  return (
    <main className="page-width py-12 sm:py-16">
      <header className="catalog-heading"><p className="eyebrow">To‘ychi AI katalogi</p><h1>Tadbir xizmatlari</h1><p className="mt-3 text-stone-700">Hudud, narx, sig‘im va sana bo‘yicha mos xizmatlarni toping.</p></header>
      <form action="/services" className="catalog-filter mt-6 grid gap-4 rounded-3xl border border-bronze/15 bg-white p-6 sm:grid-cols-2 lg:grid-cols-4">
        <label className="field sm:col-span-2">Xizmat nomi <input name="q" defaultValue={filters.q} placeholder="Masalan, to‘yxona yoki fotograf" maxLength={100} /></label>
        <label className="field">Hudud <select name="region" defaultValue={filters.region}><option value="">Barcha hududlar</option>{regions.map((region) => <option key={region.id} value={region.slug}>{region.name}</option>)}</select></label>
        <label className="field">Tuman yoki shahar <select name="district" defaultValue={filters.district}><option value="">Barcha tumanlar</option>{districts.map((district) => <option key={district.id} value={district.slug}>{district.name}</option>)}</select></label>
        <label className="field">Toifa <select name="category" defaultValue={filters.category}><option value="">Barcha toifalar</option>{categories.map((category) => <option key={category.id} value={category.slug}>{category.name}</option>)}</select></label>
        <label className="field">Eng kam narx <input type="number" min={0} max={2147483647} name="min" defaultValue={filters.min} /></label>
        <label className="field">Eng yuqori narx <input type="number" min={0} max={2147483647} name="max" defaultValue={filters.max} /></label>
        <label className="field">Kamida nechta mehmon <input type="number" min={1} max={100000} name="capacity" defaultValue={filters.capacity} /></label>
        <label className="field">Saralash <select name="sort" defaultValue={filters.sort}><option value="featured">Yangi e’lonlar</option><option value="price-asc">Arzonidan boshlab</option><option value="price-desc">Qimmatidan boshlab</option><option value="rating">Reyting</option></select></label>
        <label className="field">Eng kam reyting<select name="rating" defaultValue={filters.rating ?? 0}><option value={0}>Barcha reytinglar</option>{[3, 4, 5].map((rating) => <option key={rating} value={rating}>{rating}+</option>)}</select></label>
        <label className="field">Bo‘sh vaqt boshlanishi<input type="datetime-local" name="from" defaultValue={filters.from} /></label>
        <label className="field">Bo‘sh vaqt tugashi<input type="datetime-local" name="to" defaultValue={filters.to} /></label>
        <div className="flex flex-wrap items-end gap-4 sm:col-span-2">
          <button className="primary-button" type="submit">Qidirish</button>
          <Link href="/services" className="py-3 text-sm font-semibold text-bronze underline">Tozalash</Link>
        </div>
      </form>
      <SponsoredResults surface="SERVICES" region={filters.region} />
      <p className="mb-4 mt-10 text-sm font-medium text-stone-700">{total} ta xizmat topildi</p>
      {services.length ? (
        <form action="/services/compare">
          <div aria-label="Qidiruv natijalari" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => <div className="flex flex-col" key={service.id}><ServiceCard service={service} /><label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" name="id" value={service.id} /> Taqqoslash uchun tanlash</label></div>)}
          </div>
          <button className="primary-button mt-4" type="submit">Tanlanganlarni taqqoslash</button>
        </form>
      ) : <p className="rounded-3xl border border-bronze/15 p-8">Mos xizmat topilmadi. Qidiruv filtrlarini o‘zgartiring.</p>}
      {pageCount > 1 && (
        <nav className="mt-8 flex items-center justify-center gap-5 text-sm" aria-label="Natija sahifalari">
          {page > 1 && <Link className="underline" href={catalogUrl({ ...filters, page: page - 1 })}>Oldingi</Link>}
          <span>{page} / {pageCount}</span>
          {page < pageCount && <Link className="underline" href={catalogUrl({ ...filters, page: page + 1 })}>Keyingi</Link>}
        </nav>
      )}
    </main>
  );
}
