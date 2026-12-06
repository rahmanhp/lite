import { subscribe, type NotifyResult } from "@/lib/notify-server";

const STATUS: Record<NotifyResult, number> = { ok: 200, invalid: 400, rate_limited: 429, unavailable: 503 };

/** POST { email, website } — `website` is the honeypot field. Answers { result } with a matching status. */
export async function POST(request: Request) {
  let body: Record<string, unknown> = {};
  try {
    const parsed = await request.json();
    if (parsed && typeof parsed === "object") body = parsed as Record<string, unknown>;
  } catch {
    return Response.json({ result: "invalid" }, { status: 400 });
  }
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  const result = await subscribe({ email: body.email, honeypot: body.website }, ip);
  return Response.json({ result }, { status: STATUS[result], headers: { "Cache-Control": "no-store" } });
}
