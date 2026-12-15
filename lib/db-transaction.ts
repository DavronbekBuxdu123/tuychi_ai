import type { Prisma } from "../generated/prisma/client";
import { db } from "./db";
import { databaseUrl, isPostgresUrl } from "./database-url";

export async function financialTransaction<T>(action: (tx: Prisma.TransactionClient) => Promise<T>) {
  if (!isPostgresUrl(databaseUrl())) return db.$transaction(action);

  for (let attempt = 1; ; attempt++) {
    try {
      return await db.$transaction(action, { isolationLevel: "Serializable" });
    } catch (error) {
      if (attempt >= 3 || !(error instanceof Error) || !("code" in error) || error.code !== "P2034") throw error;
    }
  }
}
