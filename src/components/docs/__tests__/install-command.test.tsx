// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { InstallCommand } from "@/components/docs/install-command";
import { en as copy } from "@/content/en";
import { PACKAGE_MANAGER_STORAGE_KEY, PACKAGE_MANAGERS, toPackageManager, type PackageManager } from "@/lib/package-manager";

const COMMAND = "npm install @liteds/react";
const variants = Object.fromEntries(PACKAGE_MANAGERS.map((pm) => [pm, { code: toPackageManager(COMMAND, pm) }])) as Record<
  PackageManager,
  { code: string }
>;

function Block() {
  const t = copy.docs.code;
  return <InstallCommand variants={variants} label={t.packageManager} names={t.packageManagers} copyLabel={t.copy} copiedLabel={t.copied} />;
}

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("InstallCommand", () => {
  it("starts on npm with a named tab list", () => {
    render(<Block />);
    expect(screen.getByRole("tablist", { name: "Package manager" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "npm" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent(COMMAND);
  });

  it("remembers the pick and moves every block with it", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Block />
        <Block />
      </>,
    );
    await user.click(screen.getAllByRole("tab", { name: "pnpm" })[0]);
    expect(localStorage.getItem(PACKAGE_MANAGER_STORAGE_KEY)).toBe("pnpm");
    for (const panel of screen.getAllByRole("tabpanel")) expect(panel).toHaveTextContent("pnpm add @liteds/react");
  });

  it("reads a saved pick", () => {
    localStorage.setItem(PACKAGE_MANAGER_STORAGE_KEY, "bun");
    render(<Block />);
    expect(screen.getByRole("tab", { name: "bun" })).toHaveAttribute("aria-selected", "true");
  });

  it("ignores a saved value it doesn't know", () => {
    localStorage.setItem(PACKAGE_MANAGER_STORAGE_KEY, "pip");
    render(<Block />);
    expect(screen.getByRole("tab", { name: "npm" })).toHaveAttribute("aria-selected", "true");
  });

  it("moves between tabs with the arrow keys", async () => {
    const user = userEvent.setup();
    render(<Block />);
    await user.tab();
    expect(screen.getByRole("tab", { name: "npm" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "pnpm" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "pnpm" })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "bun" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("bun add @liteds/react");
  });

  it("follows a pick made in another tab", () => {
    render(<Block />);
    act(() => {
      localStorage.setItem(PACKAGE_MANAGER_STORAGE_KEY, "yarn");
      window.dispatchEvent(new StorageEvent("storage", { key: PACKAGE_MANAGER_STORAGE_KEY }));
    });
    expect(screen.getByRole("tabpanel")).toHaveTextContent("yarn add @liteds/react");
  });
});
