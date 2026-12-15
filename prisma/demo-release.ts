import { db } from "../lib/db";

const menus = [
  ["Oila taomnomasi", "ECONOMY", ["osh", "achichuk", "non", "choy"]],
  ["Bayram dasturxoni", "STANDARD", ["osh", "manti", "bahor", "non", "uzum", "sharbat", "chakchak"]],
  ["Zarafshon ziyofati", "PREMIUM", ["jiz", "osh", "anor-salat", "patir", "meva-terimi", "tort", "sharbat", "choy"]],
] as const;

export async function seedReleaseContent() {
  await db.$transaction(async (tx) => {
    const venue = await tx.service.findUniqueOrThrow({ where: { slug: "demo-zarafshon-zali" } });
    const path = "/images/buxoro-venue.png";
    await tx.serviceImage.upsert({
      where: { serviceId_path: { serviceId: venue.id, path } },
      create: { serviceId: venue.id, path, alt: "Buxoro uslubidagi demo tantanalar zali" }, update: {},
    });
    await tx.servicePackage.upsert({
      where: { serviceId_name: { serviceId: venue.id, name: "Tantanali oqshom" } },
      create: { serviceId: venue.id, name: "Tantanali oqshom", description: "Zal, sahna va asosiy yoritish.", priceUzs: 38_000_000 }, update: {},
    });

    for (const [name, tier, slugs] of menus) {
      const existing = await tx.cateringMenu.findUnique({ where: { businessId_name: { businessId: venue.businessId, name } } });
      if (existing) continue;
      const items = await tx.cateringItem.findMany({ where: { slug: { in: [...slugs] } } });
      await tx.cateringMenu.create({
        data: { name, tier, businessId: venue.businessId, items: { create: items.map((item) => ({ itemId: item.id, quantity: 1 })) } },
      });
    }
  }, { maxWait: 30_000, timeout: 480_000 });
}
