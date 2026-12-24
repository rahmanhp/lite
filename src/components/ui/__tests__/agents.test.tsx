// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentCard } from "../agent-card";
import { ArtifactPanel } from "../artifact-panel";
import { Checkpoint } from "../checkpoint";
import { DiffViewer } from "../diff-viewer";
import { ImageGeneration } from "../image-generation";
import { Plan } from "../plan";
import { Queue, type QueueItem } from "../queue";
import { RunTimeline } from "../run-timeline";
import { parseStack, StackTrace } from "../stack-trace";
import { SubagentTree } from "../subagent-tree";
import { TaskList } from "../task-list";
import { Terminal } from "../terminal";
import { TestResults } from "../test-results";
import { Transcript } from "../transcript";
import { VoiceInput } from "../voice-input";
import { VoiceOrb } from "../voice-orb";
import { WebPreview } from "../web-preview";
import { WorkflowCanvas } from "../workflow-canvas";

// jsdom has no layout: these only need to exist.
Element.prototype.scrollIntoView ??= () => undefined;
Element.prototype.scrollTo ??= () => undefined;
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
window.matchMedia ??= ((query: string) => ({
  matches: false,
  media: query,
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
  addListener: () => undefined,
  removeListener: () => undefined,
})) as unknown as typeof window.matchMedia;

afterEach(cleanup);

describe("Plan", () => {
  const steps = [{ id: "a", title: "Add dark values" }, { id: "b", title: "Check the pages" }];

  it("offers Start and Edit only when it is ready", async () => {
    const onStart = vi.fn();
    const { rerender } = render(<Plan title="Dark theme" steps={steps} status="writing" onStart={onStart} onEdit={() => undefined} />);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<Plan title="Dark theme" steps={steps} onStart={onStart} onEdit={() => undefined} />);
    await userEvent.click(screen.getByRole("button", { name: "Start" }));
    expect(onStart).toHaveBeenCalledTimes(1);
    rerender(<Plan title="Dark theme" steps={steps} status="approved" onStart={onStart} onEdit={() => undefined} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("region", { name: "Dark theme" })).toBeVisible();
  });
});

describe("TaskList", () => {
  it("says the state of every task and counts skipped tasks as done", () => {
    render(
      <TaskList
        tasks={[
          { id: "a", title: "Read", status: "done" },
          { id: "b", title: "Write", status: "skipped" },
          { id: "c", title: "Test", status: "error" },
        ]}
      />,
    );
    expect(screen.getByRole("img", { name: "Done" })).toBeVisible();
    expect(screen.getByRole("img", { name: "Failed" })).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("2 of 3 tasks done");
  });

  it("opens and closes", async () => {
    render(<TaskList tasks={[{ id: "a", title: "Read" }]} defaultOpen={false} />);
    const header = screen.getByRole("button", { name: /Tasks/ });
    expect(header).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(header);
    expect(screen.getByText("Read")).toBeVisible();
  });
});

describe("Checkpoint", () => {
  it("asks before it goes back, with the focus on the safe answer", async () => {
    const onRestore = vi.fn();
    render(<Checkpoint title="Before the header" onRestore={onRestore} />);
    await userEvent.click(screen.getByRole("button", { name: /Restore/ }));
    expect(onRestore).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: /Restore/ })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.click(screen.getByRole("button", { name: "Go back" }));
    expect(onRestore).toHaveBeenCalledTimes(1);
  });
});

describe("Queue", () => {
  function Demo() {
    const [items, setItems] = useState<QueueItem[]>([
      { id: "1", text: "One" },
      { id: "2", text: "Two" },
      { id: "3", text: "Three" },
    ]);
    return <Queue items={items} onItemsChange={setItems} />;
  }

  it("changes the order with the arrow keys and keeps the focus", async () => {
    render(<Demo />);
    screen.getByRole("button", { name: "Move One" }).focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getAllByRole("button", { name: /^Move/ }).map((b) => b.getAttribute("aria-label"))).toEqual([
      "Move Two",
      "Move One",
      "Move Three",
    ]);
    expect(screen.getByRole("button", { name: "Move One" })).toHaveFocus();
    expect(screen.getByText("Moved to 2 of 3")).toBeInTheDocument();
  });

  it("moves the focus to the next message after Remove", async () => {
    render(<Demo />);
    await userEvent.click(screen.getByRole("button", { name: "Remove One" }));
    expect(screen.getByRole("button", { name: "Remove Two" })).toHaveFocus();
  });
});

