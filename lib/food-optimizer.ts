import type { Food } from "./catering-core";

type SelectedFood = Food & { quantity: number };

export function recommendPortions(items: readonly SelectedFood[], guests: number, tables: number, hours: number) {
  const ratios: Record<string, number> = {
    "Issiq taom": 1, "Ichimlik": Math.max(1, Math.ceil(hours / 3)), "Non mahsuloti": 0.6,
    "Gazak": 0.6, "Salat": 0.75, "Meva": 0.55, "Shirinlik": 0.65,
  };

  return items.flatMap((item) => {
    const portions = items.filter((other) => other.category === item.category).length;
    const required = guests * (ratios[item.category] ?? 0.65) / portions;
    const target = Math.min(100, Math.ceil(required / Math.max(1, tables * item.serving)));
    if (item.quantity === target) return [];
    return [{
      itemId: item.id, name: item.name, current: item.quantity, target,
      savings: (item.quantity - target) * tables * item.priceUzs,
    }];
  });
}
