type Query = Record<string, string | string[] | undefined>;

function single(query: Query, name: string) {
  const value = query[name];
  return typeof value === "string" ? value.trim() : "";
}

function integer(value: string, max: number) {
  if (!/^\d{1,10}$/.test(value)) return undefined;
  const number = Number(value);
  return number <= max ? number : undefined;
}

export function catalogFilters(query: Query) {
  const sort = single(query, "sort");
  const minimum = integer(single(query, "min"), 2_147_483_647);
  const maximum = integer(single(query, "max"), 2_147_483_647);

  return {
    q: single(query, "q").slice(0, 100).replace(/['’ʻʼ]/g, "‘"),
    region: single(query, "region").slice(0, 80),
    district: single(query, "district").slice(0, 80),
    category: single(query, "category").slice(0, 80),
    min: minimum !== undefined && maximum !== undefined ? Math.min(minimum, maximum) : minimum,
    max: minimum !== undefined && maximum !== undefined ? Math.max(minimum, maximum) : maximum,
    rating: integer(single(query, "rating"), 5),
    from: single(query, "from").slice(0, 16),
    to: single(query, "to").slice(0, 16),
    capacity: integer(single(query, "capacity"), 100_000),
    sort: sort === "price-asc" || sort === "price-desc" || sort === "rating" ? sort : "featured",
    page: Math.max(1, integer(single(query, "page"), 1000) ?? 1),
  };
}

export type CatalogFilters = ReturnType<typeof catalogFilters>;

export function catalogUrl(filters: Partial<CatalogFilters> = {}) {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(filters)) {
    if (value !== undefined && value !== "" && !(name === "page" && value === 1)) {
      params.set(name, String(value));
    }
  }
  const query = params.toString();
  return query ? `/services?${query}` : "/services";
}
