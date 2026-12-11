import { describe, expect, it } from "vitest";
import { relativeDays } from "@/lib/relative-date";

describe("relativeDays", () => {
  const now = new Date(2026, 11, 11);
  it("reads whole days, weeks, months and years", () => {
    expect(relativeDays("2026-12-11", now)).toBe("today");
    expect(relativeDays("2026-12-10", now)).toBe("yesterday");
    expect(relativeDays("2026-11-27", now)).toBe("2 weeks ago");
    expect(relativeDays("2026-09-01", now)).toBe("3 months ago");
    expect(relativeDays("2024-12-01", now)).toBe("2 years ago");
  });
});
