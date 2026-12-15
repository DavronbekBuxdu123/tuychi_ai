export function databaseUrl() {
  return process.env.DATABASE_URL ?? "file:./prisma/dev.db";
}
