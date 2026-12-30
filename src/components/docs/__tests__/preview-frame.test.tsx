// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import fs from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BLOCKS, type BlockId } from "@/components/blocks";
import { ButtonPreview } from "@/components/docs/samples/button";
import { blockParts, buttonPreview, DEVICES } from "@/content/previews";
import { blockGood, blockRules } from "@/content/block-pages";
import { componentPages } from "@/content/component-pages";
import { SAME_AS } from "@/content/native-pages";
import { componentOn, looksLikeWeb, pageOf } from "@/lib/component-pages";
import { getDoc, READY_DOCS } from "@/lib/docs-nav";
import { PLATFORMS } from "@/lib/platforms";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("preview of a component page", () => {
  it.each(PLATFORMS.map(({ id }) => id))("%s: the form has every part that the legend names", (platform) => {
    const { container } = render(<ButtonPreview platform={platform}>code</ButtonPreview>);
    for (const { match, name } of buttonPreview.parts[platform]) expect(container.querySelector(`[data-device] ${match}`), name).not.toBeNull();
    for (const { label } of DEVICES[platform]) expect(screen.getByRole("button", { name: label })).toBeInTheDocument();
  });

  it("explains the part under the pointer and the picked one of the legend", () => {
    render(<ButtonPreview>code</ButtonPreview>);
    fireEvent.pointerOver(screen.getByRole("button", { name: "Delete account" }));
    expect(screen.getByRole("button", { name: "Danger" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Ghost" }));
    expect(screen.getAllByText("Low-priority actions, toolbars and dense areas.").length).toBeGreaterThan(0);
  });

  it("changes the theme of its own box only", () => {
    const { container } = render(<ButtonPreview>code</ButtonPreview>);
    fireEvent.click(screen.getByRole("button", { name: /Show this preview in Dark/ }));
    expect(container.querySelector('[data-theme="dark"] [data-device]')).not.toBeNull();
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });
});

describe("block pages", () => {
  it.each(Object.keys(blockParts))("%s: every part is in the block and has a page", (id) => {
    const Block = BLOCKS[id as BlockId] as React.ComponentType;
    const { container } = render(<Block />);
    for (const { match, name, page } of blockParts[id]) {
      expect(container.querySelector(match), name).not.toBeNull();
      expect(getDoc(`components/web/${page}`), name).toBeDefined();
    }
  });

  it("every block has its lines under Good to know, and every category its rules for the prompt", () => {
    const blocks = READY_DOCS.filter(({ kind }) => kind === "block");
    expect(blocks.filter(({ slug }) => !blockGood[slug]).map(({ key }) => key)).toEqual([]);
    expect(blocks.filter(({ category }) => !blockRules[category!]).map(({ key }) => key)).toEqual([]);
  });
});

describe("When to use", () => {
  const written = (key: string) => fs.readFileSync(`src/content/docs/${key}.mdx`, "utf8").includes("## When to use");

  it("is on the page of every component", () => {
    const components = READY_DOCS.filter(({ kind, platform }) => kind === "component" && platform !== "react-native");
    expect(components.filter((entry) => !pageOf(entry)?.use && !(looksLikeWeb(entry) && written(`components/web/${entry.slug}`))).map(({ key }) => key)).toEqual([]);
  });

  it("leads to components that exist", () => {
    for (const [slug, { not = [] }] of Object.entries(componentPages)) {
      for (const [, instead] of not) expect(componentOn("web", instead), `${slug}: ${instead}`).toBeDefined();
    }
    // A native control is on at least one platform with the ones it leads to.
    for (const entry of READY_DOCS.filter((one) => one.kind === "component" && !looksLikeWeb(one))) {
      const not = pageOf(entry)!.not ?? [];
      expect(not.some(([, instead]) => componentOn(entry.platform, instead)), entry.key).toBe(true);
    }
  });

  it("the names of other platforms lead to their pages", () => {
    for (const [platform, names] of Object.entries(SAME_AS)) {
      for (const name of Object.values(names)) expect(READY_DOCS.some((one) => one.key === `components/${platform}/${name}`), `${platform}/${name}`).toBe(true);
    }
  });
});
