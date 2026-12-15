import Link from "next/link";
import { db } from "../../../lib/db";
import { formatUzs, pricingUnits } from "../../../lib/currency";
import { catalogInclude } from "../../../lib/catalog";

export default async function Compare({ searchParams }: { searchParams: Promise<{ id?: string | string[] }> }) {
  const { id } = await searchParams;
  const ids = [...new Set(Array.isArray(id) ? id : id ? [id] : [])].filter((value) => value.length <= 100).slice(0, 4);
  const services = await db.service.findMany({
    where: { id: { in: ids }, isPublished: true, isSuspended: false, business: { status: "APPROVED" } }, include: catalogInclude, orderBy: { name: "asc" },
  });
  return <main className="page-width py-12"><h1 className="font-serif text-5xl">Xizmatlarni taqqoslash</h1>
    <Link className="mt-4 inline-block text-bronze underline" href="/services">Katalogga qaytish</Link>
    {services.length < 2 ? <p className="mt-5">Katalogdan kamida ikki xizmatni belgilang.</p> :
      <div className="mt-6 overflow-auto rounded-2xl border border-bronze/15 bg-white"><table className="w-full min-w-[38rem] text-left">
        <thead><tr><th scope="col" className="p-4">Xususiyat</th>{services.map((service) => <th scope="col" className="p-4" key={service.id}><Link className="text-bronze underline" href={`/services/${service.slug}`}>{service.name}</Link></th>)}</tr></thead>
        <tbody>{[
          ["Narx", (service: typeof services[number]) => `${formatUzs(service.priceUzs)} / ${pricingUnits[service.pricingUnit]}`],
          ["Hudud", (service: typeof services[number]) => `${service.district.region.name}, ${service.district.name}`],
          ["Sig‘im", (service: typeof services[number]) => service.capacity ? `${service.capacity} kishi` : "—"],
          ["Reyting", (service: typeof services[number]) => service.ratingCount ? service.ratingAverage.toFixed(1) : "—"],
        ].map(([label, value]) => <tr key={label as string} className="border-t border-stone-200"><th scope="row" className="p-4">{label as string}</th>{services.map((service) => <td key={service.id} className="p-4">{(value as (service: typeof services[number]) => string)(service)}</td>)}</tr>)}</tbody>
      </table></div>}
  </main>;
}
