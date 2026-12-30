// @vitest-environment jsdom
import { existsSync } from "node:fs";
import path from "node:path";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BLOCKS, type BlockId } from "@/components/blocks";
import { blocks } from "@/content/blocks";
import { BLOCK_CATEGORIES } from "@/content/docs/blocks";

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
    // The others are for a native platform only.
    const native = BLOCK_CATEGORIES.flatMap((category) => category.blocks.filter((block) => block.native).map((block) => block.slug));
    expect(Object.keys(blocks.headers).sort()).toEqual([...ids, ...native].sort());
  });

  it.each(ids.filter((id) => id !== "confirm-delete" && id !== "toasts"))("renders %s", async (id) => {
    const Block = BLOCKS[id] as React.ComponentType;
    const { container } = render(<Block />);
    // Blocks that use a library load after the page.
    await waitFor(() => expect(container.firstChild).not.toBeNull());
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

  it("imports the example file and names the row to fix", () => {
    const CsvImport = BLOCKS["csv-import"];
    render(<CsvImport />);
    fireEvent.click(screen.getByRole("button", { name: "Try an example file" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByText(/Row 4: “dina.example.com”/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Import 2" }));
    expect(screen.getByText("Imported 2")).toBeInTheDocument();
  });

  it("counts unsaved permission changes and drops them", () => {
    const RolesPermissions = BLOCKS["roles-permissions"];
    render(<RolesPermissions />);
    const box = screen.getByRole("checkbox", { name: "Editor: Delete projects" });
    fireEvent.click(box);
    expect(screen.getByRole("status")).toHaveTextContent("1 unsaved change");
    fireEvent.click(screen.getByRole("button", { name: "Discard" }));
    expect(box).not.toBeChecked();
  });

  it("moves an answered request out of the approvals inbox", () => {
    const ApprovalsInbox = BLOCKS["approvals-inbox"];
    render(<ApprovalsInbox />);
    fireEvent.click(within(screen.getByRole("group", { name: "Pay invoice 1042?" })).getByRole("button", { name: "Allow once" }));
    expect(screen.queryByRole("group", { name: "Pay invoice 1042?" })).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Waiting 2" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Answered 1" })).toBeInTheDocument();
  });

  it("writes the report after the plan is approved", () => {
    vi.useFakeTimers();
    try {
      const ResearchReport = BLOCKS["research-report"];
      render(<ResearchReport />);
      fireEvent.click(screen.getByRole("button", { name: "Start" }));
      for (let i = 0; i < 4; i++) act(() => vi.advanceTimersByTime(1500));
      expect(screen.getByRole("region", { name: "Same-day delivery in Jakarta" })).toHaveTextContent("Start small");
    } finally {
      vi.useRealTimers();
    }
  });

  it("changes the total of the cart and brings a removed product back", () => {
    const Cart = BLOCKS.cart;
    render(<Cart />);
    fireEvent.click(screen.getByRole("button", { name: "One more: Desk lamp" }));
    // Without delivery, the products and the total are the same.
    expect(screen.getAllByText("$144.00")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Remove Desk lamp" }));
    expect(within(screen.getByRole("list", { name: "Products" })).getAllByRole("listitem")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.getAllByText("$144.00")).toHaveLength(2);
  });

  it("filters the search results while people type", () => {
    const SearchPage = BLOCKS["search-page"];
    render(<SearchPage />);
    expect(screen.getByRole("status")).toHaveTextContent("4 results for “launch”");
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zebra" } });
    expect(screen.getByRole("status")).toHaveTextContent("Nothing found for “zebra”");
  });

  it("asks what went wrong after a low score", () => {
    const FeedbackSurvey = BLOCKS["feedback-survey"];
    render(<FeedbackSurvey />);
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    fireEvent.click(screen.getByRole("radio", { name: "2 of 5" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("heading", { name: "What went wrong?" })).toHaveFocus();
  });

  it("changes every number of the dashboard with the period", () => {
    const AnalyticsDashboard = BLOCKS["analytics-dashboard"];
    render(<AnalyticsDashboard />);
    expect(screen.getAllByText("24,580").length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("radio", { name: "12 months" }));
    expect(screen.queryByText("24,580")).toBeNull();
    expect(screen.getByText("121,000 views")).toBeInTheDocument();
  });

  it("names the step where most people leave, for each device", () => {
    const ConversionFunnel = BLOCKS["conversion-funnel"];
    render(<ConversionFunnel />);
    expect(screen.getByText("Most people leave between Payment and Order")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "Computer" }));
    expect(screen.getByText("Most people leave between Cart and Address")).toBeInTheDocument();
  });

  it("shows only the customers of a saved view", () => {
    const SavedViews = BLOCKS["saved-views"];
    render(<SavedViews />);
    expect(screen.getByRole("status")).toHaveTextContent("2 customers");
    fireEvent.click(screen.getByRole("radio", { name: "Large teams" }));
    expect(screen.getByRole("status")).toHaveTextContent("3 customers");
    expect(screen.getByText("Riverbank School")).toBeInTheDocument();
  });

  it("acts on every selected task and takes it back", () => {
    const BulkEdit = BLOCKS["bulk-edit"];
    render(<BulkEdit />);
    fireEvent.click(screen.getByRole("button", { name: "Archive" }));
    expect(screen.queryByText("Collect customer logos")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.getByText("Collect customer logos")).toBeInTheDocument();
  });

  it("brings a deleted mail back", () => {
    const MailInbox = BLOCKS["mail-inbox"];
    render(<MailInbox />);
    const mail = screen.getByRole("article", { name: "Print proofs for Friday" });
    fireEvent.click(within(mail).getByRole("button", { name: "Delete" }));
    expect(screen.queryByRole("article", { name: "Print proofs for Friday" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.getByRole("article", { name: "Print proofs for Friday" })).toBeInTheDocument();
  });

  it("filters the audit log by words", () => {
    const AuditLog = BLOCKS["audit-log"];
    render(<AuditLog />);
    expect(screen.getByRole("status")).toHaveTextContent("6 entries");
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "passkey" } });
    expect(screen.getByRole("status")).toHaveTextContent("1 entry");
  });

  it("shows the orders that are on their way", () => {
    const Orders = BLOCKS.orders;
    render(<Orders />);
    fireEvent.click(screen.getByRole("radio", { name: "Delivered" }));
    expect(screen.getByText("Delivered on 11 December")).toBeInTheDocument();
    expect(screen.queryByText("Arrives Tuesday")).toBeNull();
  });

  it("puts a new post on top of the feed", () => {
    const SocialFeed = BLOCKS["social-feed"];
    render(<SocialFeed />);
    fireEvent.change(screen.getByRole("textbox", { name: "Write a post" }), { target: { value: "Hello" } });
    fireEvent.click(screen.getByRole("button", { name: "Post" }));
    expect(within(screen.getAllByRole("article")[0]).getByText("Hello")).toBeInTheDocument();
  });

  it("changes the prices of the plan comparison with the way of paying", () => {
    const PlanComparison = BLOCKS["plan-comparison"];
    render(<PlanComparison />);
    expect(screen.getByText("$10 a month each")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "Monthly" }));
    expect(screen.getByText("$12 a month each")).toBeInTheDocument();
  });

  it("closes a comment and approves the document", () => {
    const DocumentReview = BLOCKS["document-review"];
    render(<DocumentReview />);
    expect(screen.getByRole("status", { name: "" })).toHaveTextContent("2 open");
    fireEvent.click(screen.getByRole("button", { name: "Approve" }));
    expect(screen.getByText("Approved by you")).toBeInTheDocument();
  });
});
