import { requireRole } from "../../../lib/current-user";
import { db } from "../../../lib/db";
import { campaignFormats, campaignStatuses } from "../../../lib/commerce";
import { formatUzs } from "../../../lib/currency";
import { AccountShell } from "../../account-shell";
import { moderateCampaign } from "../../monetization-actions";

export default async function AdminAdvertising() {
  const user = await requireRole("ADMIN");
  const campaigns = await db.campaign.findMany({ include: { business: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 100 });
  return <AccountShell title="Reklama moderatsiyasi" name={user.name}>
    {campaigns.length === 0 && <p className="mt-6">Kampaniyalar hali yo‘q.</p>}
    <ul className="mt-6 space-y-4">{campaigns.map((campaign) => <li key={campaign.id} className="rounded-2xl border border-bronze/15 bg-white p-6"><h2 className="font-bold">{campaign.name}</h2><p className="mt-2 text-sm">{campaign.business.name} · {campaignFormats[campaign.format]} · {campaignStatuses[campaign.status]} · {formatUzs(campaign.budgetUzs)}</p><div className="mt-3 flex gap-4 text-sm text-bronze">
      {campaign.status !== "APPROVED" && <form action={moderateCampaign.bind(null, campaign.id, "APPROVED")}><button type="submit" className="underline">Tasdiqlash</button></form>}
      {campaign.status !== "REJECTED" && <form action={moderateCampaign.bind(null, campaign.id, "REJECTED")}><button type="submit" className="underline">Rad etish</button></form>}
    </div></li>)}</ul>
  </AccountShell>;
}
