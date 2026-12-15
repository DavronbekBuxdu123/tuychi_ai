import { requireRole } from "../../../lib/current-user";
import { db } from "../../../lib/db";
import { campaignFormats, campaignStatuses } from "../../../lib/commerce";
import { formatUzs } from "../../../lib/currency";
import { formatEventDate } from "../../../lib/event-budget";
import { AccountShell } from "../../account-shell";
import { createCampaign, pauseCampaign } from "../../monetization-actions";

export default async function Advertising({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireRole("BUSINESS");
  const [{ error }, business, regions] = await Promise.all([
    searchParams,
    db.businessProfile.findUnique({
      where: { ownerId: user.id }, include: {
        services: { where: { isPublished: true, isSuspended: false }, select: { id: true, name: true } },
        products: { where: { isPublished: true, isSuspended: false }, select: { id: true, name: true } },
        campaigns: { orderBy: { createdAt: "desc" }, take: 50 },
      },
    }),
    db.region.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const metrics = business?.campaigns.length ? await db.advertisement.groupBy({
    by: ["campaignId", "type"], where: { campaignId: { in: business.campaigns.map((campaign) => campaign.id) } }, _count: true,
  }) : [];
  const count = (id: string, type: "IMPRESSION" | "CLICK") => metrics.find((metric) => metric.campaignId === id && metric.type === type)?._count ?? 0;

  return <AccountShell title="Reklama kampaniyalari" name={user.name}>
    {error && <p role="alert" className="mt-4 text-red-800">Vaqt, byudjet va tanlangan e’lonni tekshiring.</p>}
    {business?.status === "APPROVED" ? <div className="mt-6 grid items-start gap-5 lg:grid-cols-2">
      <section className="rounded-3xl border border-bronze/15 bg-white p-6"><h2 className="font-serif text-3xl">Yangi kampaniya</h2><p className="mt-2 text-sm text-stone-700">Kampaniya admin tasdig‘idan keyin ko‘rsatiladi. Demo byudjetdan haqiqiy pul yechilmaydi.</p>
        <form className="mt-4 grid gap-3 sm:grid-cols-2" action={createCampaign}>
          <label className="field">Nomi<input name="name" minLength={2} maxLength={110} required /></label>
          <label className="field">Format<select name="format">{Object.entries(campaignFormats).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select></label>
          <label className="field">E’lon<select name="target"><option value="">Hamkor sahifasi</option>{business.services.map((item) => <option key={item.id} value={`service:${item.id}`}>{item.name}</option>)}{business.products.map((item) => <option key={item.id} value={`product:${item.id}`}>{item.name}</option>)}</select></label>
          <label className="field">Hudud<select name="regionId"><option value="">Barcha hududlar</option>{regions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <label className="field">Boshlanish<input name="start" type="datetime-local" required /></label><label className="field">Tugash<input name="end" type="datetime-local" required /></label>
          <label className="field">Byudjet (so‘m)<input name="budgetUzs" type="number" min={1} max={2147483647} required /></label><button className="primary-button self-end" type="submit">Kampaniya yaratish</button>
        </form>
      </section>
      <div className="space-y-4">{business.campaigns.map((campaign) => <article key={campaign.id} className="rounded-3xl border border-bronze/15 bg-white p-6">
        <h2 className="font-serif text-2xl">{campaign.name}</h2><p className="mt-2 text-sm">{campaignStatuses[campaign.status]} · {formatUzs(campaign.budgetUzs)}</p>
        <p className="mt-1 text-sm">{formatEventDate(campaign.startsAt)} – {formatEventDate(campaign.endsAt)}</p>
        <p className="mt-2 text-sm font-semibold">Ko‘rish: {count(campaign.id, "IMPRESSION")} · Bosish: {count(campaign.id, "CLICK")}</p>
        {(campaign.status === "APPROVED" || campaign.status === "PENDING") && <form className="mt-2" action={pauseCampaign.bind(null, campaign.id)}><button className="text-sm text-bronze underline" type="submit">To‘xtatish</button></form>}
      </article>)}</div>
    </div> : <p className="mt-6">Kampaniya ochish uchun tasdiqlangan hamkor hisobi kerak.</p>}
  </AccountShell>;
}
