import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "../../../lib/db";
import { currentUser } from "../../../lib/current-user";
import { formatUzs } from "../../../lib/currency";
import { cartQuantity } from "../../product-actions";
import { productPhoto } from "../../../lib/catalog-art";

export default async function Product({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, user] = await Promise.all([
    db.product.findUnique({ where: { slug, isPublished: true, isSuspended: false, business: { status: "APPROVED" } }, include: { images: true, business: { select: { name: true, isDemo: true } } } }),
    currentUser(),
  ]);
  if (!product) notFound();
  const photo = product.business.isDemo && !product.images.length ? productPhoto(product.slug) : undefined;

  return <main className="page-width py-12">
    <Link href="/products" className="text-sm text-bronze underline">Mahsulotlarga qaytish</Link>
    <article className="mt-5 max-w-3xl rounded-3xl border border-bronze/15 bg-white p-7 sm:p-10">
      <p className="text-sm text-bronze">{product.business.name} {product.business.isDemo && "· Demo mahsulot"}</p>
      <h1 className="mt-2 font-serif text-5xl">{product.name}</h1>
      {photo && <div className="market-photo relative mt-5 rounded-2xl">
        <Image src={photo} alt="" fill sizes="(max-width: 760px) 90vw, 650px" />
        <span className="image-note">Illyustrativ rasm</span>
      </div>}
      {product.images.map((entry) => <Image className="mt-4 rounded-2xl" key={entry.id} src={entry.path} alt={entry.alt} width={650} height={400} unoptimized />)}
      <p className="mt-4 leading-relaxed">{product.description}</p><p className="mt-5 text-2xl font-bold">{formatUzs(product.priceUzs)}</p>
      <p className="mt-1 text-sm">{product.stock > 0 ? `Mavjud: ${product.stock} dona` : "Omborda tugagan"}</p>
      {product.stock > 0 && user?.role === "CUSTOMER" && <form className="mt-5 flex items-end gap-3" action={cartQuantity.bind(null, product.id)}><label className="field w-28">Miqdor<input type="number" name="quantity" min={1} max={Math.min(100, product.stock)} defaultValue={1} required /></label><button className="primary-button" type="submit">Savatga qo‘shish</button></form>}
      {product.stock > 0 && !user && <Link href="/login" className="primary-button mt-5">Savat uchun kirish</Link>}
    </article>
  </main>;
}
