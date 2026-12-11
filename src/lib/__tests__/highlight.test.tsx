// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { highlight, isCodeLanguage } from "../highlight";

describe("highlight", () => {
  it("colors code with Lite token variables and keeps the text", async () => {
    const { container } = render(<code>{await highlight("const size = 4;\n// four", "tsx")}</code>);
    expect(container.textContent).toBe("const size = 4;\n// four");
    const colors = [...container.querySelectorAll<HTMLElement>("span[style]")].map((span) => span.style.color);
    expect(colors).toContain("var(--liteds-code-token-keyword)");
    expect(colors).toContain("var(--liteds-code-token-comment)");
  });

  it("knows which languages it colors", () => {
    expect(isCodeLanguage("bash")).toBe(true);
    expect(isCodeLanguage("python")).toBe(false);
    expect(isCodeLanguage(undefined)).toBe(false);
  });
});
