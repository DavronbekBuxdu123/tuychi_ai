import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma/client";
import { databaseUrl } from "./database-url";

export function createDatabaseClient() {
  return new PrismaClient({
    adapter: new PrismaBetterSqlite3({ url: databaseUrl() }),
  });
}
