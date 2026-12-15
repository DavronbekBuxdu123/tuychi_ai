import Link from "next/link";
import type { CatalogService } from "../lib/catalog";
import { formatUzs, pricingUnits } from "../lib/currency";

export function ServiceCard({ service }: { service: CatalogService }) {
  return (
    <article className="flex h-full flex-col rounded-3xl border border-bronze/15 bg-white p-6">
      <p className="text-sm font-semibold text-bronze">{service.category.name}</p>
      <h3 className="mt-3 text-2xl font-semibold leading-tight">
        <Link className="hover:underline" href={`/services/${service.slug}`}>{service.name}</Link>
      </h3>
      <p className="mt-2 text-sm text-stone-600">{service.district.name} {service.business.isDemo && "· Demo e’lon"} {service.ratingCount > 0 && `· ${service.ratingAverage.toFixed(1)}/5`}</p>
      <p className="mt-4 flex-1 text-sm leading-relaxed text-stone-700">{service.description}</p>
      <p className="mt-6 font-bold">{formatUzs(service.priceUzs)} <span className="text-xs font-normal text-stone-600">{pricingUnits[service.pricingUnit]}</span></p>
    </article>
  );
}
