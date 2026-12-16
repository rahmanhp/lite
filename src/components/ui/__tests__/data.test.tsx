// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Chart } from "../chart";
import { CodeBlock } from "../code-block";
import { DataTable, type DataTableColumn } from "../data-table";

afterEach(cleanup);

type Row = { id: string; amount: number };
const rows: Row[] = [
  { id: "B", amount: 300 },
  { id: "A", amount: 100 },
  { id: "C", amount: 200 },
];
const columns: DataTableColumn<Row>[] = [
  { key: "id", header: "Invoice", cell: (r) => r.id, sortValue: (r) => r.id },
  { key: "amount", header: "Amount", cell: (r) => String(r.amount), sortValue: (r) => r.amount },
];
const labels = {
  search: "Search",
  selectAll: "Select all",
  selectRow: (id: string) => `Select ${id}`,
  selected: (n: number, t: number) => `${n} of ${t} selected`,
  previous: "Previous",
  next: "Next",
  empty: "Nothing",
};
const firstCells = () => screen.getAllByRole("row").slice(1).map((r) => within(r).getAllByRole("cell")[1].textContent);

describe("Data Table", () => {
  it("sorts, searches, selects and pages", async () => {
    render(<DataTable columns={columns} rows={rows} getRowId={(r) => r.id} searchText={(r) => r.id} pageSize={2} labels={labels} />);
    expect(firstCells()).toEqual(["B", "A"]);

    await userEvent.click(screen.getByRole("button", { name: "Amount" }));
    expect(screen.getByRole("columnheader", { name: "Amount" })).toHaveAttribute("aria-sort", "ascending");
    expect(firstCells()).toEqual(["A", "C"]);

    await userEvent.click(screen.getByRole("checkbox", { name: "Select all" }));
    expect(screen.getByRole("status")).toHaveTextContent("2 of 3 selected");

    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(firstCells()).toEqual(["B"]);
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();

    await userEvent.type(screen.getByRole("searchbox", { name: "Search" }), "zz");
    expect(screen.getByText("Nothing")).toBeInTheDocument();
  });
});

describe("Code Block and Chart", () => {
  it("copies the code and announces it", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<CodeBlock title="terminal" code="npx @liteds/cli add button" copyLabel="Copy code" copiedLabel="Copied" />);
    await userEvent.click(screen.getByRole("button", { name: "Copy code" }));
    expect(writeText).toHaveBeenCalledWith("npx @liteds/cli add button");
    expect(screen.getByRole("status")).toHaveTextContent("Copied");
  });

  it("gives screen readers the chart data as a table", () => {
    render(<Chart title="Visitors" series="This year" data={[{ label: "January", value: 42 }]} />);
    const table = screen.getByRole("table", { name: "Visitors, This year" });
    expect(within(table).getByRole("rowheader", { name: "January" })).toBeInTheDocument();
    expect(within(table).getByRole("cell", { name: "42" })).toBeInTheDocument();
  });
});
