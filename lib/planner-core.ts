const buckets = [
  ["venues", "Tadbir joyi"],
  ["catering", "Dasturxon"],
  ["music", "Musiqa va dastur"],
  ["photo", "Foto va video"],
  ["decor", "Bezak"],
  ["reserve", "Zaxira"],
] as const;

export const strategyLabels = {
  ECONOMY: "Tejamkor",
  BALANCED: "Muvozanatli",
  PREMIUM: "Premium",
} as const;

export type Strategy = keyof typeof strategyLabels;

const shares: Record<Strategy, readonly number[]> = {
  ECONOMY: [25, 36, 8, 7, 8, 16],
  BALANCED: [30, 35, 10, 8, 7, 10],
  PREMIUM: [32, 33, 12, 9, 9, 5],
};

export type PlannerService = {
  id: string;
  name: string;
  slug: string;
  category: string;
  priceUzs: number;
  pricingUnit: string;
  capacity: number | null;
};

export function parseUzbekBrief(input: string) {
  const value = input.toLowerCase().replace(/['’ʻʼ]/g, "‘");
  const headCount = value.match(/(?:^|\D)(\d{1,6})\s*(?:kishilik|kishi|mehmon|odam)/);
  const money = value.match(/(?:^|[^\d])([\d ]{1,15}(?:[.,]\d{1,3})?)\s*(milliard|mlrd|million|mln|ming|so‘m)(?![\p{L}])/u);
  const scale = money ? ({ milliard: 1e9, mlrd: 1e9, million: 1e6, mln: 1e6, ming: 1e3, "so‘m": 1 }[money[2]] ?? 1) : 0;
  return {
    guests: headCount ? Number(headCount[1]) : 0,
    budget: money ? Math.round(Number(money[1].replaceAll(" ", "").replace(",", ".")) * scale) : 0,
  };
}

export function buildAllocation(budget: number, guests: number, strategy: Strategy, services: readonly PlannerService[]) {
  let remaining = budget;
  return buckets.map(([key, name], index) => {
    const allocated = index === buckets.length - 1 ? remaining : Math.floor(budget * shares[strategy][index] / 100);
    remaining -= allocated;
    const choices = services.filter((service) => service.category === key
      && (key !== "venues" || (service.capacity ?? 0) >= guests)
      && (service.pricingUnit === "PACKAGE" || service.pricingUnit === "PERSON" || service.pricingUnit === "TABLE"))
      .map((service) => {
        const quantity = service.pricingUnit === "PERSON" ? guests : service.pricingUnit === "TABLE" ? Math.ceil(guests / 10) : 1;
        return { ...service, quantity, estimate: service.priceUzs * quantity };
      })
      .filter((service) => service.estimate <= allocated)
      .sort((left, right) => left.estimate - right.estimate || left.slug.localeCompare(right.slug));

    const choice = strategy === "ECONOMY" ? choices[0]
      : strategy === "PREMIUM" ? choices.at(-1)
      : choices[Math.floor((choices.length - 1) / 2)];

    return { key, name, allocated, choice: choice ?? null };
  });
}

export const demoPlannerNotes = {
  checklist: ["Mehmonlar sonini aniqlang", "Tanlangan zalning bo‘sh vaqtini tekshiring", "Hamkorlar bilan yakuniy narxlarni tasdiqlang"],
  timeline: ["Tadbirdan oldin: joy va menyuni tanlash", "Tadbir kuni: mehmonlarni kutib olish", "Tadbir oxiri: xizmatlar bo‘yicha hisob-kitob"],
  tips: ["Bo‘sh ish kunlaridagi takliflarni solishtiring.", "Stolga buyurtma berishdan oldin tasdiqlangan mehmonlar sonini hisoblang."],
};

export function extractEventBrief(input: string, regions: readonly { id: string; name: string }[]) {
  const clean = (value: string) => value.toLowerCase().replace(/['’ʻʼ]/g, "‘");
  const normalized = clean(input);
  const region = [...regions].sort((first, second) => second.name.length - first.name.length)
    .find((entry) => normalized.includes(clean(entry.name)));
  const group = /sunnat/.test(normalized) ? "Sunnat to‘yi"
    : /tug‘ilgan kun/.test(normalized) ? "Tug‘ilgan kun"
    : /yubiley/.test(normalized) ? "Yubiley"
    : /korporativ/.test(normalized) ? "Korporativ tadbir"
    : /konferensiya/.test(normalized) ? "Konferensiya"
    : /unashtiruv/.test(normalized) ? "Unashtiruv"
    : /to‘y|nikoh/.test(normalized) ? "To‘y" : undefined;
  const date = normalized.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0];
  const style = normalized.match(/\b(?:premium|milliy|zamonaviy|klassik|minimal)\b/)?.[0];
  return { ...parseUzbekBrief(input), regionId: region?.id, group, date, style };
}
