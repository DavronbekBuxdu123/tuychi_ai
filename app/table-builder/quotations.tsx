import { db } from "../../lib/db";
import { formatUzs } from "../../lib/currency";
import { quoteStatuses } from "../../lib/quotations";
import { acceptCateringQuote, sendCateringRequest } from "../quotation-actions";

export async function Quotations({ configurationId, userId }: { configurationId: string; userId: string }) {
  const [requests, businesses] = await Promise.all([
    db.cateringRequest.findMany({ where: { configurationId, configuration: { userId } }, include: { business: { select: { name: true } } } }),
    db.businessProfile.findMany({
      where: { status: "APPROVED", ownerId: { not: null }, services: { some: { category: { slug: "catering" }, isPublished: true, isSuspended: false } } },
      select: { id: true, name: true }, orderBy: { name: "asc" }, take: 40,
    }),
  ]);
  const available = businesses.filter((business) => requests.every((request) => request.businessId !== business.id));
  const accepted = requests.some((request) => request.status === "ACCEPTED");
  return <section className="mt-8 rounded-3xl border border-bronze/15 bg-white p-6">
    <h2 className="font-serif text-3xl">Katering narx takliflari</h2>
    {!accepted && available.length > 0 && <form action={sendCateringRequest.bind(null, configurationId)} className="mt-4 flex flex-wrap items-end gap-4"><label className="field">Hamkor<select required name="businessId">{available.map((business) => <option key={business.id} value={business.id}>{business.name}</option>)}</select></label><button className="primary-button" type="submit">Dasturxonni hamkorga yuborish</button></form>}
    {requests.length === 0 && available.length === 0 && <p className="mt-4 text-sm">So‘rov qabul qiladigan hamkor topilmadi.</p>}
    <ul className="mt-4 divide-y divide-stone-200">{requests.map((request) => <li key={request.id} className="py-4"><p className="font-bold">{request.business.name} · {quoteStatuses[request.status]}</p>{request.quoteUzs && <p className="mt-1">{formatUzs(request.quoteUzs)} {request.quoteNote && `· ${request.quoteNote}`}</p>}{request.status === "QUOTED" && !accepted && <form action={acceptCateringQuote.bind(null, request.id)} className="mt-3 flex flex-wrap items-center gap-3"><label className="flex items-center gap-2 text-sm"><input type="checkbox" name="confirm" value="yes" required /> Taklifni tasdiqlayman</label><button className="primary-button" type="submit">Qabul qilish</button></form>}</li>)}</ul>
  </section>;
}