describe("AgentCard", () => {
  it("writes the state in words", () => {
    render(<AgentCard name="Researcher" status="waiting" activity="Which tone?" />);
    const card = screen.getByRole("article", { name: "Researcher" });
    expect(within(card).getByRole("status")).toHaveTextContent("Needs you");
  });
});

describe("SubagentTree", () => {
  it("is one Tab stop that moves, opens and closes with the arrow keys", async () => {
    const onValueChange = vi.fn();
    render(
      <SubagentTree
        onValueChange={onValueChange}
        agents={[{ id: "lead", name: "Lead", status: "running", children: [{ id: "a", name: "Prices", status: "done", time: "24s" }] }]}
      />,
    );
    await userEvent.tab();
    expect(screen.getByRole("treeitem", { name: /Lead/ })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("treeitem", { name: /Prices, Done/ })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("a");
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(screen.queryByRole("treeitem", { name: /Prices/ })).toBeNull();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("treeitem", { name: /Prices/ })).toBeVisible();
  });
});

describe("RunTimeline", () => {
  it("lists the steps with their time and opens the details", async () => {
    render(
      <RunTimeline
        spans={[
          { id: "a", name: "Plan the work", kind: "model", start: 0, end: 2400, details: "240 tokens" },
          { id: "b", name: "Search", kind: "tool", start: 2400, end: 4000, error: true },
        ]}
      />,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getAllByRole("listitem")[1]).toHaveTextContent(/failed/);
    const step = screen.getByRole("button", { name: /Plan the work/ });
    await userEvent.click(step);
    expect(step).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("240 tokens")).toBeVisible();
  });
});

describe("ArtifactPanel", () => {
  it("switches between the preview and the code", async () => {
    render(<ArtifactPanel title="Page" preview={<p>Hello</p>} code="<p>Hello</p>" />);
    expect(screen.getByText("Hello")).toBeVisible();
    await userEvent.click(screen.getByRole("tab", { name: "Code" }));
    expect(screen.getByText("<p>Hello</p>")).toBeVisible();
  });
});

describe("DiffViewer", () => {
  it("finds added and removed lines", () => {
    render(<DiffViewer name="a.ts" before={"one\ntwo\nthree\n"} after={"one\n2\nthree\nfour\n"} />);
    expect(screen.getByText("2 lines added")).toBeInTheDocument();
    expect(screen.getByText("1 line removed")).toBeInTheDocument();
    expect(screen.getAllByRole("row").map((row) => row.getAttribute("data-kind"))).toEqual(["same", "remove", "add", "same", "add"]);
  });

  it("folds long parts without changes, and opens them", async () => {
    const lines = Array.from({ length: 20 }, (_, i) => `line ${i}`);
    render(<DiffViewer name="a.ts" before={lines.join("\n")} after={[...lines, "new"].join("\n")} />);
    expect(screen.queryByText("line 0")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Show 17 lines without changes" }));
    expect(screen.getByText("line 0")).toBeVisible();
  });

  it("says when nothing changed, and which answer was given", () => {
    render(<DiffViewer name="a.ts" before="one" after="one" status="accepted" />);
    expect(screen.getByText("No changes")).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("Accepted");
  });
});

describe("Terminal", () => {
  it("turns ANSI codes into colors, never into text", () => {
    render(<Terminal entries={[{ id: "1", command: "npm test", output: "\u001b[32mpassed\u001b[0m and done", exitCode: 1 }]} />);
    const output = screen.getByRole("region", { name: "Terminal output" });
    expect(within(output).getByText("passed")).toHaveClass("text-success");
    expect(output.textContent).not.toContain("[32m");
    expect(screen.getByText("Stopped with exit code 1")).toHaveAttribute("role", "status");
  });
});

describe("StackTrace", () => {
  const chrome = "TypeError: No color\n    at getColor (src/theme.ts:9:24)\n    at render (/app/node_modules/react-dom/index.js:1:2)";

  it("reads the stacks of Chrome and Firefox", () => {
    expect(parseStack(chrome)).toMatchObject({
      name: "TypeError",
      message: "No color",
      frames: [{ name: "getColor", file: "src/theme.ts", line: 9, column: 24 }, { library: true }],
    });
    expect(parseStack("getColor@http://localhost:3000/theme.js:9:24").frames[0]).toMatchObject({ name: "getColor", line: 9 });
  });

  it("folds library calls and opens your own files", async () => {
    const onOpen = vi.fn();
    render(<StackTrace stack={chrome} onOpen={onOpen} />);
    expect(screen.queryByText(/react-dom/)).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: /1 library call/ }));
    expect(screen.getByText(/react-dom/)).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: /getColor/ }));
    expect(onOpen.mock.calls[0][0]).toMatchObject({ file: "src/theme.ts", line: 9 });
  });
});

