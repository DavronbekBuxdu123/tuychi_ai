import Image from "next/image";
import Link from "next/link";
import hero from "../public/images/buxoro-venue.png";
import { catalogOptions, searchCatalog } from "../lib/catalog";
import { catalogFilters, catalogUrl } from "../lib/catalog-filters";
import { ServiceCard } from "./catalog-components";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [{ categories, regions }, { services }] = await Promise.all([
    catalogOptions(), searchCatalog(catalogFilters({ region: "buxoro", category: "venues" })),
  ]);

  return (
    <main>
      <section className="page-width grid gap-10 py-10 sm:py-14 lg:grid-cols-[1fr_1fr] lg:items-center lg:py-20">
        <div>
          <p className="mb-5 text-sm font-semibold tracking-wide text-bronze">Buxorodan butun O‘zbekistonga!</p>
          <h1 className="max-w-xl font-serif text-5xl leading-[1.04] tracking-tight md:text-6xl xl:text-7xl">Orzuingizdagi tadbirni oson tashkil eting!</h1>
          <p className="mt-5 text-lg text-stone-700">Har qanday tadbir. Barcha xizmatlar. Bitta platforma.</p>
          <form action="/services" className="mt-8 grid gap-3 rounded-3xl border border-bronze/15 bg-white p-4 shadow-sm sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <label className="field">Hudud <select name="region" defaultValue="buxoro"><option value="">Barcha hududlar</option>{regions.map((region) => <option key={region.id} value={region.slug}>{region.name}</option>)}</select></label>
            <label className="field">Xizmat <input name="q" placeholder="Xizmat nomi" maxLength={100} /></label>
            <button className="primary-button" type="submit">Qidirish</button>
          </form>
          <Link href="/ai-planner" className="mt-5 inline-block font-semibold text-bronze underline">AI bilan tadbirni rejalashtirish</Link>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-stone-800 shadow-xl">
          <Image src={hero} alt="Buxoro uslubidagi gullar va shamlar bilan bezatilgan tantanalar zali" fill preload sizes="(max-width: 1023px) 100vw, 52vw" className="object-cover" />
        </div>
      </section>
      <section className="page-width pb-12">
        <h2 className="font-serif text-4xl">Xizmat toifalari</h2>
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => <Link key={category.id} href={catalogUrl({ category: category.slug })} className="flex min-h-20 items-center rounded-2xl border border-bronze/15 bg-white px-4 font-semibold text-bronze transition hover:border-bronze hover:bg-champagne/15">{category.name}</Link>)}
        </div>
      </section>
      {services.length > 0 && <section className="page-width pb-16"><div className="mb-5 flex flex-wrap items-end justify-between gap-4"><h2 className="font-serif text-4xl">Buxorodagi tadbir zallari</h2><Link className="font-semibold text-bronze underline" href={catalogUrl({ region: "buxoro", category: "venues" })}>Barcha zallar</Link></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{services.slice(0, 3).map((service) => <ServiceCard key={service.id} service={service} />)}</div></section>}
    </main>
  );
}
