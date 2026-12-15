import { db } from "../lib/db";
import { hashPassword } from "../lib/password";

const accounts = [
  ["mijoz@demo.tuychi-ai.uz", "Demo mijoz", "CUSTOMER"],
  ["hamkor@demo.tuychi-ai.uz", "Demo hamkor", "BUSINESS"],
  ["admin@demo.tuychi-ai.uz", "Demo administrator", "ADMIN"],
] as const;

export async function seedDemoAccounts() {
  const password = process.env.DEMO_PASSWORD;
  if (!password) return;
  if (password.length < 12 || password.length > 128) throw new Error("DEMO_PASSWORD must be 12–128 characters.");

  await db.$transaction(async (tx) => {
    for (const [email, name, role] of accounts) {
      const user = await tx.user.findUnique({ where: { email } })
        ?? await tx.user.create({ data: { email, name, role, passwordHash: await hashPassword(password) } });
      if (user.role !== role) throw new Error(`Demo account address already exists: ${email}`);
      if (role === "BUSINESS") {
        await tx.businessProfile.updateMany({
          where: { slug: "demo-zarafshon-zali", isDemo: true, ownerId: null },
          data: { ownerId: user.id },
        });
      }
      if (role === "CUSTOMER") {
        const region = await tx.region.findUniqueOrThrow({ where: { slug: "buxoro" } });
        const startsAt = new Date(Date.now() + 45 * 86_400_000);
        startsAt.setUTCHours(13, 0, 0, 0);
        await tx.event.upsert({
          where: { id: "demo-buxoro-wedding" }, update: {},
          create: {
            id: "demo-buxoro-wedding", name: "Buxorodagi demo to‘y", type: "WEDDING",
            guests: 200, budgetUzs: 200_000_000, startsAt, endsAt: new Date(startsAt.getTime() + 4 * 3_600_000),
            ownerId: user.id, regionId: region.id,
          },
        });
      }
    }
  }, { timeout: 20_000 });
}
