import Link from "next/link";
import { requireRole } from "../../../lib/current-user";
import { db } from "../../../lib/db";
import { catalogInclude } from "../../../lib/catalog";
import { AccountShell } from "../../account-shell";
import { ServiceCard } from "../../catalog-components";
import { setFavorite } from "../../community-actions";

export default async function Favorites() {
  const user = await requireRole("CUSTOMER");
  const favorites = await db.favorite.findMany({
    where: { userId: user.id, service: { isPublished: true, isSuspended: false, business: { status: "APPROVED" } } },
    include: { service: { include: catalogInclude } }, orderBy: { createdAt: "desc" }, take: 100,
  });
  return <AccountShell title="Saralangan xizmatlar" name={user.name}>
    {favorites.length === 0 ? <Link className="primary-button mt-6" href="/services">Xizmatlarni ko‘rish</Link> :
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{favorites.map(({ service }) => <div className="flex flex-col" key={service.id}><ServiceCard service={service} /><form className="mt-2" action={setFavorite.bind(null, service.slug, false)}><button type="submit" className="text-sm text-bronze underline">Saralanganlardan olib tashlash</button></form></div>)}</div>}
  </AccountShell>;
}
