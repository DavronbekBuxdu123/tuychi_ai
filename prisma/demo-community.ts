import { db } from "../lib/db";

const examples = [
  ["buxoro-kutib-olish", "Mehmonlarni kutib olish", "Oilaviy tadbir", "Mehmonlar bilan salomlashish va ularni kutib oladigan mas’ul kishini oldindan belgilashni o‘ylab ko‘ring."],
  ["buxoro-sarpo", "Sarpo ro‘yxati", "To‘y", "Har ikki tomonga tegishli mahsulot va sovg‘alarni oila bilan kelishib ro‘yxatga kiriting."],
  ["buxoro-dasturxon", "Mahalliy dasturxon", "Ziyofat", "Mahalliy taomlarni tanlashda mehmonlarning parhez va allergiya talablarini ham so‘rab oling."],
] as const;

export async function seedCommunity() {
  await db.$transaction(async (tx) => {
    const region = await tx.region.findUniqueOrThrow({ where: { slug: "buxoro" } });
    for (const [slug, title, ceremony, detail] of examples) {
      await tx.regionalCustom.upsert({ where: { slug }, create: { slug, title, ceremony, detail, regionId: region.id }, update: {} });
    }
    for (const [slug, rating, comment] of [
      ["demo-zarafshon-zali", 5, "Zal keng, mehmonlarni kutib olish qulay tashkil etildi."],
      ["demo-buxoro-dasturxoni", 4, "Taomnoma tanlash jarayoni qulay, taomlar o‘z vaqtida keldi."],
      ["demo-karvon-foto", 5, "Oilaviy suratlar va video tartibli topshirildi."],
    ] as const) {
      const service = await tx.service.findUniqueOrThrow({ where: { slug } });
      if (await tx.review.count({ where: { id: `review-${slug}` } })) continue;
      await tx.review.create({ data: { id: `review-${slug}`, serviceId: service.id, rating, comment, status: "APPROVED", isDemo: true } });
      const totals = await tx.review.aggregate({ where: { serviceId: service.id, status: "APPROVED" }, _avg: { rating: true }, _count: true });
      await tx.service.update({ where: { id: service.id }, data: { ratingAverage: totals._avg.rating ?? 0, ratingCount: totals._count } });
    }
  }, { maxWait: 30_000, timeout: 480_000 });
}
