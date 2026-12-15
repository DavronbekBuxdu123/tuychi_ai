import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { databaseUrl, isPostgresUrl } from "./database-url";

export function createDatabaseClient() {
  const url = databaseUrl();
  const adapter = isPostgresUrl(url)
    ? new PrismaPg({ connectionString: url, max: 3, connectionTimeoutMillis: 10_000 })
    : new PrismaBetterSqlite3({ url });
  return new PrismaClient({ adapter });
}

const runtime = globalThis as typeof globalThis & { tuychiDb?: PrismaClient };
export const db = runtime.tuychiDb ?? createDatabaseClient();
if (process.env.NODE_ENV !== "production") runtime.tuychiDb = db;
