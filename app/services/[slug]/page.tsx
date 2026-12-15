import Link from "next/link";
import { notFound } from "next/navigation";
import { currentUser } from "../../../lib/current-user";
import { db } from "../../../lib/db";
import { setFavorite } from "../../community-actions";
import { BookingPanel } from "../../booking-panel";
import { ServiceCard } from "../../catalog-components";
import { relatedServices, serviceDetails } from "../../../lib/catalog";
import { formatUzs, pricingUnits } from "../../../lib/currency";

export const dynamic = "force-dynamic";

export default async function ServicePage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ error?: string }> }) {
  const [{ slug }, { error }] = await Promise.all([params, searchParams]);
  const service = await serviceDetails(slug);
  if (!service) notFound();
  const [related, user, reviews] = await Promise.all([
    relatedServices(service), currentUser(),
    db.review.findMany({ where: { serviceId: service.id, status: "APPROVED" }, orderBy: { createdAt: "desc" }, take: 12 }),
  ]);
  const favorite = user?.role === "CUSTOMER" && await db.favorite.findUnique({
    where: { userId_serviceId: { userId: user.id, serviceId: service.id } },
  });

  return (
    <main className="page-width py-12 sm:py-16">
      <Link href="/services" className="text-sm font-semibold text-bronze underline">Xizmatlarga qaytish</Link>
      <article className="my-8 rounded-3xl border border-bronze/15 bg-white p-7 sm:p-12">
        <p className="font-semibold text-bronze">{service.category.name} {service.business.isDemo && "· Demo e’lon"}</p>
        <h1 className="mt-3 max-w-4xl font-serif text-4xl sm:text-6xl">{service.name}</h1>
        <p className="mt-4 text-lg text-stone-700">{service.description}</p>
        <dl className="mt-8 grid gap-6 border-t border-bronze/15 pt-8 sm:grid-cols-2">
          <div><dt className="text-sm text-stone-600">Narx</dt><dd className="mt-1 text-xl font-bold">{formatUzs(service.priceUzs)} <span className="text-sm font-normal">{pricingUnits[service.pricingUnit]}</span></dd></div>
          <div><dt className="text-sm text-stone-600">Manzil</dt><dd className="mt-1 font-semibold">{service.district.region.name}, {service.district.name}</dd></div>
          <div><dt className="text-sm text-stone-600">Hamkor</dt><dd className="mt-1 font-semibold">{service.business.name}</dd></div>
          {service.capacity && <div><dt className="text-sm text-stone-600">Sig‘imi</dt><dd className="mt-1 font-semibold">{service.capacity} mehmon</dd></div>}
        </dl>
      </article>
      {user?.role === "CUSTOMER" && <form action={setFavorite.bind(null, service.slug, !favorite)}><button className="primary-button" type="submit">{favorite ? "Saralanganlardan olib tashlash" : "Saralanganlarga qo‘shish"}</button></form>}
      {reviews.length > 0 && <section className="my-6 rounded-3xl border border-bronze/15 bg-white p-6"><h2 className="font-serif text-3xl">Sharhlar · {service.ratingAverage.toFixed(1)}/5</h2><ul className="mt-3 divide-y divide-stone-200">{reviews.map((review) => <li className="py-3" key={review.id}><p className="font-bold">{review.rating}/5 {review.isDemo && "· Demo sharh"}</p><p className="mt-1">{review.comment}</p></li>)}</ul></section>}
      <BookingPanel serviceId={service.id} slug={service.slug} error={error} />
      {related.length > 0 && <section><h2 className="mb-5 font-serif text-3xl">O‘xshash xizmatlar</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{related.map((item) => <ServiceCard key={item.id} service={item} />)}</div></section>}
    </main>
  );
}
