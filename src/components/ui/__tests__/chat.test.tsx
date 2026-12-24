// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Approval } from "../approval";
import { Attachment } from "../attachment";
import { BranchSwitcher } from "../branch-switcher";
import { ClarifyingQuestion } from "../clarifying-question";
import { ContextMeter } from "../context-meter";
import { Conversation } from "../conversation";
import { ConversationList } from "../conversation-list";
import { DropdownMenuItem } from "../dropdown-menu";
import { Message } from "../message";
import { MessageActions, type MessageRating } from "../message-actions";
import { ModelPicker } from "../model-picker";
import { PromptInput, type PromptFile } from "../prompt-input";
import { Reasoning } from "../reasoning";
import { SourceMark, Sources } from "../sources";
import { Suggestion, Suggestions } from "../suggestions";
import { ToolCall } from "../tool-call";
import { TypingIndicator } from "../typing-indicator";

// jsdom has no layout: Radix menus only need these to exist.
Element.prototype.scrollIntoView ??= () => undefined;
Element.prototype.hasPointerCapture ??= () => false;
Element.prototype.scrollTo ??= () => undefined;
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

afterEach(cleanup);

function Field({ files: initial = [], ...props }: { files?: PromptFile[] } & Partial<Parameters<typeof PromptInput>[0]>) {
  const [value, setValue] = useState("");
  const [files, setFiles] = useState(initial);
  return <PromptInput value={value} onValueChange={setValue} files={files} onFilesChange={setFiles} {...props} />;
}

