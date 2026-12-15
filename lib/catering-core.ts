export const cloths = { IVORY: "#f4e8cd", GOLD: "#b58333", ROSE: "#c87973", SAGE: "#80936f" } as const;
export type Cloth = keyof typeof cloths;
export type Shape = "ROUND" | "RECTANGLE";
export type Design = { shape: Shape; seats: number; cloth: Cloth; centerpiece: boolean; rotation: number };
export type Food = { id: string; name: string; category: string; priceUzs: number; serving: number; visual: string };
export type Portion = { itemId: string; quantity: number };

export function cateringTotals(guests: number, seats: number, items: readonly { priceUzs: number; quantity: number }[], budget: number) {
  const tables = Math.ceil(guests / seats);
  const pricePerTable = items.reduce((sum, item) => sum + item.priceUzs * item.quantity, 0);
  const subtotal = tables * pricePerTable;
  const fee = Math.round(subtotal * 0.05);
  const total = subtotal + fee;
  return { tables, pricePerTable, fee, total, remaining: budget - total,
    costPerGuest: Math.round(total / guests), seatsOnLastTable: guests - (tables - 1) * seats };
}

export function tablePoint(index: number, count: number, shape: Shape, radius: number, rotation = 0): [number, number] {
  const angle = index * 2 * Math.PI / Math.max(1, count) + rotation;
  const x = Math.cos(angle);
  const y = Math.sin(angle);
  if (shape === "ROUND") return [x * radius, y * radius];
  const scale = radius / Math.max(Math.abs(x), Math.abs(y));
  return [x * scale * 1.45, y * scale * 0.74];
}
