import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Redis } from "@upstash/redis";

vi.mock("server-only", () => ({}));
const { RATE_LIMIT, normalizeEmail, notifyKey, setRedisForTests, subscribe } = await import("@/lib/notify-server");

/** In-memory stand-in for the few Redis calls the notify list makes. */
function fakeRedis() {
  const counters = new Map<string, number>();
  const hashes = new Map<string, Map<string, string>>();
  const pipeline = () => {
    const ops: (() => unknown)[] = [];
    const api = {
      incr(key: string) {
        ops.push(() => {
          const next = (counters.get(key) ?? 0) + 1;
          counters.set(key, next);
          return next;
        });
        return api;
      },
      expire() {
        ops.push(() => 1);
        return api;
      },
      async exec() {
        return ops.map((op) => op());
      },
    };
    return api;
  };
  const redis = {
    pipeline,
    async hsetnx(key: string, field: string, value: string) {
      const hash = hashes.get(key) ?? new Map<string, string>();
      hashes.set(key, hash);
      if (hash.has(field)) return 0;
      hash.set(field, value);
      return 1;
    },
  };
  return { redis: redis as unknown as Redis, hashes, counters };
}

describe("normalizeEmail", () => {
  it("trims and lower-cases a valid address", () => {
    expect(normalizeEmail("  Nama@Contoh.COM ")).toBe("nama@contoh.com");
  });

  it.each(["", "nama", "nama@", "@contoh.com", "nama@contoh", "na ma@contoh.com", 42, null, `${"a".repeat(250)}@b.co`])(
    "rejects %s",
    (value) => {
      expect(normalizeEmail(value)).toBeNull();
    },
  );
});

describe("subscribe", () => {
  let fake: ReturnType<typeof fakeRedis>;
  const now = new Date("2026-12-06T10:00:00Z");

  beforeEach(() => {
    fake = fakeRedis();
    setRedisForTests(fake.redis);
  });

  afterEach(() => setRedisForTests(undefined));

  it("stores a new email under the liteui namespace with the sign-up time", async () => {
    expect(await subscribe({ email: "Nama@Contoh.com" }, "1.2.3.4", now)).toBe("ok");
    expect(notifyKey()).toMatch(/^liteui:/);
    expect(fake.hashes.get(notifyKey())?.get("nama@contoh.com")).toBe(now.toISOString());
  });

  it("answers ok for a repeat sign-up without changing the first date", async () => {
    await subscribe({ email: "nama@contoh.com" }, "1.2.3.4", now);
    expect(await subscribe({ email: "nama@contoh.com" }, "1.2.3.4", new Date("2026-12-07T00:00:00Z"))).toBe("ok");
    expect(fake.hashes.get(notifyKey())?.get("nama@contoh.com")).toBe(now.toISOString());
  });

  it("pretends to succeed for bots that fill the honeypot, storing nothing", async () => {
    expect(await subscribe({ email: "bot@spam.com", honeypot: "https://spam" }, "1.2.3.4", now)).toBe("ok");
    expect(fake.hashes.size).toBe(0);
  });

  it("rejects an invalid email before touching Redis", async () => {
    expect(await subscribe({ email: "bukan-email" }, "1.2.3.4", now)).toBe("invalid");
    expect(fake.counters.size).toBe(0);
  });

  it("rate-limits one visitor per minute, never storing the raw IP", async () => {
    for (let i = 0; i < RATE_LIMIT; i++) expect(await subscribe({ email: `n${i}@contoh.com` }, "1.2.3.4", now)).toBe("ok");
    expect(await subscribe({ email: "lagi@contoh.com" }, "1.2.3.4", now)).toBe("rate_limited");
    expect(await subscribe({ email: "lain@contoh.com" }, "5.6.7.8", now)).toBe("ok");
    expect([...fake.counters.keys()].some((key) => key.includes("1.2.3.4"))).toBe(false);
  });

  it("is unavailable when Redis is not configured", async () => {
    setRedisForTests(null);
    expect(await subscribe({ email: "nama@contoh.com" }, "1.2.3.4", now)).toBe("unavailable");
  });
});
