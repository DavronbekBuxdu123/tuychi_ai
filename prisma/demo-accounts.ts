import { loginFields } from "../lib/auth-validation";
import { databaseUrl, isPostgresUrl } from "../lib/database-url";
import { demoAccounts } from "../lib/demo-login";
import { db } from "../lib/db";
import { hashPassword } from "../lib/password";

const accounts = [
  ["mijoz@demo.tuychi-ai.uz", "Demo mijoz", "CUSTOMER"],
  ["hamkor@demo.tuychi-ai.uz", "Demo hamkor", "BUSINESS"],
  ["admin@demo.tuychi-ai.uz", "Demo administrator", "ADMIN"],
] as const;

type SeedRole = (typeof accounts)[number][2];
type SeedAccount = [email: string, name: string, role: SeedRole, password: string];

function configuredAccounts(): SeedAccount[] {
  if (!isPostgresUrl(databaseUrl())) {
    const password = process.env.DEMO_PASSWORD;
    if (!password) return [];
    if (password.length < 12 || password.length > 128) throw new Error("DEMO_PASSWORD must be 12–128 characters.");
    return accounts.map(([email, name, role]) => [email, name, role, password]);
  }

  const credentials = [
    [process.env.DEPLOY_CUSTOMER_EMAIL, "Demo mijoz", "CUSTOMER", process.env.DEPLOY_CUSTOMER_PASSWORD],
    [process.env.DEPLOY_BUSINESS_EMAIL, "Demo hamkor", "BUSINESS", process.env.DEPLOY_BUSINESS_PASSWORD],
    [process.env.DEPLOY_ADMIN_EMAIL, "Administrator", "ADMIN", process.env.DEPLOY_ADMIN_PASSWORD],
  ] as const;
  if (credentials.every(([email, , , password]) => !email && !password)) return [];
  const configured = credentials.map(([email, name, role, password]): SeedAccount => {
    const parsed = loginFields.safeParse({ email, password });
    if (!parsed.success || parsed.data.email === demoAccounts.ADMIN.email) {
      throw new Error("Provide a valid DEPLOY email and a 12–128 character password for each of the three roles.");
    }
    return [parsed.data.email, name, role, parsed.data.password];
  });
  if (new Set(configured.map(([email]) => email)).size !== 3
    || new Set(configured.map(([, , , password]) => password)).size !== 3) {
    throw new Error("Use distinct production emails and passwords for each role.");
  }
  return configured;
}

export async function seedDemoAccounts() {
  const configured = configuredAccounts();
  if (!configured.length) return;
  await db.$transaction(async (tx) => {
    for (const [email, name, role, password] of configured) {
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
  }, { maxWait: 30_000, timeout: 480_000 });
}
