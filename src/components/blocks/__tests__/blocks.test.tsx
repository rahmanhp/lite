// @vitest-environment jsdom
import { existsSync } from "node:fs";
import path from "node:path";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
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
    expect(screen.getByRole("link", { name: "← Projects" })).toBeInTheDocument();
  });

  it("answers in the chat app and stops when asked", () => {
    vi.useFakeTimers();
    try {
      const ChatApp = BLOCKS["chat-app"];
      render(<ChatApp />);
      const field = screen.getByRole("textbox");
      fireEvent.change(field, { target: { value: "Hello" } });
      fireEvent.keyDown(field, { key: "Enter" });
      expect(field).toHaveValue("");
      act(() => vi.advanceTimersByTime(1000));
      act(() => vi.advanceTimersByTime(50));
      fireEvent.click(screen.getByRole("button", { name: /stop/i }));
      act(() => vi.advanceTimersByTime(5000));
      expect(screen.queryByRole("button", { name: /stop/i })).toBeNull();
      expect(screen.queryByText(/a thank-you\.$/)).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("removes a memory and brings it back with Undo", () => {
    const AssistantMemory = BLOCKS["assistant-memory"];
    render(<AssistantMemory />);
    const list = screen.getByRole("list", { name: "Memories" });
    fireEvent.click(within(list).getAllByRole("button", { name: /^Forget/ })[0]);
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
  });
});
