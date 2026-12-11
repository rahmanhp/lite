// @vitest-environment jsdom
import { existsSync } from "node:fs";
import path from "node:path";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { BLOCKS, type BlockId } from "@/components/blocks";
import { blocks } from "@/content/blocks";

const ids = Object.keys(BLOCKS) as BlockId[];

afterEach(cleanup);
// cmdk scrolls the selected item into view; jsdom has no layout.
Element.prototype.scrollIntoView = () => {};

describe("blocks", () => {
  it("has a file and a header for every block in the registry", () => {
    for (const id of ids) {
      expect(existsSync(path.join(process.cwd(), "src/components/blocks", `${id}.tsx`)), id).toBe(true);
      expect(blocks.headers[id], id).toBeDefined();
    }
    expect(Object.keys(blocks.headers).sort()).toEqual([...ids].sort());
  });

  it.each(ids.filter((id) => id !== "confirm-delete" && id !== "toasts"))("renders %s", (id) => {
    const Block = BLOCKS[id] as React.ComponentType;
    const { container } = render(<Block />);
    expect(container.firstChild).not.toBeNull();
  });

  it("shows the list or the detail of the adaptive block", () => {
    const ListDetail = BLOCKS["list-detail"];
    render(<ListDetail view="detail" />);
    expect(screen.getByRole("link", { name: `← ${blocks.listDetail.back}` })).toBeInTheDocument();
  });
});
