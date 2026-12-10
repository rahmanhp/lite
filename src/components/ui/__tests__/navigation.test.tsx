// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "../breadcrumb";
import { Combobox } from "../combobox";
import { FileUpload, FileUploadItem } from "../file-upload";
import { Pagination, PaginationContent, PaginationItem, PaginationLink } from "../pagination";
import { Sidebar, SidebarItem, SidebarLabel } from "../sidebar";
import { Slider } from "../slider";
import { Step, Stepper } from "../stepper";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../tabs";

afterEach(cleanup);

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  Element.prototype.scrollIntoView ??= () => {};
  Element.prototype.hasPointerCapture ??= () => false;
});

describe("Advanced inputs", () => {
  it("names each slider thumb", () => {
    render(<Slider defaultValue={[20, 80]} thumbLabels={["Minimum", "Maximum"]} />);
    expect(screen.getByRole("slider", { name: "Minimum" })).toHaveAttribute("aria-valuenow", "20");
    expect(screen.getByRole("slider", { name: "Maximum" })).toHaveAttribute("aria-valuenow", "80");
  });

  it("filters the combobox and fills the field with the picked label", async () => {
    const options = [
      { value: "id", label: "Indonesia" },
      { value: "jp", label: "Japan" },
    ];
    render(<Combobox options={options} aria-label="Country" emptyText="No country found." />);
    const input = screen.getByRole("combobox");
    await userEvent.type(input, "zz");
    expect(screen.getByText("No country found.")).toBeInTheDocument();
    await userEvent.clear(input);
    await userEvent.type(input, "jap");
    await userEvent.click(screen.getByRole("option", { name: "Japan" }));
    expect(input).toHaveValue("Japan");
  });

  it("passes picked files on and names each remove button", async () => {
    const picked: string[] = [];
    render(
      <FileUpload title="Drop files" aria-label="Attachments" onFiles={(files) => picked.push(...files.map((f) => f.name))}>
        <FileUploadItem name="report.pdf" removeLabel="Remove report.pdf" onRemove={() => {}} />
      </FileUpload>,
    );
    await userEvent.upload(screen.getByLabelText("Attachments"), new File(["x"], "photo.png", { type: "image/png" }));
    expect(picked).toEqual(["photo.png"]);
    expect(screen.getByRole("button", { name: "Remove report.pdf" })).toBeInTheDocument();
  });
});

describe("Navigation", () => {
  it("switches tabs", async () => {
    render(
      <Tabs defaultValue="a">
        <TabsList aria-label="Sections">
          <TabsTrigger value="a">Overview</TabsTrigger>
          <TabsTrigger value="b">Activity</TabsTrigger>
        </TabsList>
        <TabsContent value="a">First</TabsContent>
        <TabsContent value="b">Second</TabsContent>
      </Tabs>,
    );
    await userEvent.click(screen.getByRole("tab", { name: "Activity" }));
    expect(screen.getByRole("tab", { name: "Activity" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Second");
  });

  it("marks the current page in breadcrumb, pagination and sidebar", () => {
    render(
      <>
        <Breadcrumb aria-label="Breadcrumb">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Docs</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <Pagination aria-label="Pagination">
          <PaginationContent>
            <PaginationItem>
              <PaginationLink href="#1">1</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#2" isActive>
                2
              </PaginationLink>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
        <Sidebar aria-label="Workspace" collapsed>
          <SidebarItem href="#p" active>
            <SidebarLabel>Projects</SidebarLabel>
          </SidebarItem>
        </Sidebar>
      </>,
    );
    expect(screen.getByText("Docs")).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "2" })).toHaveAttribute("aria-current", "page");
    // Collapsed hides labels visually only, so the link keeps its name.
    expect(screen.getByRole("link", { name: "Projects" })).toHaveAttribute("aria-current", "page");
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
  });

  it("marks the current step and reads the done status", () => {
    render(
      <Stepper aria-label="Checkout">
        <Step index={1} status="done" statusLabel="completed">
          Account
        </Step>
        <Step index={2} status="current">
          Shipping
        </Step>
      </Stepper>,
    );
    const steps = screen.getAllByRole("listitem");
    expect(steps).toHaveLength(2);
    expect(steps[0]).toHaveTextContent("Account(completed)");
    expect(steps[1]).toHaveAttribute("aria-current", "step");
  });
});
