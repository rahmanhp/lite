// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ActionBar } from "../action-bar";
import { BottomTabBar, BottomTabBarItem } from "../bottom-tab-bar";
import { Coachmark } from "../coachmark";
import { Countdown } from "../countdown";
import { Dock, DockItem } from "../dock";
import { FilterBuilder, type FilterGroup } from "../filter-builder";
import { HoldToConfirm } from "../hold-to-confirm";
import { ImageCropper } from "../image-cropper";
import { Lightbox } from "../lightbox";
import { NotificationCenter, NotificationList } from "../notification-center";
import { PageHeader, PageHeaderBack } from "../page-header";
import { SpeedDial } from "../speed-dial";
import { StatusIndicator } from "../status-indicator";
import { SwipeRow } from "../swipe-row";
import { SwipeToConfirm } from "../swipe-to-confirm";
import { ThemeToggle, useTheme } from "../theme-toggle";
import { TreeView } from "../tree-view";
import { UsageMeter } from "../usage-meter";

// jsdom has no pointer to capture.
Element.prototype.setPointerCapture = vi.fn();
afterEach(cleanup);

const tree = [
  { id: "src", label: "src", children: [{ id: "app", label: "app" }, { id: "lib", label: "lib", children: [{ id: "cn", label: "cn.ts" }] }] },
  { id: "readme", label: "README.md" },
];