describe("PromptInput", () => {
  it("sends with Enter, starts a new line with Shift+Enter, and keeps the text", async () => {
    const onSend = vi.fn();
    render(<Field onSend={onSend} />);
    const field = screen.getByRole("textbox", { name: "Message" });
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
    await userEvent.type(field, "{Enter}");
    expect(onSend).not.toHaveBeenCalled();
    await userEvent.type(field, "Hi{Shift>}{Enter}{/Shift}there{Enter}");
    expect(onSend).toHaveBeenCalledTimes(1);
    expect(field).toHaveValue("Hi\nthere");
    expect(field).toHaveFocus();
  });

  it("does not send while an input method is composing", () => {
    const onSend = vi.fn();
    render(<PromptInput value="にほん" onValueChange={() => undefined} onSend={onSend} />);
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter", isComposing: true });
    expect(onSend).not.toHaveBeenCalled();
  });

  it("turns Send into Stop while writing, also with Escape", async () => {
    const onStop = vi.fn();
    const onSend = vi.fn();
    render(<PromptInput value="Next" onValueChange={() => undefined} status="writing" onStop={onStop} onSend={onSend} />);
    expect(screen.queryByRole("button", { name: "Send" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Stop" }));
    await userEvent.type(screen.getByRole("textbox"), "{Enter}{Escape}");
    expect(onStop).toHaveBeenCalledTimes(2);
    expect(onSend).not.toHaveBeenCalled();
  });

  it("adds pasted files, waits for uploads and moves the focus after Remove", async () => {
    render(<Field files={[{ id: "a", name: "a.pdf" }, { id: "b", name: "b.pdf", status: "uploading" }]} />);
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Remove a.pdf" }));
    expect(screen.getByRole("button", { name: "Remove b.pdf" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(screen.getByRole("textbox")).toHaveFocus();
    fireEvent.paste(screen.getByRole("textbox"), { clipboardData: { files: [new File(["x"], "c.png")] } });
    expect(screen.getByRole("group", { name: /^c.png, Image/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send" })).toBeEnabled();
  });
});

describe("Message and Conversation", () => {
  it("says who is speaking and holds the actions back until the reply is done", () => {
    const actions = <button type="button">Copy</button>;
    const { rerender } = render(
      <Message status="writing" actions={actions}>
        Start
      </Message>,
    );
    expect(screen.getByText("Assistant:")).toHaveClass("sr-only");
    expect(screen.queryByRole("button")).toBeNull();
    expect(document.querySelector("[data-slot=message]")).toHaveAttribute("aria-busy", "true");
    rerender(<Message actions={actions}>Start</Message>);
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
  });

  it("shows the error and tries again", async () => {
    const onRetry = vi.fn();
    render(<Message status="error" error="Connection lost." onRetry={onRetry} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Connection lost.");
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalled();
  });

  it("is a named log, or the welcome when there are no messages", () => {
    const { rerender } = render(<Conversation empty={<p>What can I help with?</p>}>{[]}</Conversation>);
    expect(screen.getByText("What can I help with?")).toBeInTheDocument();
    rerender(
      <Conversation empty={<p>What can I help with?</p>}>
        <Message from="user">Hi</Message>
      </Conversation>,
    );
    expect(within(screen.getByRole("log", { name: "Conversation" })).getByText("Hi")).toBeInTheDocument();
    expect(screen.queryByText("What can I help with?")).toBeNull();
  });
});

describe("ConversationList", () => {
  const now = new Date(2026, 11, 24, 12);
  const items = [
    { id: "old", title: "Old", date: new Date(2026, 9, 2) },
    { id: "week", title: "Week", date: new Date(2026, 11, 19) },
    { id: "today", title: "Dinner", date: new Date(2026, 11, 24, 0, 5) },
    { id: "yesterday", title: "Trip", date: new Date(2026, 11, 23, 23, 55) },
  ];

  it("sorts and groups by date, and marks the open one", () => {
    render(<ConversationList items={items} value="today" now={now} />);
    expect(screen.getAllByRole("list").map((list) => list.textContent)).toEqual(["Dinner", "Trip", "Week", "Old"]);
    for (const name of ["Today", "Yesterday", "Last 7 days", "October 2026"]) {
      expect(screen.getByRole("list", { name })).toBeInTheDocument();
    }
    expect(screen.getByRole("button", { name: "Dinner" })).toHaveAttribute("aria-current", "true");
  });

  it("moves with the arrow keys, opens a row and its menu", async () => {
    const onValueChange = vi.fn();
    render(
      <ConversationList items={items} now={now} onValueChange={onValueChange} menu={() => <DropdownMenuItem>Rename</DropdownMenuItem>} />,
    );
    screen.getByRole("button", { name: "Dinner" }).focus();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("yesterday");
    await userEvent.click(screen.getByRole("button", { name: "Options for Trip" }));
    expect(screen.getByRole("menuitem", { name: "Rename" })).toBeInTheDocument();
  });
});

describe("Message Actions and Branch Switcher", () => {
  it("toggles the rating, and copies the text", async () => {
    const user = userEvent.setup();
    function Demo() {
      const [rating, setRating] = useState<MessageRating>(null);
      return <MessageActions text="Hello" rating={rating} onRatingChange={setRating} />;
    }
    render(<Demo />);
    const good = screen.getByRole("button", { name: "Good reply" });
    await user.click(good);
    expect(good).toHaveAttribute("aria-pressed", "true");
    await user.click(good);
    expect(good).toHaveAttribute("aria-pressed", "false");
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(await navigator.clipboard.readText()).toBe("Hello");
    expect(screen.getByRole("status")).toHaveTextContent("Copied");
  });

  it("does not say Copied when the browser refuses", async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValueOnce(new Error("denied"));
    render(<MessageActions text="Hello" />);
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("stops at the ends, and renders nothing for one version", async () => {
    const onIndexChange = vi.fn();
    const { rerender, container } = render(<BranchSwitcher index={2} count={3} onIndexChange={onIndexChange} />);
    expect(screen.getByRole("button", { name: "Next version" })).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(screen.getByRole("button", { name: "Next version" }));
    expect(onIndexChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Previous version" }));
    expect(onIndexChange).toHaveBeenCalledWith(1);
    rerender(<BranchSwitcher index={0} count={1} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("Typing Indicator, Suggestions and Model Picker", () => {
  it("has one label for screen readers", () => {
    render(<TypingIndicator />);
    expect(screen.getByRole("status")).toHaveTextContent("Typing");
  });

  it("sends the text of a suggestion, or its value", async () => {
    const onSelect = vi.fn();
    render(
      <Suggestions layout="list" aria-label="Suggestions">
        <Suggestion onSelect={onSelect}>Plan my week</Suggestion>
        <Suggestion onSelect={onSelect} value="Draft a reply to Ana">
          Draft a reply
        </Suggestion>
      </Suggestions>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Plan my week" }));
    await userEvent.click(screen.getByRole("button", { name: "Draft a reply" }));
    expect(onSelect.mock.calls).toEqual([["Plan my week"], ["Draft a reply to Ana"]]);
  });

  it("names the model in use and changes it", async () => {
    const onValueChange = vi.fn();
    const models = [
      { id: "pro", name: "Lite Pro", description: "Hard tasks" },
      { id: "fast", name: "Lite Fast" },
    ];
    render(<ModelPicker models={models} value="pro" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Model, Lite Pro" }));
    expect(screen.getByRole("menuitemradio", { name: /Lite Pro/ })).toBeChecked();
    await userEvent.click(screen.getByRole("menuitemradio", { name: "Lite Fast" }));
    expect(onValueChange).toHaveBeenCalledWith("fast");
  });
});

describe("Reasoning and Tool Call", () => {
  it("closes by itself when it is done, unless the person opened it", async () => {
    const { rerender } = render(
      <Reasoning status="thinking" defaultOpen>
        <p>Step</p>
      </Reasoning>,
    );
    expect(screen.getByText("Step")).toBeInTheDocument();
    rerender(
      <Reasoning seconds={8} defaultOpen>
        <p>Step</p>
      </Reasoning>,
    );
    const header = screen.getByRole("button", { name: "Thought for 8 seconds" });
    expect(header).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(header);
    expect(header).toHaveAttribute("aria-expanded", "true");
  });

  it("opens the input and output, and announces the result", async () => {
    render(<ToolCall name="Search files" status="done" details="3 files found" input={{ query: "plan" }} output="plan.md" />);
    expect(screen.getByRole("status")).toHaveTextContent("Search files, 3 files found");
    await userEvent.click(screen.getByRole("button"));
    expect(screen.getByText(/"query": "plan"/)).toBeInTheDocument();
    expect(screen.getByText("plan.md")).toBeInTheDocument();
  });

  it("offers Try again after an error only", async () => {
    const onRetry = vi.fn();
    const { rerender } = render(<ToolCall name="Search files" onRetry={onRetry} />);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<ToolCall name="Search files" status="error" details="No access" onRetry={onRetry} />);
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalled();
  });
});

describe("Approval and Clarifying Question", () => {
  it("passes the scope, then shows the result and keeps the focus", async () => {
    const onAllow = vi.fn();
    const { rerender } = render(<Approval title="Send this email?" onAllow={onAllow} />);
    await userEvent.click(screen.getByRole("button", { name: "Always allow" }));
    expect(onAllow).toHaveBeenCalledWith("always");
    rerender(<Approval title="Send this email?" status="approved" />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("group", { name: "Send this email?" })).toHaveFocus();
    expect(screen.getByText("Allowed")).toBeInTheDocument();
  });

  it("picks with the number keys and sends with Enter", async () => {
    const onSend = vi.fn();
    render(<ClarifyingQuestion question="Which format?" answers={["Document", "Slides"]} onSend={onSend} />);
    const send = screen.getByRole("button", { name: "Send" });
    expect(send).toBeDisabled();
    screen.getByRole("radio", { name: "Document" }).focus();
    await userEvent.keyboard("2");
    expect(screen.getByRole("radio", { name: "Slides" })).toBeChecked();
    await userEvent.keyboard("{Enter}");
    expect(onSend).toHaveBeenCalledTimes(1);
    expect(onSend).toHaveBeenCalledWith(["Slides"]);
    expect(screen.queryByRole("radio")).toBeNull();
    expect(screen.getByRole("form", { name: "Which format?" })).toHaveFocus();
  });

  it("keeps several answers in their own order", async () => {
    const onSend = vi.fn();
    render(<ClarifyingQuestion multiple question="Who for?" answers={["Team", "Customers", "Investors"]} onSend={onSend} />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Investors" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "Team" }));
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(onSend).toHaveBeenCalledWith(["Team", "Investors"]);
  });
});

describe("Sources, Attachment and Context Meter", () => {
  const items = [{ title: "Launch guide", href: "https://www.example.com/launch/" }, { title: "Notes", address: "brief.pdf, page 4" }];

  it("opens the list from the summary and one source from its mark", async () => {
    render(
      <>
        <Sources items={items} />
        <SourceMark source={items[1]} number={2} />
      </>,
    );
    await userEvent.click(screen.getByRole("button", { name: "2 sources" }));
    const link = screen.getByRole("link", { name: /Launch guide/ });
    expect(link).toHaveTextContent("example.com/launch");
    expect(link).toHaveAttribute("rel", "noopener");
    await userEvent.keyboard("{Escape}");
    await userEvent.click(screen.getByRole("button", { name: "Source 2, Notes" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("brief.pdf, page 4");
  });

  it("reads the file as one item and announces the end of an upload", () => {
    const { rerender } = render(<Attachment name="brief.pdf" size={1_200_000} status="uploading" progress={60} />);
    expect(screen.getByRole("group", { name: "brief.pdf, Uploading 60%" })).toBeInTheDocument();
    rerender(<Attachment name="brief.pdf" size={1_200_000} />);
    expect(screen.getByRole("group", { name: "brief.pdf, PDF · 1.2 MB" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("brief.pdf uploaded");
  });

  it("is a meter with words, and warns from 80%", () => {
    const { rerender } = render(<ContextMeter used={64_000} total={200_000} />);
    const meter = screen.getByRole("meter", { name: "Context" });
    expect(meter).toHaveAttribute("aria-valuetext", "32 percent used");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    rerender(<ContextMeter used={170_000} total={200_000} variant="bar" />);
    expect(screen.getByText("170k of 200k")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("The context is almost full");
  });
});
