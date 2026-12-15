import { randomBytes } from "node:crypto";
import { db } from "./db";

const select = {
  id: true, name: true, format: true, regionId: true,
  business: { select: { name: true, status: true } },
  service: { select: { slug: true, isPublished: true, isSuspended: true } },
  product: { select: { slug: true, isPublished: true, isSuspended: true } },
} as const;

export async function activeCampaigns(surface: "HOME" | "SERVICES" | "PRODUCTS", region?: string) {
  const now = new Date();
  return db.campaign.findMany({
    where: {
      status: "APPROVED", startsAt: { lte: now }, endsAt: { gt: now }, business: { status: "APPROVED" },
      format: { in: surface === "HOME" ? ["BANNER", "FEATURED_BUSINESS"]
        : surface === "PRODUCTS" ? ["SPONSORED_PRODUCT"] : ["SPONSORED_SERVICE", "PRIORITY_SEARCH"] },
      OR: [{ regionId: null }, ...(region ? [{ region: { slug: region } }] : [])],
      AND: [
        { OR: [{ serviceId: null }, { service: { isPublished: true, isSuspended: false } }] },
        { OR: [{ productId: null }, { product: { isPublished: true, isSuspended: false } }] },
      ],
    },
    select, orderBy: { createdAt: "desc" }, take: 3,
  });
}

export async function liveCampaign(id: string) {
  if (id.length > 100) return null;
  const now = new Date();
  return db.campaign.findFirst({
    where: { id, status: "APPROVED", startsAt: { lte: now }, endsAt: { gt: now }, business: { status: "APPROVED" } },
    select,
  });
}

export function adDestination(campaign: NonNullable<Awaited<ReturnType<typeof liveCampaign>>>) {
  if (campaign.service?.isPublished && !campaign.service.isSuspended) return `/services/${campaign.service.slug}`;
  if (campaign.product?.isPublished && !campaign.product.isSuspended) return `/products/${campaign.product.slug}`;
  return `/services?q=${encodeURIComponent(campaign.business.name)}`;
}

export function adVisitor(value: string | undefined) {
  return value && /^[\w-]{24}$/.test(value) ? value : randomBytes(18).toString("base64url");
}

export async function recordAd(campaignId: string, visitor: string, type: "IMPRESSION" | "CLICK") {
  const visitKey = `${visitor}:${Math.floor(Date.now() / 86_400_000)}`;
  await db.advertisement.upsert({
    where: { campaignId_visitKey_type: { campaignId, visitKey, type } },
    create: { campaignId, visitKey, type }, update: {},
  });
}
