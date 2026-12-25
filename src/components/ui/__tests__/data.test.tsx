// @vitest-environment jsdom
import { cleanup, createEvent, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ActivityFeed } from "../activity-feed";
import { AudioPlayer } from "../audio-player";
import { Carousel } from "../carousel";
import { CommentThread } from "../comment-thread";
import { ComparisonTable } from "../comparison-table";
import { addDays, clock, dayKey, daysBetween, parseLocal, startOfWeek } from "../data-utils";
import { EditableGrid } from "../editable-grid";
import { EventCalendar } from "../event-calendar";
import { FileManager, formatSize, type FileItem } from "../file-manager";
import { Gantt } from "../gantt";
import { ImageCompare } from "../image-compare";
import { JsonViewer } from "../json-viewer";
import { Kanban } from "../kanban";
import { KeyValueList } from "../key-value-list";
import { Leaderboard } from "../leaderboard";
import { LiveCursors } from "../live-cursors";
import { OrgChart } from "../org-chart";
import { PresenceBar } from "../presence-bar";
import { ReactionBar } from "../reaction-bar";
import { RollingNumber } from "../rolling-number";
import { SortableList } from "../sortable-list";
import { SwipeDeck } from "../swipe-deck";
import { Timeline, TimelineItem } from "../timeline";
import { VersionHistory } from "../version-history";
import { VideoPlayer } from "../video-player";

// jsdom has no layout: Radix menus only need these to exist.
Element.prototype.scrollIntoView ??= () => undefined;
Element.prototype.hasPointerCapture ??= () => false;
Element.prototype.setPointerCapture ??= () => undefined;
Element.prototype.scrollTo ??= () => undefined;
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

afterEach(cleanup);

const AYU = { id: "ayu", name: "Ayu Pratama" };
const BUDI = { id: "budi", name: "Budi Santoso" };

describe("days and times", () => {
  it("reads and writes days without a time zone in between", () => {
    expect(dayKey(parseLocal("2026-12-25"))).toBe("2026-12-25");
    expect(parseLocal("2026-12-25T09:30").getHours()).toBe(9);
    expect(dayKey(addDays(parseLocal("2026-12-31"), 1))).toBe("2027-01-01");
    expect(daysBetween(parseLocal("2026-12-25"), parseLocal("2027-01-01"))).toBe(7);
    expect(dayKey(startOfWeek(parseLocal("2026-12-16"), 1))).toBe("2026-12-14");
    expect(dayKey(startOfWeek(parseLocal("2026-12-16"), 0))).toBe("2026-12-13");
  });
  it("writes the time of a file", () => {
    expect([clock(5), clock(185), clock(3729), clock(NaN)]).toEqual(["0:05", "3:05", "1:02:09", "0:00"]);
  });
});

describe("Timeline", () => {
  it("marks the current item", () => {
    render(
      <Timeline>
        <TimelineItem title="Packed" time="9:12" />
        <TimelineItem title="On its way" state="current" />
      </Timeline>,
    );
    expect(screen.getByText("On its way").closest("li")).toHaveAttribute("aria-current", "step");
  });
});

describe("Carousel", () => {
  it("names the slides and says where each one is", () => {
    render(
      <Carousel aria-label="Photos">
        <p>One</p>
        <p>Two</p>
      </Carousel>,
    );
    expect(screen.getByRole("region", { name: "Photos" })).toHaveAttribute("aria-roledescription", "carousel");
    expect(screen.getByRole("group", { name: "2 of 2" })).toHaveTextContent("Two");
    expect(screen.getByRole("button", { name: "Previous slide" })).toHaveAttribute("aria-disabled", "true");
  });
});

describe("SortableList", () => {
  it("moves a row with its buttons and says where it is", async () => {
    const onItemsChange = vi.fn();
    render(<SortableList aria-label="Tasks" onItemsChange={onItemsChange} defaultItems={[{ id: "a", label: "Read" }, { id: "b", label: "Write" }]} />);
    await userEvent.click(screen.getByRole("button", { name: "Move Write up" }));
    expect(onItemsChange).toHaveBeenLastCalledWith([{ id: "b", label: "Write" }, { id: "a", label: "Read" }]);
    expect(screen.getByText("Write is at position 1 of 2.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Move Write up" }));
    expect(onItemsChange).toHaveBeenCalledTimes(1);
  });
});

