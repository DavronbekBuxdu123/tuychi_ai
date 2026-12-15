export const demoAccounts = {
  CUSTOMER: { email: "mijoz@demo.tuychi-ai.uz", title: "Mijoz" },
  BUSINESS: { email: "hamkor@demo.tuychi-ai.uz", title: "Hamkor" },
  ADMIN: { email: "admin@demo.tuychi-ai.uz", title: "Super Admin" },
} as const;

const loopback = new Set(["localhost", "127.0.0.1", "[::1]"]);

export function localDemoAllowed(mode: string | undefined, flag: string | undefined, authUrl: string | undefined, host: string | null) {
  if (mode !== "development" || flag !== "1" || !authUrl || !host) return false;
  try {
    const configured = new URL(authUrl);
    return (configured.protocol === "http:" || configured.protocol === "https:")
      && loopback.has(configured.hostname) && configured.host === host;
  } catch {
    return false;
  }
}