describe("TreeView", () => {
  it("opens, walks and closes with the arrow keys", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<TreeView aria-label="Files" items={tree} onValueChange={onValueChange} />);
    await user.tab();
    expect(screen.getByRole("treeitem", { name: "src" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("treeitem", { name: "src" })).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("treeitem", { name: "app" })).toHaveFocus();
    expect(screen.getByRole("treeitem", { name: "app" })).toHaveAttribute("aria-level", "2");
    await user.keyboard("r");
    expect(screen.getByRole("treeitem", { name: "README.md" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("readme");
    await user.keyboard("{Home}{ArrowLeft}");
    expect(screen.queryByRole("treeitem", { name: "app" })).toBeNull();
  });

  it("does not choose a disabled item", async () => {
    const onValueChange = vi.fn();
    render(<TreeView aria-label="Files" items={[{ id: "a", label: "Archive", disabled: true }]} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("treeitem"));
    expect(onValueChange).not.toHaveBeenCalled();
  });
});

describe("Navigation bars", () => {
  it("name their items and mark the open one", () => {
    render(
      <>
        <Dock aria-label="Apps">
          <DockItem label="Home" active />
        </Dock>
        <BottomTabBar aria-label="Main">
          <BottomTabBarItem label="Orders" icon={null} badge="2" badgeLabel="2 new orders" />
          <BottomTabBarItem asChild label="Home" icon={null} active>
            <a href="#home" />
          </BottomTabBarItem>
        </BottomTabBar>
      </>,
    );
    expect(within(screen.getByRole("navigation", { name: "Apps" })).getByRole("button", { name: "Home" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: /Orders\s*, 2 new orders/ })).toBeVisible();
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
  });

  it("PageHeader has one heading and a way back", () => {
    render(<PageHeader title="Invoice 1042" nav={<PageHeaderBack href="#all">All invoices</PageHeaderBack>} actions={<button>Download</button>} />);
    expect(screen.getByRole("heading", { level: 1, name: "Invoice 1042" })).toBeVisible();
    expect(screen.getByRole("link", { name: "All invoices" })).toHaveAttribute("href", "#all");
  });

  it("SpeedDial is a menu", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<SpeedDial aria-label="Create" actions={[{ label: "New note", icon: null, onSelect }]} />);
    await user.click(screen.getByRole("button", { name: "Create" }));
    await user.click(await screen.findByRole("menuitem", { name: "New note" }));
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it("ActionBar is out of reach with nothing selected, and Escape clears", () => {
    const onClear = vi.fn();
    const { rerender } = render(<ActionBar count={2} onClear={onClear}>x</ActionBar>);
    const bar = screen.getByRole("group", { name: "Actions for the selection" });
    expect(bar).toHaveTextContent("2 selected");
    fireEvent.keyDown(screen.getByRole("button", { name: "Clear selection" }), { key: "Escape" });
    expect(onClear).toHaveBeenCalledOnce();
    rerender(<ActionBar count={0} onClear={onClear}>x</ActionBar>);
    expect(bar).toHaveAttribute("inert");
    expect(bar).toHaveTextContent("2 selected");
  });
});

describe("Overlays", () => {
  const images = [
    { src: "/a.png", alt: "Dawn" },
    { src: "/b.png", alt: "Noon" },
  ];
  function Gallery() {
    const [index, setIndex] = useState<number | null>(null);
    return (
      <>
        <button onClick={() => setIndex(0)}>Open</button>
        <Lightbox images={images} index={index} onIndexChange={setIndex} />
      </>
    );
  }

  it("Lightbox turns with the arrow keys, closes with Escape and gives the focus back", async () => {
    const user = userEvent.setup();
    render(<Gallery />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    const viewer = screen.getByRole("dialog", { name: "Pictures" });
    expect(viewer).toHaveTextContent("1 of 2");
    await user.keyboard("{ArrowRight}");
    expect(viewer).toHaveTextContent("2 of 2");
    await user.keyboard("{ArrowRight}");
    expect(within(viewer).getByRole("img", { name: "Dawn" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "Open" })).toHaveFocus();
  });

  it("Coachmark goes through its steps and ends", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const onComplete = vi.fn();
    render(
      <>
        <button id="one">One</button>
        <Coachmark
          open
          onOpenChange={onOpenChange}
          onComplete={onComplete}
          steps={[
            { target: "#one", title: "First", description: "A" },
            { target: "#one", title: "Second", description: "B" },
          ]}
        />
      </>,
    );
    expect(await screen.findByRole("dialog", { name: "First" })).toHaveTextContent("1 of 2");
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("dialog", { name: "Second" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(onComplete).toHaveBeenCalledOnce();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("NotificationCenter counts, filters and says when all is read", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const items = [
      { id: "1", title: "Ayu left a comment", unread: true },
      { id: "2", title: "Budi finished", unread: false },
    ];
    const { rerender } = render(<NotificationCenter items={items} onSelect={onSelect} />);
    await user.click(screen.getByRole("button", { name: "Notifications, 1 unread" }));
    await user.click(screen.getByRole("radio", { name: /Unread/ }));
    expect(screen.queryByText("Budi finished")).toBeNull();
    await user.click(screen.getByRole("button", { name: /Unread:\s*Ayu left a comment/ }));
    expect(onSelect).toHaveBeenCalledWith("1");
    rerender(<NotificationList items={[]} />);
    expect(screen.getByText("No notifications")).toBeVisible();
  });
});

describe("FilterBuilder", () => {
  const fields = [
    { id: "name", label: "Name", type: "text" as const },
    { id: "total", label: "Total", type: "number" as const },
  ];
  it("adds, changes and removes conditions, also in a group", async () => {
    const user = userEvent.setup();
    const seen = vi.fn();
    function Filters() {
      const [value, setValue] = useState<FilterGroup>({ id: "root", match: "all", rules: [] });
      seen(value);
      return <FilterBuilder fields={fields} value={value} onValueChange={setValue} />;
    }
    render(<Filters />);
    expect(screen.getByText("No conditions yet, so everything shows.")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Add condition" }));
    await user.type(screen.getByRole("textbox", { name: "Value" }), "Ayu");
    await user.click(screen.getByRole("button", { name: "Add group" }));
    const value = seen.mock.lastCall?.[0] as FilterGroup;
    expect(value.rules[0]).toMatchObject({ field: "name", operator: "contains", value: "Ayu" });
    expect(value.rules[1]).toMatchObject({ match: "any", rules: [{ field: "name" }] });
    expect(within(screen.getByRole("group", { name: "Group of conditions" })).queryByRole("button", { name: "Add group" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Remove group" }));
    await user.click(screen.getByRole("button", { name: "Remove condition 1" }));
    expect((seen.mock.lastCall?.[0] as FilterGroup).rules).toEqual([]);
  });
});

describe("ThemeToggle", () => {
  afterEach(() => {
    delete document.documentElement.dataset.theme;
    localStorage.clear();
  });
  function Toggle({ variant }: { variant?: "segmented" }) {
    const [theme, setTheme] = useTheme("test:theme");
    return <ThemeToggle variant={variant} value={theme} onValueChange={setTheme} />;
  }
  it("saves the theme and writes it to the page", async () => {
    render(<Toggle />);
    await userEvent.click(screen.getByRole("button", { name: "Switch to dark" }));
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem("test:theme")).toBe("dark");
    expect(await screen.findByRole("button", { name: "Switch to light" })).toBeVisible();
  });
  it("System takes the saved theme away", async () => {
    document.documentElement.dataset.theme = "dark";
    localStorage.setItem("test:theme", "dark");
    render(<Toggle variant="segmented" />);
    expect(screen.getByRole("radio", { name: "Dark" })).toBeChecked();
    await userEvent.click(screen.getByRole("radio", { name: "System" }));
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(localStorage.getItem("test:theme")).toBeNull();
  });
});

describe("Confirming", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("HoldToConfirm needs the whole time", () => {
    const onConfirm = vi.fn();
    render(<HoldToConfirm onConfirm={onConfirm} duration={1000}>Hold to delete</HoldToConfirm>);
    const button = screen.getByRole("button");
    fireEvent.pointerDown(button, { button: 0 });
    act(() => void vi.advanceTimersByTime(500));
    fireEvent.pointerUp(button);
    expect(screen.getByRole("status")).toHaveTextContent("Keep holding");
    act(() => void vi.advanceTimersByTime(3000));
    expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.keyDown(button, { key: " " });
    act(() => void vi.advanceTimersByTime(1000));
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(screen.getByRole("status")).toHaveTextContent("Done");
  });

  it("HoldToConfirm asks a screen reader for a second press", () => {
    const onConfirm = vi.fn();
    render(<HoldToConfirm onConfirm={onConfirm}>Hold to delete</HoldToConfirm>);
    fireEvent.click(screen.getByRole("button"), { detail: 0 });
    expect(screen.getByRole("status")).toHaveTextContent("Press again to confirm");
    expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button"), { detail: 0 });
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it("SwipeToConfirm ignores a light press, and goes back when it fails", async () => {
    const onConfirm = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValueOnce(undefined);
    render(<SwipeToConfirm label="Swipe to pay" onConfirm={onConfirm} />);
    const handle = screen.getByRole("button", { name: "Swipe to pay" });
    fireEvent.click(handle, { detail: 1 });
    expect(onConfirm).not.toHaveBeenCalled();
    await act(async () => void fireEvent.click(handle, { detail: 0 }));
    expect(handle).not.toHaveAttribute("aria-disabled");
    await act(async () => void fireEvent.click(handle, { detail: 0 }));
    expect(screen.getByRole("status")).toHaveTextContent("Done");
  });

  it("Countdown counts down and ends once", () => {
    const onEnd = vi.fn();
    render(<Countdown to={Date.now() + 61_000} units={["minutes", "seconds"]} onEnd={onEnd} />);
    const timer = screen.getByRole("timer");
    expect(timer).toHaveTextContent(/1 minute [01] seconds?/);
    act(() => void vi.advanceTimersByTime(70_000));
    expect(timer).toHaveTextContent("Time is up");
    expect(onEnd).toHaveBeenCalledOnce();
  });
});

describe("SwipeRow", () => {
  it("runs an action, and a swipe is not a press on the row", () => {
    const onArchive = vi.fn();
    const onOpen = vi.fn();
    render(
      <SwipeRow trailing={[{ label: "Archive", icon: null, onSelect: onArchive }]}>
        <button onClick={onOpen}>Message</button>
      </SwipeRow>,
    );
    const row = screen.getByRole("button", { name: "Message" });
    fireEvent.pointerDown(row, { button: 0, clientX: 200, clientY: 10 });
    fireEvent.pointerMove(row, { clientX: 150, clientY: 10 });
    fireEvent.pointerUp(row);
    fireEvent.click(row);
    expect(onOpen).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Archive" }));
    expect(onArchive).toHaveBeenCalledOnce();
    fireEvent.click(row);
    expect(onOpen).toHaveBeenCalledOnce();
  });
});

describe("Meters and states", () => {
  it("UsageMeter says what is left, and when it is over", () => {
    const { rerender } = render(<UsageMeter label="Storage" used={88} limit={100} format={(n) => `${n} GB`} />);
    const meter = screen.getByRole("meter", { name: "Storage" });
    expect(meter).toHaveAttribute("aria-valuetext", "88 GB of 100 GB, 12 GB left");
    rerender(<UsageMeter label="Storage" used={120} limit={100} />);
    expect(meter).toHaveAttribute("aria-valuetext", "120 of 100, 20 over the limit");
    expect(meter).toHaveAttribute("aria-valuenow", "100");
  });

  it("StatusIndicator keeps its word for screen readers", () => {
    render(<StatusIndicator tone="success" hideLabel>Online</StatusIndicator>);
    expect(screen.getByText("Online")).toHaveClass("sr-only");
  });

  it("ImageCropper reports a crop inside the picture", () => {
    const onCropChange = vi.fn();
    const { container } = render(<ImageCropper src="/a.png" onCropChange={onCropChange} />);
    const image = container.querySelector("img")!;
    Object.defineProperty(image, "naturalWidth", { value: 400 });
    Object.defineProperty(image, "naturalHeight", { value: 200 });
    fireEvent.load(image);
    expect(onCropChange).toHaveBeenLastCalledWith({ x: 100, y: 0, width: 200, height: 200 });
    fireEvent.keyDown(screen.getByRole("group", { name: /Picture to crop/ }), { key: "+" });
    const area = onCropChange.mock.lastCall?.[0];
    expect(area.width).toBeCloseTo(200 / 1.1);
    expect(area.y).toBeGreaterThan(0);
  });
});
