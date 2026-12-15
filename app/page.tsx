import { Suspense } from "react";
import { SectionSkeleton } from "../components/section-skeleton";
import { ArrowRight, ArrowUpRight, CalendarCheck, Camera, Heart, MapPin, Mic2, Search, Sparkles, Utensils, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { categoryPhoto, heroPhoto, tablePhoto } from "../lib/catalog-art";
import { catalogOptions, searchCatalog } from "../lib/catalog";
import { catalogFilters, catalogUrl } from "../lib/catalog-filters";
import { eventTypes } from "../lib/event-budget";
import { HomeCalculator } from "./home-calculator";
import { ReadyMenus } from "./ready-menus";
import { ServiceCard } from "./catalog-components";
import { SponsoredResults } from "./sponsored-results";

export const dynamic = "force-dynamic";

const mainCategories = ["venues", "music", "photo", "catering", "decor", "transport"];
const steps = [
  { icon: Sparkles, title: "Reja tuzing", text: "Tadbir, mehmonlar soni va byudjetni kiriting.", href: "/ai-planner" },
  { icon: Search, title: "Xizmatlarni toping", text: "Xizmatlarni narx, sig‘im va bo‘sh vaqt bo‘yicha taqqoslang.", href: "/services" },
  { icon: CalendarCheck, title: "Bron qiling", text: "Hamkordan tasdiq oling va xarajatlarni bir joyda kuzating.", href: "/dashboard/bookings" },
];

export default async function Home() {
  const [{ categories, regions }, venues, top] = await Promise.all([
    catalogOptions(),
    searchCatalog(catalogFilters({ region: "buxoro", category: "venues", sort: "rating" })),
    searchCatalog(catalogFilters({ region: "buxoro", rating: "4", sort: "rating" })),
  ]);
  const featured = [...venues.services.slice(0, 1), ...top.services.filter((item) => item.category.slug !== "venues")].slice(0, 3);
  const visibleServices = featured.length ? featured : venues.services.slice(0, 3);
  const photoCategories = mainCategories.flatMap((slug) => categories.filter((category) => category.slug === slug));
  const otherCategories = categories.filter((category) => !mainCategories.includes(category.slug));

  return <main>
    <div className="page-width home-top">
      <section className="home-hero">
        <Image src={heroPhoto} alt="" fill preload sizes="(max-width: 1280px) 100vw, 1200px" className="hero-photo" />
        <div className="hero-shade" />
        <div className="hero-copy">
          <p className="hero-kicker"><MapPin size={15} aria-hidden="true" /> Buxorodan butun O‘zbekistonga</p>
          <h1>Orzuingizdagi tadbirni <em>oson tashkil eting!</em></h1>
          <p className="hero-summary">To‘yxonadan dasturxongacha, tadbiringizga kerakli xizmatlarni bir joyda toping.</p>
          <div className="flex flex-wrap gap-3"><Link href="/ai-planner" className="primary-button gold-button"><Sparkles size={18} aria-hidden="true" /> AI bilan rejalash</Link><Link href="/services" className="hero-secondary">Xizmatlarni ko‘rish <ArrowRight size={17} aria-hidden="true" /></Link></div>
        </div>
        <span className="hero-image-note">Illyustrativ rasm</span>
      </section>
      <form action="/services" className="finder">
        <label className="field"><span><MapPin size={17} aria-hidden="true" /> Hudud</span><select name="region" defaultValue="buxoro"><option value="">Barcha hududlar</option>{regions.map((region) => <option key={region.id} value={region.slug}>{region.name}</option>)}</select></label>
        <label className="field"><span><Search size={17} aria-hidden="true" /> Qanday xizmat kerak?</span><input name="q" placeholder="To‘yxona, fotograf yoki katering" maxLength={100} /></label>
        <button className="primary-button" type="submit">Qidirish <ArrowRight size={17} aria-hidden="true" /></button>
      </form>
      <Suspense><SponsoredResults surface="HOME" /></Suspense>
    </div>

    <section className="page-width home-section">
      <div className="section-heading"><div><p className="eyebrow">Xizmatlar katalogi</p><h2>Tadbiringiz uchun hammasi</h2></div><Link href="/services" className="text-link">Barcha xizmatlar <ArrowUpRight size={16} aria-hidden="true" /></Link></div>
      <div className="category-grid">{photoCategories.map((category) => <Link key={category.id} href={catalogUrl({ category: category.slug })} className="category-card">
        <Image src={categoryPhoto(category.slug)!} alt="" fill sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 195px" />
        <span>{category.name} <ArrowUpRight size={16} aria-hidden="true" /></span>
      </Link>)}</div>
      {otherCategories.length > 0 && <div className="mt-4 flex flex-wrap items-center gap-2">{otherCategories.map((category) => <Link className="pill category-pill" key={category.id} href={catalogUrl({ category: category.slug })}>{category.name}</Link>)}<span className="ml-auto text-xs text-stone-600">Toifa rasmlari illyustrativ</span></div>}
    </section>

    {visibleServices.length > 0 && <section className="featured-band"><div className="page-width home-section">
      <div className="section-heading"><div><p className="eyebrow">Buxoro katalogi</p><h2>Tavsiya etilgan xizmatlar</h2></div><Link href={catalogUrl({ region: "buxoro" })} className="text-link">Buxoro xizmatlari <ArrowUpRight size={16} aria-hidden="true" /></Link></div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{visibleServices.map((service) => <ServiceCard key={service.id} service={service} />)}</div>
    </div></section>}

    <section className="page-width home-section">
      <div className="feature-grid">
        <article className="planner-feature ornament">
          <span className="feature-icon"><Sparkles aria-hidden="true" /></span>
          <p className="eyebrow">AI rejalashtiruvchi</p><h2>G‘oyadan tadbir rejasigacha</h2>
          <p>Tadbir turini tanlang. AI byudjetni taqsimlaydi va katalogdan mos xizmatlarni taklif qiladi.</p>
          <form action="/ai-planner" className="event-picker"><label className="field"><span>Tadbir turi</span><select name="group" defaultValue={eventTypes.WEDDING}>{Object.entries(eventTypes).map(([id, label]) => <option key={id}>{label}</option>)}</select></label><button className="primary-button gold-button" type="submit">Reja tuzish <ArrowRight size={17} aria-hidden="true" /></button></form>
        </article>
        <article className="table-feature">
          <Image src={tablePhoto} alt="" fill sizes="(max-width: 900px) 100vw, 600px" />
          <div className="table-shade" />
          <div className="table-feature-copy"><span className="feature-icon"><Utensils aria-hidden="true" /></span><p className="eyebrow">Interaktiv 3D</p><h2>Dasturxonni ko‘rib tanlang</h2><p>Bir stolni tuzing, taom miqdorini o‘zgartiring va barcha mehmonlar uchun narxni hisoblang.</p><Link className="hero-secondary" href="/table-builder">3D dasturxonni ochish <ArrowUpRight size={17} aria-hidden="true" /></Link></div>
          <span className="hero-image-note">Illyustrativ rasm</span>
        </article>
      </div>
    </section>

    <section className="page-width home-section pt-0">
      <div className="section-heading"><div><p className="eyebrow">Qanday ishlaydi</p><h2>Tadbir sari uch qadam</h2></div></div>
      <div className="grid gap-4 md:grid-cols-3">{steps.map(({ icon: Icon, title, text, href }) => <Link key={href} href={href} className="step-card"><Icon size={23} aria-hidden="true" /><h3>{title}</h3><p>{text}</p><ArrowUpRight className="step-arrow" size={18} aria-hidden="true" /></Link>)}</div>
    </section>
    <Suspense fallback={<div className="page-width"><SectionSkeleton /></div>}><ReadyMenus /></Suspense>
    <div className="page-width pb-14"><HomeCalculator /></div>
    <section className="page-width pb-16">
      <div className="partner-band ornament"><div><p className="eyebrow"><Heart size={15} aria-hidden="true" /> Hamkorlik</p><h2>Tadbir xizmatlarini ko‘rsatasizmi?</h2><p>Katalog e’loni, mavjudlik kalendari va bron so‘rovlarini bitta kabinetdan boshqaring.</p></div><Link href="/partners" className="primary-button gold-button">Hamkor bo‘lish <ArrowRight size={17} aria-hidden="true" /></Link></div>
      <div className="mt-7 grid gap-4 sm:grid-cols-2"><details className="faq"><summary><Users size={18} aria-hidden="true" /> Bron qachon tasdiqlanadi?</summary><p>Hamkor so‘rovni tasdiqlagach, tanlangan vaqt kalendarda band bo‘ladi.</p></details><details className="faq"><summary><Camera size={18} aria-hidden="true" /> E’lonlardagi rasmlar haqiqiymi?</summary><p>Namunaviy fotosuratlarda «Illyustrativ rasm» belgisi bor. Hamkor joylagan rasmlar xizmat sahifasida ko‘rinadi.</p></details></div>
      <Link className="text-link mt-5" href="/customs"><Mic2 size={16} aria-hidden="true" /> Hududiy urf-odatlar</Link>
    </section>
  </main>;
}
