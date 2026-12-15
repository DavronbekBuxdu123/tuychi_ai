import { containsText } from "./database-url";
import type { Prisma } from "../generated/prisma/client";
import { tashkentDate } from "./event-budget";
import { db } from "./db";
import type { CatalogFilters } from "./catalog-filters";

export const catalogInclude = {
  business: { select: { name: true, isDemo: true } },
  category: { select: { name: true, slug: true } },
  images: { select: { path: true, alt: true }, take: 1, orderBy: [{ assetId: { sort: "asc", nulls: "last" } }, { id: "asc" }] },
  district: { select: { name: true, region: { select: { name: true } } } },
} satisfies Prisma.ServiceInclude;

export type CatalogService = Prisma.ServiceGetPayload<{ include: typeof catalogInclude }>;

export async function catalogOptions() {
  const [regions, categories] = await Promise.all([
    db.region.findMany({ include: { districts: { orderBy: { name: "asc" } } }, orderBy: { name: "asc" } }),
    db.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  return { regions, categories };
}

export async function searchCatalog(filters: CatalogFilters) {
  const keyword = filters.q.toLowerCase();
  const slugKeyword = keyword.replace(/‘/g, "").replace(/\s+/g, "-");
  const from = tashkentDate(filters.from);
  const to = tashkentDate(filters.to);
  const range = from && to && to > from ? { startsAt: { lt: to }, endsAt: { gt: from } } : null;
  const where: Prisma.ServiceWhereInput = {
    ratingAverage: filters.rating ? { gte: filters.rating } : undefined,
    resources: range ? { some: {
      isActive: true,
      bookings: { none: { ...range, status: { in: ["CONFIRMED", "COMPLETED"] } } },
      blocks: { none: range },
    } } : undefined,
    isPublished: true, isSuspended: false,
    business: { status: "APPROVED" },
    ...(keyword ? {
      OR: [
        { name: containsText(keyword) },
        { description: containsText(keyword) },
        { slug: containsText(slugKeyword || keyword) },
        { business: { name: containsText(keyword) } },
      ],
    } : {}),
    category: filters.category ? { slug: filters.category } : undefined,
    district: {
      ...(filters.region ? { region: { slug: filters.region } } : {}),
      ...(filters.district ? { slug: filters.district } : {}),
    },
    priceUzs: { gte: filters.min, lte: filters.max },
    capacity: filters.capacity ? { gte: filters.capacity } : undefined,
  };
  const orderBy: Prisma.ServiceOrderByWithRelationInput[] = [
    filters.sort === "price-asc" ? { priceUzs: "asc" }
      : filters.sort === "price-desc" ? { priceUzs: "desc" }
      : filters.sort === "rating" ? { ratingAverage: "desc" } : { createdAt: "desc" },
    { slug: "asc" },
  ];
  const pageSize = 12;
  const total = await db.service.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(filters.page, pageCount);
  const services = await db.service.findMany({
    where, orderBy, include: catalogInclude, skip: (page - 1) * pageSize, take: pageSize,
  });

  return { services, total, page, pageCount };
}

export function serviceDetails(slug: string) {
  return db.service.findUnique({
    where: { slug, isPublished: true, isSuspended: false, business: { status: "APPROVED" } },
    include: {
      ...catalogInclude, images: true, packages: { orderBy: { priceUzs: "asc" } },
      business: { select: { name: true, isDemo: true, contact: true, description: true } },
    },
  });
}

export function relatedServices(service: CatalogService) {
  return db.service.findMany({
    where: { isPublished: true, isSuspended: false, business: { status: "APPROVED" }, categoryId: service.categoryId, id: { not: service.id } },
    include: catalogInclude, orderBy: { slug: "asc" }, take: 3,
  });
}
