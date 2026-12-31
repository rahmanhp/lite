import { describe, expect, it } from "vitest";
import packageJson from "../../../package.json";
import { HIGHLIGHTS } from "@/content/whats-new";
import { getCurrentRelease, getReleases, parseReleases } from "@/lib/release";

describe("parseReleases", () => {
  it("reads version and date from ## and ### headers", () => {
    const changelog = "# Changelog\n\n### [0.0.1](https://x) (2026-12-07)\n\n* fix\n\n## [0.0.0](https://x) (2026-12-06)\n";
    expect(parseReleases(changelog)).toEqual([
      { version: "0.0.1", isoDate: "2026-12-07" },
      { version: "0.0.0", isoDate: "2026-12-06" },
    ]);
  });

  it("ignores lines that are not release headers", () => {
    expect(parseReleases("## Notes\n* [0.1.0](x) (2026-01-01)")).toEqual([]);
  });
});

describe("getCurrentRelease", () => {
  it("finds the package.json version in CHANGELOG.md", () => {
    const release = getCurrentRelease();
    expect(release.version).toBe(packageJson.version);
    expect(release.isoDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("What's new", () => {
  it("has an entry for every version in CHANGELOG.md, and for no other", () => {
    expect(Object.keys(HIGHLIGHTS).sort()).toEqual(getReleases().map(({ version }) => version).sort());
  });
});