describe("TestResults", () => {
  it("shows the first error and filters by result", async () => {
    render(
      <TestResults
        suites={[
          {
            name: "a.test.ts",
            tests: [
              { id: "1", name: "works", status: "passed" },
              { id: "2", name: "breaks", status: "failed", error: "Expected 1" },
            ],
          },
        ]}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("1 of 2 tests failed");
    expect(screen.getByText("Expected 1")).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: /^Failed\s*1/ }));
    expect(screen.queryByText("works")).toBeNull();
  });

  it("speaks of one test in the singular", () => {
    render(<TestResults suites={[{ name: "a", tests: [{ id: "1", name: "works", status: "passed" }] }]} />);
    expect(screen.getByRole("status")).toHaveTextContent("1 test passed");
  });
});

describe("WebPreview", () => {
  it("keeps the page in a sandbox away from the site", () => {
    render(<WebPreview title="The page" html="<p>Hi</p>" />);
    const frame = screen.getByTitle("The page");
    expect(frame).toHaveAttribute("sandbox", "allow-scripts allow-forms");
  });

  it("says what to do when the page did not load", () => {
    render(<WebPreview title="The page" status="error" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Check that it is running");
  });
});

describe("VoiceInput", () => {
  it("moves the focus to Finish, and Escape cancels", async () => {
    const onCancel = vi.fn();
    function Demo() {
      const [status, setStatus] = useState<"idle" | "listening">("idle");
      return (
        <VoiceInput
          status={status}
          onStart={() => setStatus("listening")}
          onCancel={() => {
            onCancel();
            setStatus("idle");
          }}
        />
      );
    }
    render(<Demo />);
    await userEvent.click(screen.getByRole("button", { name: "Start talking" }));
    expect(screen.getByRole("button", { name: "Finish recording" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Start talking" })).toHaveFocus();
  });
});

describe("VoiceOrb", () => {
  it("always has the state in words", () => {
    render(<VoiceOrb status="thinking" />);
    expect(screen.getByRole("status")).toHaveTextContent("Thinking");
  });
});

describe("Transcript", () => {
  const segments = [
    { id: "1", speaker: "Maya", start: 0, end: 4, text: "Thanks for joining." },
    { id: "2", speaker: "Maya", start: 4, end: 8, text: "Shall we start?" },
  ];

  it("marks the line that plays and jumps to another", () => {
    const onSeek = vi.fn();
    render(<Transcript segments={segments} time={5} onSeek={onSeek} />);
    expect(screen.getAllByText("Maya")).toHaveLength(1);
    expect(screen.getByRole("button", { name: /Shall\s*we\s*start/ })).toHaveAttribute("aria-current", "true");
    fireEvent.click(screen.getByRole("button", { name: /Thanks for joining/ }));
    expect(onSeek).toHaveBeenCalledWith(0);
  });

  it("is a log while it is live", () => {
    render(<Transcript segments={segments} />);
    expect(screen.getByRole("log", { name: "Transcript" })).toBeVisible();
  });
});

describe("ImageGeneration", () => {
  it("chooses a finished image and tries a failed one again", async () => {
    const onValueChange = vi.fn();
    const onRetry = vi.fn();
    render(
      <ImageGeneration
        images={[
          { id: "1", status: "done", src: "data:,", alt: "Hills at dawn" },
          { id: "2", status: "error", alt: "Hills at noon" },
        ]}
        onValueChange={onValueChange}
        onRetry={onRetry}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Choose Hills at dawn" }));
    expect(onValueChange).toHaveBeenCalledWith("1");
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry.mock.calls[0][0]).toMatchObject({ id: "2" });
  });
});

describe("WorkflowCanvas", () => {
  it("reads a step with its state and where it leads, and does not hang on a loop", () => {
    render(
      <WorkflowCanvas
        steps={[
          { id: "a", title: "Form", status: "done" },
          { id: "b", title: "Sort", status: "running" },
        ]}
        links={[
          { from: "a", to: "b" },
          { from: "b", to: "a" },
        ]}
      />,
    );
    expect(screen.getByLabelText("Form, Done, leads to Sort")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Zoom in" })).toBeInTheDocument();
  });
});