describe("RollingNumber", () => {
  it("gives screen readers the whole number", () => {
    render(<RollingNumber value={1250.5} format={{ style: "currency", currency: "USD" }} />);
    expect(screen.getByText("$1,250.50")).toHaveClass("sr-only");
  });
});

describe("ImageCompare", () => {
  it("moves the line with a slider", () => {
    render(<ImageCompare before={<i />} after={<i />} />);
    const slider = screen.getByRole("slider", { name: "Compare the images" });
    fireEvent.change(slider, { target: { value: "20" } });
    expect(slider).toHaveAttribute("aria-valuetext", "20% Before");
  });
});

describe("KeyValueList", () => {
  it("copies a value and says when one is missing", async () => {
    const user = userEvent.setup();
    render(<KeyValueList items={[{ label: "Order", value: "10482", copy: "10482" }, { label: "Note" }]} />);
    expect(screen.getByText("Not set")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Copy Order" }));
    expect(await navigator.clipboard.readText()).toBe("10482");
    expect(await screen.findByText("Copied")).toBeInTheDocument();
  });
});

describe("ComparisonTable", () => {
  it("writes checks and dashes in words", () => {
    render(<ComparisonTable caption="Plans" columns={[{ id: "a", name: "Free" }, { id: "b", name: "Team" }]} groups={[{ rows: [{ label: "Guests", values: { b: true } }] }]} />);
    const cells = within(screen.getByRole("row", { name: /Guests/ })).getAllByRole("cell");
    expect(cells.map((cell) => cell.textContent)).toEqual(["Not included", "Included"]);
  });
});

describe("JsonViewer", () => {
  it("opens and closes branches", async () => {
    render(<JsonViewer value={{ user: { name: "Ayu" }, tags: [], count: 3 }} />);
    const user = screen.getByRole("button", { name: /user/ });
    expect(user).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(user);
    expect(screen.getByText('"Ayu"')).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Open all" }));
    await userEvent.click(screen.getByRole("button", { name: "Close all" }));
    expect(screen.queryByText('"Ayu"')).toBeNull();
  });
  it("shows long lists in parts", async () => {
    render(<JsonViewer value={Array.from({ length: 7 }, (_, i) => `row ${i}`)} pageSize={5} />);
    expect(screen.queryByText('"row 6"')).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Show 2 more" }));
    expect(screen.getByText('"row 6"')).toBeInTheDocument();
  });
});

describe("players", () => {
  it("plays and pauses the sound", async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    render(<AudioPlayer src="/a.mp3" title="Episode 4" />);
    await userEvent.click(within(screen.getByRole("group", { name: "Episode 4" })).getByRole("button", { name: "Play" }));
    expect(play).toHaveBeenCalledOnce();
  });
  it("mutes a video with a key and has a captions button only with captions", () => {
    const { container, rerender } = render(<VideoPlayer src="/a.mp4" title="Tour" />);
    fireEvent.keyDown(screen.getByRole("group", { name: "Tour" }), { key: "m" });
    expect(container.querySelector("video")?.muted).toBe(true);
    expect(screen.queryByRole("button", { name: "Show captions", hidden: true })).toBeNull();
    rerender(<VideoPlayer src="/a.mp4" title="Tour" captions={[{ src: "/a.vtt", language: "en", label: "English" }]} />);
    expect(screen.getByRole("button", { name: "Show captions", hidden: true })).toBeInTheDocument();
  });
});

