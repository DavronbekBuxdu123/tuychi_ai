import { resolve, sep } from "node:path";

export function databaseUrl() {
  const url = process.env.DATABASE_URL || "file:./prisma/dev.db";
  if (!url.startsWith("file:") || url === "file::memory:") return url;
  // Prisma migrations and the SQLite driver must resolve the same file on Windows.
  return `file:${resolve(url.slice(5)).split(sep).join("/")}`;
}

export function isPostgresUrl(url: string) {
  return /^postgres(?:ql)?:\/\//i.test(url);
}

export function containsText(value: string) {
  return {
    contains: value,
    ...(isPostgresUrl(databaseUrl()) ? { mode: "insensitive" as const } : {}),
  };
}
