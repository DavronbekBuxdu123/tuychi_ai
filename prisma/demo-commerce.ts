import { db } from "../lib/db";
import { tariffDefaults } from "../lib/commerce";

const products = [
  ["demo-atlas-quti", "Atlas bezakli sovg‘a qutisi", "Atlas matoli, kichik sovg‘alar va sarpo uchun.", "gifts", 75_000, 35],
  ["demo-oltin-taklifnoma", "Oltin hoshiyali taklifnoma", "Bosma taklifnoma va krem konvert, bir dona.", "invitations", 18_000, 180],
  ["demo-stol-shamdoni", "Stol shamdoni", "Oltin rangli metall shamdon, bir dona.", "decor", 110_000, 25],
  ["demo-chinni-likopcha", "Chinni likopcha to‘plami", "Tadbir dasturxoni uchun 6 ta manzarali likopcha.", "equipment", 260_000, 15],
] as const;

export async function seedCommerce() {
  await db.$transaction(async (tx) => {
    const vendor = await tx.businessProfile.findUniqueOrThrow({ where: { slug: "demo-zarafshon-zali" } });
    for (const [slug, name, description, categorySlug, priceUzs, stock] of products) {
      const category = await tx.category.findUniqueOrThrow({ where: { slug: categorySlug } });
      await tx.product.upsert({
        where: { slug },
        create: { slug, name, description, priceUzs, stock, businessId: vendor.id, categoryId: category.id, isPublished: true },
        update: {},
      });
    }
    for (const [key, value] of Object.entries(tariffDefaults)) {
      await tx.platformSetting.upsert({ where: { key }, create: { key, value }, update: {} });
    }
  }, { maxWait: 30_000, timeout: 480_000 });
}
