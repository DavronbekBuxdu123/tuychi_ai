export const tariffDefaults = {
  bookingCommissionBps: 500,
  marketplaceCommissionBps: 500,
  monthlySubscriptionUzs: 150_000,
  premiumPlanUzs: 25_000,
  premiumInvitationUzs: 40_000,
} as const;

export const tariffLabels = {
  bookingCommissionBps: "Bron komissiyasi (100 bps = 1%)",
  marketplaceCommissionBps: "Mahsulot komissiyasi (100 bps = 1%)",
  monthlySubscriptionUzs: "Oylik obuna (so‘m)",
  premiumPlanUzs: "Premium AI reja (so‘m)",
  premiumInvitationUzs: "Premium taklifnoma (so‘m)",
} as const;

export const campaignFormats = {
  BANNER: "Banner", SPONSORED_SERVICE: "Homiylikdagi xizmat", SPONSORED_PRODUCT: "Homiylikdagi mahsulot",
  FEATURED_BUSINESS: "Tavsiya etilgan hamkor", PRIORITY_SEARCH: "Qidiruvda ustuvor",
} as const;
export const campaignStatuses = { PENDING: "Ko‘rib chiqilmoqda", APPROVED: "Tasdiqlangan", REJECTED: "Rad etilgan", PAUSED: "To‘xtatilgan" } as const;

export function checkoutTotal(lines: readonly { priceUzs: number; quantity: number }[], commissionBps: number) {
  const total = lines.reduce((sum, line) => sum + line.priceUzs * line.quantity, 0);
  return { total, commission: Math.round(total * commissionBps / 10_000) };
}
