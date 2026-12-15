import "dotenv/config";
import { defineConfig } from "prisma/config";
import { databaseUrl, isPostgresUrl } from "./lib/database-url";

const url = databaseUrl();
const isPostgres = isPostgresUrl(url);
const directUrl = process.env.DIRECT_URL || process.env.DATABASE_URL_UNPOOLED;
process.env.DATABASE_URL = url;
process.env.RUST_LOG ??= "info";

export default defineConfig({
  schema: isPostgres ? "prisma/schema.postgresql.prisma" : "prisma/schema.prisma",
  migrations: { path: isPostgres ? "prisma/migrations-postgresql" : "prisma/migrations", seed: "tsx prisma/seed.ts" },
  datasource: { url: isPostgres ? directUrl || url : url },
});
