import { ArrowUpRight, MapPin, Star, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { CatalogService } from "../lib/catalog";
import { demoServicePhoto, isIllustrativeServicePhoto } from "../lib/catalog-art";
import { formatUzs, pricingUnits } from "../lib/currency";

export function ServiceCard({ service }: { service: CatalogService }) {
  const uploaded = service.images?.[0];
  const photo = uploaded?.path ?? (service.business.isDemo ? demoServicePhoto(service.slug) : undefined);
  return <article className="market-card">
    {photo && <div className="market-photo">
      <Image src={photo} fill alt={uploaded?.alt ?? ""} unoptimized={photo.startsWith("/api/media/")} sizes="(max-width: 640px) 95vw, (max-width: 1024px) 47vw, 380px" />
      {isIllustrativeServicePhoto(photo) && <span className="image-note">Illyustrativ rasm</span>}
    </div>}
    <div className="market-body">
      <div className="flex flex-wrap items-center justify-between gap-2"><p className="eyebrow">{service.category.name}</p>{service.business.isDemo && <span className="pill">Demo e’lon</span>}</div>
      <h3><Link href={`/services/${service.slug}`}>{service.name}</Link></h3>
      <div className="market-meta"><span><MapPin size={15} aria-hidden="true" />{service.district.name}</span>{service.capacity && <span><Users size={15} aria-hidden="true" />{service.capacity} mehmon</span>}{service.ratingCount > 0 && <span><Star size={15} aria-hidden="true" />{service.ratingAverage.toFixed(1)}</span>}</div>
      <p className="market-description">{service.description}</p>
      <div className="market-bottom"><div><p className="market-price">{formatUzs(service.priceUzs)}</p><p className="text-xs text-stone-600">{pricingUnits[service.pricingUnit]}</p></div>
        <Link href={`/services/${service.slug}`} className="view-button market-action" aria-label={`${service.name} tafsilotlari`}><ArrowUpRight size={19} aria-hidden="true" /></Link>
      </div>
    </div>
  </article>;
}