describe("EventCalendar", () => {
  const events = [
    { id: "1", title: "Review", start: "2026-12-16T10:00", end: "2026-12-16T11:00" },
    { id: "2", title: "Holiday", start: "2026-12-24", end: "2026-12-26" },
  ];
  it("shows an event on each of its days and steps through the months", async () => {
    const onEventSelect = vi.fn();
    render(<EventCalendar events={events} defaultDate="2026-12-31" today="2026-12-16" onEventSelect={onEventSelect} />);
    expect(screen.getByRole("heading", { name: "December 2026" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /^Holiday/ })).toHaveLength(3);
    await userEvent.click(screen.getByRole("button", { name: /^Review/ }));
    expect(onEventSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "1" }));
    await userEvent.click(screen.getByRole("button", { name: "Next: Month" }));
    await userEvent.click(screen.getByRole("button", { name: "Next: Month" }));
    // From the 31st to a month with 28 days, not past it.
    expect(screen.getByRole("heading", { name: "February 2027" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Today" }));
    expect(screen.getByRole("heading", { name: "December 2026" })).toBeInTheDocument();
  });
  it("lists the events of the month", () => {
    render(<EventCalendar events={events} defaultDate="2026-12-16" defaultView="list" />);
    expect(screen.getByRole("heading", { name: "Wednesday, December 16, 2026" })).toBeInTheDocument();
    expect(screen.getByText("10:00 AM – 11:00 AM")).toBeInTheDocument();
  });
});

describe("Gantt", () => {
  it("moves a task and its end with the arrow keys", () => {
    const onTasksChange = vi.fn();
    const task = { id: "a", name: "Design", start: "2026-12-30", end: "2026-12-31" };
    render(<Gantt defaultTasks={[task]} today="2026-12-16" onTasksChange={onTasksChange} />);
    const bar = () => screen.getByRole("button", { name: /^Design/ });
    fireEvent.keyDown(bar(), { key: "ArrowRight" });
    expect(onTasksChange).toHaveBeenLastCalledWith([{ ...task, start: "2026-12-31", end: "2027-01-01" }]);
    for (let i = 0; i < 3; i += 1) fireEvent.keyDown(bar(), { key: "ArrowLeft", shiftKey: true });
    // The end never goes before the start.
    expect(onTasksChange).toHaveBeenLastCalledWith([{ ...task, start: "2026-12-31", end: "2026-12-31" }]);
  });
});

describe("Kanban", () => {
  it("moves a card from its menu", async () => {
    const onCardsChange = vi.fn();
    render(
      <Kanban
        columns={[{ id: "todo", title: "To do" }, { id: "done", title: "Done", limit: 0 }]}
        defaultCards={[{ id: "a", column: "todo", title: "Write the FAQ" }]}
        onCardsChange={onCardsChange}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Move Write the FAQ to another column" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Done" }));
    expect(onCardsChange).toHaveBeenLastCalledWith([{ id: "a", column: "done", title: "Write the FAQ" }]);
    expect(screen.getByText("Write the FAQ dropped in Done, at position 1 of 1.")).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "Done" })).getByText("1 cards, Over the limit")).toBeInTheDocument();
  });
});

