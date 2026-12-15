import { createHash } from "node:crypto";
import { db } from "./db";
import { databaseUrl, isPostgresUrl } from "./database-url";

const windowMs = 15 * 60 * 1000;


export async function consumeLimit(identity: string, maximum: number) {
  const key = createHash("sha256").update(identity).digest("hex");
  const windowStart = new Date(Math.floor(Date.now() / windowMs) * windowMs);
  const windowValue = isPostgresUrl(databaseUrl()) ? windowStart : windowStart.toISOString();
  const rows = await db.$queryRaw<Array<{ attempts: number }>>`
    INSERT INTO "AuthAttempt" ("key", "windowStart", "attempts")
    VALUES (${key}, ${windowValue}, 1)
    ON CONFLICT ("key") DO UPDATE SET
      "attempts" = CASE
        WHEN "AuthAttempt"."windowStart" = excluded."windowStart" THEN "AuthAttempt"."attempts" + 1
        ELSE 1
      END,
      "windowStart" = excluded."windowStart"
    RETURNING "attempts"
  `;
  return (rows[0]?.attempts ?? maximum + 1) <= maximum;
}

export function consumeLoginAttempt(email: string) {
  return consumeLimit(`login:${email}`, 10);
}
