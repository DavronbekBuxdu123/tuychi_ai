import { demoServicePhoto, isIllustrativeServicePhoto } from "../../../lib/catalog-art";
import { demoServiceNotes, serviceQuestions } from "../../../lib/catalog-content";
import Image from "next/image";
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
  const demoPhoto = service.business.isDemo ? demoServicePhoto(slug) : undefined;
  const images = service.images.length ? service.images : demoPhoto ? [{ id: slug, path: demoPhoto, alt: "" }] : [];
  const note = service.business.isDemo && slug.startsWith("demo-") ? demoServiceNotes[slug.slice(5)] : undefined;
  const questions = serviceQuestions[service.category.slug];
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
        {images.length > 0 && <div className={images.length === 1 ? "mt-6 max-w-3xl" : "mt-6 grid gap-4 sm:grid-cols-2"}>{images.map((entry) => <figure className="relative" key={entry.id}><Image className="aspect-[4/3] w-full rounded-2xl bg-ivory object-cover" src={entry.path} alt={entry.alt} width={700} height={525} unoptimized={entry.path.startsWith("/api/media/")} />{isIllustrativeServicePhoto(entry.path) && <figcaption className="image-note">Illyustrativ rasm</figcaption>}</figure>)}</div>}
        <dl className="mt-8 grid gap-6 border-t border-bronze/15 pt-8 sm:grid-cols-2">
          <div><dt className="text-sm text-stone-600">Narx</dt><dd className="mt-1 text-xl font-bold">{formatUzs(service.priceUzs)} <span className="text-sm font-normal">{pricingUnits[service.pricingUnit]}</span></dd></div>
          <div><dt className="text-sm text-stone-600">Manzil</dt><dd className="mt-1 font-semibold">{service.district.region.name}, {service.district.name}</dd></div>
          <div><dt className="text-sm text-stone-600">Hamkor</dt><dd className="mt-1 font-semibold">{service.business.name}</dd></div>
          {service.capacity && <div><dt className="text-sm text-stone-600">Sig‘imi</dt><dd className="mt-1 font-semibold">{service.capacity} mehmon</dd></div>}
        </dl>
        {service.business.contact && <p className="mt-5 text-sm">Hamkor bilan bog‘lanish: {service.business.contact}</p>}
        {service.business.description && <p className="mt-2 text-sm">{service.business.description}</p>}
      </article>
      {service.packages.length > 0 && <section className="mb-6 rounded-3xl border border-bronze/15 bg-white p-6"><h2 className="font-serif text-3xl">Xizmat paketlari</h2><ul className="mt-3 divide-y divide-stone-200">{service.packages.map((entry) => <li key={entry.id} className="py-3"><p className="font-bold">{entry.name} · {formatUzs(entry.priceUzs)}</p><p className="mt-1 text-sm">{entry.description}</p></li>)}</ul></section>}
      {user?.role === "CUSTOMER" && <form action={setFavorite.bind(null, service.slug, !favorite)}><button className="primary-button" type="submit">{favorite ? "Saralanganlardan olib tashlash" : "Saralanganlarga qo‘shish"}</button></form>}
      {reviews.length > 0 && <section className="my-6 rounded-3xl border border-bronze/15 bg-white p-6"><h2 className="font-serif text-3xl">Sharhlar · {service.ratingAverage.toFixed(1)}/5</h2><ul className="mt-3 divide-y divide-stone-200">{reviews.map((review) => <li className="py-3" key={review.id}><p className="font-bold">{review.rating}/5 {review.isDemo && "· Demo sharh"}</p><p className="mt-1">{review.comment}</p></li>)}</ul></section>}
      {(note || questions) && <section className="my-6 rounded-3xl border border-bronze/15 bg-white p-6 sm:p-9" aria-labelledby="before-booking">
        <h2 id="before-booking" className="font-serif text-3xl">Bron qilishdan oldin</h2>
        {note && <p className="mt-3 max-w-3xl leading-relaxed text-stone-700">{note}</p>}
        {questions && <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-stone-700">
          {questions.map((question) => <li key={question}>{question}</li>)}
        </ul>}
      </section>}
      <BookingPanel serviceId={service.id} slug={service.slug} error={error} />
      {related.length > 0 && <section><h2 className="mb-5 font-serif text-3xl">O‘xshash xizmatlar</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{related.map((item) => <ServiceCard key={item.id} service={item} />)}</div></section>}
    </main>
  );
}
