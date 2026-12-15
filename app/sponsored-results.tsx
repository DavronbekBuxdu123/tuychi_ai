import { activeCampaigns } from "../lib/ads";
import { SponsorLink } from "./sponsor-link";

export async function SponsoredResults({ surface, region }: { surface: "HOME" | "SERVICES" | "PRODUCTS"; region?: string }) {
  const campaigns = await activeCampaigns(surface, region);
  if (!campaigns.length) return null;
  return <section aria-label="Homiylikdagi e’lonlar" className="my-5 grid gap-3 sm:grid-cols-3">{campaigns.map((campaign) => <SponsorLink key={campaign.id} id={campaign.id} name={campaign.name} vendor={campaign.business.name} />)}</section>;
}
