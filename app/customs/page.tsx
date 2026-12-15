import { db } from "../../lib/db";

export default async function Customs({ searchParams }: { searchParams: Promise<{ region?: string }> }) {
  const { region } = await searchParams;
  const [regions, customs] = await Promise.all([
    db.region.findMany({ orderBy: { name: "asc" }, select: { id: true, slug: true, name: true } }),
    db.regionalCustom.findMany({ where: region ? { region: { slug: region } } : {}, include: { region: { select: { name: true } } }, orderBy: { title: "asc" } }),
  ]);
  return <main className="page-width py-12"><h1 className="font-serif text-5xl">Hududiy urf-odatlar</h1>
    <p className="mt-4 text-stone-700">Tavsiya etilgan variantlarni oilangiz va tadbir hamkorlari bilan kelishib tanlang.</p>
    <form className="mt-6 flex max-w-sm items-end gap-3"><label className="field flex-1">Hudud<select name="region" defaultValue={region ?? ""}><option value="">Barcha hududlar</option>{regions.map((item) => <option value={item.slug} key={item.id}>{item.name}</option>)}</select></label><button className="primary-button" type="submit">Ko‘rish</button></form>
    {customs.length === 0 && <p className="mt-6">Bu hudud bo‘yicha tavsiyalar hali yo‘q.</p>}
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{customs.map((item) => <article className="rounded-3xl border border-bronze/15 bg-white p-6" key={item.id}><p className="text-sm text-bronze">{item.region.name} · {item.ceremony} {item.isDemo && "· Demo tavsiya"}</p><h2 className="mt-3 font-serif text-2xl">{item.title}</h2><p className="mt-2">{item.detail}</p></article>)}</div>
  </main>;
}
