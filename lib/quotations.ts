import { z } from "zod";

export const quoteStatuses = { REQUESTED: "So‘rov yuborildi", QUOTED: "Narx taklifi bor", ACCEPTED: "Buyurtma tasdiqlandi", DECLINED: "Yopilgan" } as const;

const schema = z.object({
  name: z.string(), guests: z.number(), seats: z.number(), tables: z.number(), totalUzs: z.number(),
  items: z.array(z.object({ name: z.string(), perTable: z.number(), total: z.number() })),
});

export function readQuoteSnapshot(value: string) {
  try {
    const result = schema.safeParse(JSON.parse(value));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
