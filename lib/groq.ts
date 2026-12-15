import type { z } from "zod";

export async function requestGroqJson<T>(system: string, context: unknown, schema: z.ZodType<T>): Promise<T | null> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;
  try {
    const base = new URL(process.env.AI_BASE_URL || "https://api.groq.com/openai/v1");
    if (base.protocol !== "https:" || base.username || base.password || base.search || base.hash) return null;
    const response = await fetch(`${base.href.replace(/\/+$/, "")}/chat/completions`, {
      method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: process.env.AI_MODEL || "openai/gpt-oss-20b",
        response_format: { type: "json_object" },
        messages: [{ role: "system", content: system }, { role: "user", content: JSON.stringify(context) }],
      }),
    });
    if (!response.ok) return null;
    const body = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
    const raw = body.choices?.[0]?.message?.content;
    if (!raw || raw.length > 16_000) return null;
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
