import "dotenv/config";
import { db } from "../lib/db";
import { seedDemoAccounts } from "./demo-accounts";
import { demoCatering } from "./catering-catalog";
import { seedCommunity } from "./demo-community";
import { seedReleaseContent } from "./demo-release";
import { seedCommerce } from "./demo-commerce";
import { demoVendors } from "./demo-vendors";

const regions = [
  ["andijon", "Andijon"], ["buxoro", "Buxoro"], ["fargona", "Farg‘ona"],
  ["jizzax", "Jizzax"], ["namangan", "Namangan"], ["navoiy", "Navoiy"],
  ["qashqadaryo", "Qashqadaryo"], ["qoraqalpogiston", "Qoraqalpog‘iston Respublikasi"],
  ["samarqand", "Samarqand"], ["sirdaryo", "Sirdaryo"], ["surxondaryo", "Surxondaryo"],
  ["toshkent-viloyati", "Toshkent viloyati"], ["toshkent-shahri", "Toshkent shahri"],
  ["xorazm", "Xorazm"],
];

const districts = [
  ["buxoro-shahri", "Buxoro shahri"], ["kogon-shahri", "Kogon shahri"],
  ["buxoro-tumani", "Buxoro tumani"], ["vobkent", "Vobkent"], ["gijduvon", "G‘ijduvon"],
  ["jondor", "Jondor"], ["kogon-tumani", "Kogon tumani"], ["olot", "Olot"],
  ["peshku", "Peshku"], ["romitan", "Romitan"], ["shofirkon", "Shofirkon"],
  ["qorakol", "Qorako‘l"], ["qorovulbozor", "Qorovulbozor"],
];

const categories = [
  ["venues", "To‘yxonalar"], ["music", "San’atkorlar"], ["hosts", "Boshlovchilar"],
  ["photo", "Foto va video"], ["catering", "Katering"], ["decor", "Dekoratsiya"],
  ["transport", "Transport"], ["beauty", "Go‘zallik va libos"], ["invitations", "Taklifnomalar"],
  ["gifts", "Sovg‘alar"], ["equipment", "Jihozlar ijarasi"], ["organizers", "Tadbir tashkilotchilari"],
];

const listings = [
  { slug: "zarafshon-zali", name: "Zarafshon tantanalar zali", category: "venues", price: 38_000_000, unit: "PACKAGE", capacity: 240, description: "Keng raqs maydoni va tantanali sahnaga ega zal." },
  { slug: "buxoro-sadosi", name: "Buxoro sadosi ansambli", category: "music", price: 6_500_000, unit: "PACKAGE", description: "Milliy va zamonaviy qo‘shiqlardan jonli dastur." },
  { slug: "karvon-foto", name: "Karvon foto studiyasi", category: "photo", price: 4_200_000, unit: "PACKAGE", description: "Tadbir kuni foto va video tasvirga olish." },
  { slug: "buxoro-dasturxoni", name: "Buxoro dasturxoni", category: "catering", price: 165_000, unit: "PERSON", description: "Osh, salatlar va mavsumiy ichimliklardan iborat taomnoma." },
  { slug: "anor-bezak", name: "Anor bezak studiyasi", category: "decor", price: 7_900_000, unit: "PACKAGE", description: "Gullar, yoritish va sahna dekoratsiyasi." },
  { slug: "atlas-boshlovchi", name: "Atlas tadbir boshlovchisi", category: "hosts", price: 3_800_000, unit: "PACKAGE", description: "Mehmonlar uchun o‘zbek tilidagi bayram dasturi." },
] as const;



async function seedFoundation() {
  await db.$transaction(async (tx) => {
    for (const [slug, name] of regions) {
      await tx.region.upsert({ where: { slug }, create: { slug, name }, update: {} });
    }

    const region = await tx.region.findUniqueOrThrow({ where: { slug: "buxoro" } });
    for (const [slug, name] of districts) {
      const regionId = region.id;
      await tx.district.upsert({
        where: { regionId_slug: { regionId, slug } },
        create: { regionId, slug, name },
        update: {},
      });
    }

    for (const [slug, name] of categories) {
      await tx.category.upsert({ where: { slug }, create: { slug, name }, update: {} });
    }

    const district = await tx.district.findUniqueOrThrow({
      where: { regionId_slug: { regionId: region.id, slug: "buxoro-shahri" } },
    });
    for (const [key, name, categorySlug, pricingUnit, services] of demoVendors) {
      const slug = `demo-${key}`;
      const business = await tx.businessProfile.upsert({
        where: { slug },
        create: { slug, name, isDemo: true, status: "APPROVED" },
        update: {},
      });
      const category = await tx.category.findUniqueOrThrow({ where: { slug: categorySlug } });

      for (const service of services) {
        const [serviceKey, name, priceUzs, description] = service;
        const slug = `demo-${serviceKey}`;
        await tx.service.upsert({
          where: { slug },
          create: {
            slug, name, priceUzs, description, pricingUnit,
            capacity: service.length === 5 ? service[4] : undefined,
            isPublished: true, businessId: business.id, categoryId: category.id, districtId: district.id,
          },
          update: {},
        });
      }
    }

    for (const listing of listings) {
      const slug = `demo-${listing.slug}`;
      const business = await tx.businessProfile.upsert({
        where: { slug },
        create: { slug, name: listing.name, isDemo: true, status: "APPROVED" },
        update: {},
      });
      const category = await tx.category.findUniqueOrThrow({ where: { slug: listing.category } });
      await tx.service.upsert({
        where: { slug },
        create: {
          slug, name: listing.name, description: listing.description,
          priceUzs: listing.price, pricingUnit: listing.unit,
          capacity: "capacity" in listing ? listing.capacity : undefined,
          isPublished: true, businessId: business.id, categoryId: category.id, districtId: district.id,
        },
        update: {},
      });
    }
    for (const [slug, name, category, priceUzs, serving, visual] of demoCatering) {
      await tx.cateringItem.upsert({
        where: { slug },
        create: { slug, name, category, priceUzs, serving, visual },
        update: {},
      });
    }
    const provider = await tx.businessProfile.findUniqueOrThrow({ where: { slug: "demo-zarafshon-zali" } });
    const foodCategory = await tx.category.findUniqueOrThrow({ where: { slug: "catering" } });
    const vendorService = "demo-zarafshon-katering";
    await tx.service.upsert({
      where: { slug: vendorService }, update: {},
      create: {
        slug: vendorService, name: "Zarafshon ziyofat taomnomasi", description: "Issiq taomlar, salatlar va shirinliklar.",
        businessId: provider.id, districtId: district.id, categoryId: foodCategory.id,
        priceUzs: 185_000, pricingUnit: "PERSON", isPublished: true,
      },
    });
    const demoServices = await tx.service.findMany({ where: { slug: { startsWith: "demo-" }, business: { isDemo: true } }, select: { id: true } });
    for (const service of demoServices) {
      const name = "Asosiy xizmat";
      await tx.bookableResource.upsert({
        where: { serviceId_name: { serviceId: service.id, name } },
        create: { serviceId: service.id, name },
        update: {},
      });
    }
  }, { maxWait: 30_000, timeout: 480_000 });
  await seedDemoAccounts();
}

async function seed() {
  if (!process.argv.includes("--extras-only")) await seedFoundation();
  await seedCommunity();
  await seedCommerce();
  await seedReleaseContent();
}

seed()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
