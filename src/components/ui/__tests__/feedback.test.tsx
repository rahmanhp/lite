// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Alert, AlertDescription, AlertTitle } from "../alert";
import { Badge } from "../badge";
import { EmptyState, EmptyStateTitle } from "../empty-state";
import { Progress } from "../progress";
import { Skeleton } from "../skeleton";
import { Spinner } from "../spinner";

describe("Alert", () => {
  it("is an alert for danger and a status for info", () => {
    render(
      <>
        <Alert tone="danger">
          <AlertTitle>Payment failed</AlertTitle>
          <AlertDescription>Try again.</AlertDescription>
        </Alert>
        <Alert>
          <AlertTitle>Saved</AlertTitle>
        </Alert>
      </>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Payment failed");
    expect(screen.getByRole("status")).toHaveClass("bg-info-subtle");
  });
});

describe("Badge", () => {
  it("renders the variant and a decorative dot", () => {
    const { container } = render(
      <Badge variant="warning" dot>
        New
      </Badge>,
    );
    expect(screen.getByText("New")).toHaveClass("bg-warning-subtle");
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull();
  });
});

describe("Progress", () => {
  it("is a labeled progressbar with its value", () => {
    render(<Progress value={60} label="Uploading" />);
    const bar = screen.getByRole("progressbar", { name: "Uploading" });
    expect(bar).toHaveAttribute("aria-valuenow", "60");
    expect(screen.getByText("60%")).toBeInTheDocument();
  });
});

describe("Spinner, Skeleton and Empty State", () => {
  it("announces loading only when labeled", () => {
    render(<Spinner label="Loading" />);
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
  });

  it("hides skeletons from assistive tech", () => {
    const { container } = render(<Skeleton className="h-3" />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
  });

  it("gives the empty state a heading", () => {
    render(
      <EmptyState>
        <EmptyStateTitle>No projects yet</EmptyStateTitle>
      </EmptyState>,
    );
    expect(screen.getByRole("heading", { name: "No projects yet" })).toBeInTheDocument();
  });
});
