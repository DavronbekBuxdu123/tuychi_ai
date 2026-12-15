const databaseUrl = process.env.DATABASE_URL ?? "";
if (!/^postgres(?:ql)?:\/\//i.test(databaseUrl)) {
  throw new Error("Set DATABASE_URL to the pooled Neon PostgreSQL connection string in this Vercel environment.");
}
if ((process.env.AUTH_SECRET ?? "").length < 32) {
  throw new Error("Configure an AUTH_SECRET of at least 32 characters in this Vercel environment.");
}
