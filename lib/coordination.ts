export const guestGroups = ["Oila", "Qarindoshlar", "Do‘stlar", "Hamkasblar", "VIP", "Boshqalar"] as const;
export const rsvpLabels = { PENDING: "Kutilmoqda", CONFIRMED: "Keladi", DECLINED: "Kelmaydi" } as const;
export const invitationLabels = { GOLD: "Klassik oltin", FLORAL: "Gulli nafis", MINIMAL: "Zamonaviy minimal" } as const;

export function publicInvitationPath(token: string) {
  return `/invitation/${token}`;
}

export function tashkentFormDate(date: Date) {
  return new Date(date.getTime() + 5 * 3_600_000).toISOString().slice(0, 16);
}

export function normalizedGuestName(name: string) {
  return name.normalize("NFKC").trim().toLowerCase().replace(/['’ʻʼ]/g, "‘").replace(/\s+/g, " ");
}
