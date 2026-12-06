import "server-only";
import { createHash } from "node:crypto";
import { Redis } from "@upstash/redis";

/**
 * "Notify me" sign-ups in Upstash Redis. Keys are namespaced with the project name and the Vercel environment, so
 * a preview never mixes with production:
 *   liteui:<env>:notify          hash   email -> ISO time of sign-up
 *   liteui:<env>:rl:<visitor>:*  short-lived rate-limit counters (hashed IP + day, 2 minutes)
 */
let client: Redis | null | undefined;

/** Tests swap in an in-memory stand-in. */
export function setRedisForTests(r: Redis | null | undefined) {
  client = r;
}

function redis() {
  if (client !== undefined) return client;
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  client = url && token ? new Redis({ url, token }) : null;
  return client;
}

const env = () => process.env.VERCEL_ENV || "local";
export const notifyKey = () => `liteui:${env()}:notify`;

/** Sign-ups per visitor per minute. */
export const RATE_LIMIT = 5;
const MAX_EMAIL_LENGTH = 254;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

/** Trimmed, lower-cased email, or `null` when it is not a usable address. */
export function normalizeEmail(value: unknown) {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) return null;
  return email;
}

export type NotifyResult = "ok" | "invalid" | "rate_limited" | "unavailable";

/**
 * Saves one sign-up. `honeypot` is a field people never see: when a bot fills it, the request looks successful
 * but nothing is stored. A repeat sign-up also answers "ok", so the form never reveals who is on the list.
 */
export async function subscribe(input: { email: unknown; honeypot?: unknown }, ip: string, now = new Date()): Promise<NotifyResult> {
  if (typeof input.honeypot === "string" && input.honeypot.trim() !== "") return "ok";
  const email = normalizeEmail(input.email);
  if (!email) return "invalid";
  const r = redis();
  if (!r) return "unavailable";

  // The IP is only used here, hashed with the day, to stop floods. The key expires after two minutes.
  const day = now.toISOString().slice(0, 10);
  const visitor = createHash("sha256").update(`${ip}|${day}`).digest("hex").slice(0, 16);
  const rl = `liteui:${env()}:rl:${visitor}:${Math.floor(now.getTime() / 60_000)}`;
  const [count] = (await r.pipeline().incr(rl).expire(rl, 120).exec()) as [number, number];
  if (count > RATE_LIMIT) return "rate_limited";

  await r.hsetnx(notifyKey(), email, now.toISOString());
  return "ok";
}
