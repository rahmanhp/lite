// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../accordion";
import { Avatar, AvatarFallback } from "../avatar";
import { Card, CardTitle } from "../card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../collapsible";
import { Kbd } from "../kbd";
import { Separator, SeparatorLabel } from "../separator";

describe("Card, Avatar, Kbd and Separator", () => {
  it("styles the card variant", () => {
    render(
      <Card variant="elevated">
        <CardTitle>Starter plan</CardTitle>
      </Card>,
    );
    expect(screen.getByRole("heading", { name: "Starter plan" }).parentElement).toHaveClass("shadow-md");
  });

  it("shows avatar initials without an image", () => {
    render(
      <Avatar size={40}>
        <AvatarFallback>AP</AvatarFallback>
      </Avatar>,
    );
    expect(screen.getByText("AP").parentElement).toHaveClass("size-10");
  });

  it("renders a kbd element", () => {
    render(<Kbd>Esc</Kbd>);
    expect(screen.getByText("Esc").tagName).toBe("KBD");
  });

  it("exposes a separator only when not decorative", () => {
    render(
      <>
        <Separator decorative={false} />
        <SeparatorLabel>or</SeparatorLabel>
      </>,
    );
    expect(screen.getAllByRole("separator")).toHaveLength(1);
    expect(screen.getByText("or")).toBeInTheDocument();
  });
});

describe("Accordion and Collapsible", () => {
  it("opens an accordion item", async () => {
    render(
      <Accordion type="single" collapsible>
        <AccordionItem value="a">
          <AccordionTrigger>Is it free?</AccordionTrigger>
          <AccordionContent>Yes.</AccordionContent>
        </AccordionItem>
      </Accordion>,
    );
    const trigger = screen.getByRole("button", { name: "Is it free?" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Yes.")).toBeVisible();
  });

  it("toggles a collapsible", async () => {
    render(
      <Collapsible>
        <CollapsibleTrigger>Details</CollapsibleTrigger>
        <CollapsibleContent>Region: Jakarta</CollapsibleContent>
      </Collapsible>,
    );
    expect(screen.queryByText("Region: Jakarta")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Details" }));
    expect(screen.getByText("Region: Jakarta")).toBeInTheDocument();
  });
});