describe("OrgChart", () => {
  it("opens a team and says how many people are in it", async () => {
    render(<OrgChart defaultDepth={1} root={{ ...AYU, reports: [{ ...BUDI, reports: [{ id: "c", name: "Citra Lestari" }] }] }} />);
    expect(screen.queryByText("Budi Santoso")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Show the 2 people under Ayu Pratama" }));
    expect(screen.getByText("Budi Santoso")).toBeInTheDocument();
  });
});

describe("Leaderboard", () => {
  it("sorts by score and gives the same score the same place", () => {
    render(<Leaderboard entries={[{ ...AYU, score: 10 }, { ...BUDI, score: 30, change: -1 }, { id: "c", name: "Citra", score: 10, you: true }]} />);
    const rows = screen.getAllByRole("listitem");
    expect(rows[0]).toHaveTextContent(/Rank 1.*Budi Santoso.*Down 1/);
    expect(rows[1]).toHaveTextContent("Rank 2");
    expect(rows[2]).toHaveTextContent("Rank 2");
  });
});

describe("FileManager", () => {
  const files: FileItem[] = [
    { id: "f", name: "Brand", kind: "folder" },
    { id: "g", name: "Logos", kind: "folder", parent: "f" },
    { id: "a", name: "Plan.txt", kind: "text", size: 1200 },
  ];
  it("opens folders and goes back on the path", async () => {
    render(<FileManager files={files} />);
    await userEvent.click(screen.getByRole("button", { name: "Brand, Folder" }));
    expect(screen.getByRole("button", { name: "Logos, Folder" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "All files" }));
    expect(screen.getByRole("button", { name: "Plan.txt" })).toBeInTheDocument();
  });
  it("renames a file, and never moves a folder into itself", async () => {
    const onRename = vi.fn();
    render(<FileManager files={files} onRename={onRename} onMove={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "Actions for Brand" }));
    expect(screen.queryByRole("menuitem", { name: "Logos" })).toBeNull();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(screen.getByRole("button", { name: "Actions for Plan.txt" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Rename" }));
    const field = await screen.findByRole("textbox", { name: "New name for Plan.txt" });
    await userEvent.clear(field);
    await userEvent.type(field, "Launch.txt{Enter}");
    expect(onRename).toHaveBeenCalledExactlyOnceWith(files[2], "Launch.txt");
  });
  it("writes sizes in short", () => {
    expect([formatSize(0), formatSize(999), formatSize(1234), formatSize(126_000_000)]).toEqual(["0 B", "999 B", "1.2 KB", "126 MB"]);
  });
});

describe("EditableGrid", () => {
  const columns = [
    { key: "name", header: "Name" },
    { key: "count", header: "Count", type: "number" as const, validate: (value: unknown) => (Number(value) < 0 ? "Too low" : undefined) },
  ];
  it("edits by typing, moves on with Enter and takes a change back", async () => {
    const onRowsChange = vi.fn();
    render(<EditableGrid aria-label="Stock" columns={columns} defaultRows={[{ id: "1", name: "Lamp", count: 2 }, { id: "2", name: "Rug", count: 5 }]} onRowsChange={onRowsChange} />);
    await userEvent.click(screen.getByRole("gridcell", { name: "2" }));
    await userEvent.keyboard("-4{Enter}");
    expect(screen.getByRole("gridcell", { name: /-4/ })).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("gridcell", { name: "5" })).toHaveFocus();
    // Letters are no number: the old value stays.
    await userEvent.keyboard("x{Enter}");
    expect(screen.getByRole("gridcell", { name: "5" })).toBeInTheDocument();
    await userEvent.keyboard("{Control>}z{/Control}");
    expect(onRowsChange).toHaveBeenLastCalledWith([{ id: "1", name: "Lamp", count: 2 }, { id: "2", name: "Rug", count: 5 }]);
  });
  it("pastes cells from a spreadsheet", async () => {
    render(<EditableGrid aria-label="Stock" columns={columns} defaultRows={[{ id: "1", name: "Lamp", count: 2 }, { id: "2", name: "Rug", count: 5 }]} />);
    const cell = screen.getByRole("gridcell", { name: "Lamp" });
    await userEvent.click(cell);
    const paste = createEvent.paste(cell, { clipboardData: { getData: () => "Sofa\t1\nBed\t9\n" } });
    fireEvent(cell, paste);
    expect(screen.getAllByRole("gridcell").map((item) => item.textContent)).toEqual(["Sofa", "1", "Bed", "9"]);
  });
});

describe("SwipeDeck", () => {
  it("decides with the buttons and the arrow keys, and takes it back", async () => {
    const onSwipe = vi.fn();
    const cards = [{ id: "a", label: "Soto", content: "Soto" }, { id: "b", label: "Satay", content: "Satay" }];
    render(<SwipeDeck aria-label="Recipes" cards={cards} onSwipe={onSwipe} />);
    await userEvent.click(screen.getByRole("button", { name: "Yes" }));
    expect(onSwipe).toHaveBeenLastCalledWith(cards[0], "right");
    fireEvent.keyDown(screen.getByRole("group", { name: "Satay" }), { key: "ArrowLeft" });
    expect(onSwipe).toHaveBeenLastCalledWith(cards[1], "left");
    expect(screen.getByRole("group", { name: "That was the last one" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.getByRole("group", { name: "Satay" })).toBeInTheDocument();
  });
});

describe("CommentThread", () => {
  const comments = Array.from({ length: 7 }, (_, i) => ({ id: String(i), author: AYU, text: `Comment ${i} @Budi Santoso`, time: "now", mine: i === 6 }));
  it("folds the replies in the middle and sends a new one", async () => {
    const onReply = vi.fn();
    render(<CommentThread comments={comments} people={[BUDI]} onReply={onReply} />);
    expect(screen.queryByText(/Comment 2/)).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Show 3 more replies" }));
    expect(screen.getByText(/Comment 2/)).toBeInTheDocument();
    await userEvent.type(screen.getByRole("textbox", { name: "Reply" }), "Thanks{Control>}{Enter}{/Control}");
    expect(onReply).toHaveBeenCalledExactlyOnceWith("Thanks", []);
    expect(screen.getByRole("textbox", { name: "Reply" })).toHaveValue("");
  });
  it("edits only your own comments", async () => {
    const onEdit = vi.fn();
    render(<CommentThread comments={comments.slice(5)} onEdit={onEdit} />);
    await userEvent.click(screen.getByRole("button", { name: /^Actions for/ }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Edit" }));
    const field = screen.getByRole("textbox", { name: "Edit your comment" });
    await userEvent.clear(field);
    await userEvent.type(field, "New text");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onEdit).toHaveBeenCalledExactlyOnceWith("6", "New text");
  });
});

describe("ActivityFeed", () => {
  it("groups by day and shows more", async () => {
    const items = Array.from({ length: 5 }, (_, i) => ({ id: String(i), person: AYU, action: `did ${i}`, time: "now", day: i < 2 ? "Today" : "Yesterday" }));
    render(<ActivityFeed items={items} pageSize={3} />);
    expect(screen.getAllByRole("heading").map((item) => item.textContent)).toEqual(["Today", "Yesterday"]);
    await userEvent.click(screen.getByRole("button", { name: "Show 2 more" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
  });
});

describe("ReactionBar", () => {
  it("joins, takes back and adds", async () => {
    const onValueChange = vi.fn();
    render(<ReactionBar defaultValue={[{ emoji: "👍", count: 1, people: ["Ayu"] }]} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: "👍 Ayu" }));
    expect(screen.getByRole("button", { name: "👍 You, Ayu" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(screen.getByRole("button", { name: "Add a reaction" }));
    await userEvent.click(screen.getByRole("button", { name: "🎉" }));
    expect(onValueChange).toHaveBeenLastCalledWith([expect.objectContaining({ emoji: "👍", count: 2, mine: true }), { emoji: "🎉", count: 1, mine: true }]);
    await userEvent.click(screen.getByRole("button", { name: "🎉 You" }));
    expect(onValueChange).toHaveBeenLastCalledWith([expect.objectContaining({ emoji: "👍" })]);
  });
});

describe("PresenceBar", () => {
  it("says how many are here and follows someone", async () => {
    const onFollow = vi.fn();
    render(<PresenceBar people={[{ ...AYU, you: true }, { ...BUDI, state: "idle" }]} onFollow={onFollow} />);
    await userEvent.click(screen.getByRole("button", { name: "2 people here" }));
    expect(screen.getByText("Away")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Follow: Budi Santoso" }));
    expect(onFollow).toHaveBeenCalledWith("budi");
  });
});

describe("LiveCursors", () => {
  it("gives the place of the pointer as a share of the page", () => {
    const onMove = vi.fn();
    const { container } = render(<LiveCursors cursors={[{ id: "a", name: "Ayu", x: 10, y: 20 }]} onMove={onMove} />);
    const box = container.firstElementChild as HTMLElement;
    box.getBoundingClientRect = () => ({ left: 100, top: 0, width: 200, height: 100 }) as DOMRect;
    const move = createEvent.pointerMove(box);
    Object.defineProperties(move, { clientX: { value: 150 }, clientY: { value: 50 } });
    fireEvent(box, move);
    expect(onMove).toHaveBeenLastCalledWith({ x: 25, y: 50 });
  });
});

describe("VersionHistory", () => {
  it("restores an earlier version but not the current one", async () => {
    const onRestore = vi.fn();
    const versions = [
      { id: "2", time: "9:41 AM", authors: [AYU] },
      { id: "1", time: "8:00 AM", authors: [BUDI], name: "First draft" },
    ];
    render(<VersionHistory versions={versions} onRestore={onRestore} />);
    expect(screen.queryByRole("button", { name: /^Restore/ })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: /First draft/ }));
    await userEvent.click(screen.getByRole("button", { name: "Restore this version: First draft" }));
    expect(onRestore).toHaveBeenCalledWith(versions[1]);
    await userEvent.click(screen.getByRole("switch"));
    expect(screen.queryByText("9:41 AM")).toBeNull();
  });
});

describe("on the server", () => {
  it("renders the parts that need the browser without it", () => {
    const board = <Kanban columns={[{ id: "a", title: "To do" }]} defaultCards={[{ id: "1", column: "a", title: "Card" }]} />;
    expect(renderToString(board)).toContain("Card");
    expect(renderToString(<VideoPlayer src="/a.mp4" title="Tour" />)).toContain("Tour");
  });
});
