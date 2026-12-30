// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AnimatedList } from "../animated-list";
import { BentoCard, BentoGrid } from "../bento-grid";
import { BlurFade } from "../blur-fade";
import { ConfettiButton, fireConfetti } from "../confetti";
import { DeviceMock } from "../device-mock";
import { fadeMask } from "../fade-mask";
import { Globe } from "../globe";
import { GridPattern } from "../grid-pattern";
import { Marquee } from "../marquee";
import { OrbitingCircles, OrbitRing } from "../orbiting-circles";
import { RippleButton } from "../ripple-button";
import { TestimonialCard } from "../testimonial-card";
import { TextMorph } from "../text-morph";
import { TextReveal } from "../text-reveal";
import { TextScramble } from "../text-scramble";
import { TiltCard } from "../tilt-card";
import { Typewriter } from "../typewriter";

let calm = false;
beforeEach(() => {
  calm = false;
  vi.useFakeTimers();
  window.matchMedia = ((query: string) => ({ matches: calm && query.includes("reduced-motion"), media: query, addEventListener: () => {}, removeEventListener: () => {} })) as unknown as typeof window.matchMedia;
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
const pass = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const hidden = (element: Element) => element.querySelector("[aria-hidden=true]")!.textContent!.replace("\u200b", "");

describe("Marquee", () => {
  it("shows its items once to screen readers and stops with its button", () => {
    const { container } = render(
      <Marquee>
        <a href="#a">Studio Kita</a>
      </Marquee>,
    );
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(container.querySelector("[inert]")).toHaveTextContent("Studio Kita");
    fireEvent.click(screen.getByRole("button", { name: "Pause the moving row" }));
    expect(container.firstElementChild).toHaveAttribute("data-paused");
    expect(screen.getByRole("button", { name: "Play the moving row" })).toBeInTheDocument();
  });

  it("takes the keyboard focus only when it scrolls by hand", () => {
    const row = () => render(<Marquee>Studio Kita</Marquee>).container.querySelector("[data-slot=marquee] > div");
    expect(row()).not.toHaveAttribute("tabindex");
    calm = true;
    expect(row()).toHaveAttribute("tabindex", "0");
  });
});

describe("BentoGrid", () => {
  it("names the link of a card by its title", () => {
    render(
      <BentoGrid>
        <BentoCard title="Fast" description="Ready at once" href="/fast" columns={2} />
        <BentoCard title="Safe" />
      </BentoGrid>,
    );
    expect(screen.getByRole("link", { name: "Fast" })).toHaveAttribute("href", "/fast");
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2);
  });
});

describe("Text effects", () => {
  it("gives the reveal the right heading and the whole text", () => {
    render(<TextReveal as="h1">Good design is quiet</TextReveal>);
    const title = screen.getByRole("heading", { level: 1, name: "Good design is quiet" });
    expect(title).not.toHaveAttribute("data-shown");
    pass(50);
    expect(title).toHaveAttribute("data-shown");
  });

  it("scrambles a new text and ends on the right one", () => {
    const { container, rerender } = render(<TextScramble duration={400}>Doors open</TextScramble>);
    const text = container.firstElementChild!;
    pass(50);
    pass(100);
    expect(text).toHaveAttribute("data-rolling");
    expect(text.querySelector(".sr-only")).toHaveTextContent("Doors open");
    pass(600);
    expect(hidden(text)).toBe("Doors open");
    rerender(<TextScramble duration={400}>See you</TextScramble>);
    pass(800);
    expect(hidden(text)).toBe("See you");
    expect(text).not.toHaveAttribute("data-rolling");
  });

  it("doesn't scramble with reduced motion", () => {
    calm = true;
    const { container } = render(<TextScramble>Doors open</TextScramble>);
    pass(50);
    pass(100);
    expect(container.firstElementChild).not.toHaveAttribute("data-rolling");
  });

  it("types, erases and stays on the last word without a loop", () => {
    const { container } = render(<Typewriter words={["ab", "cd"]} speed={10} pause={100} loop={false} />);
    const text = container.firstElementChild!;
    expect(text.querySelector(".sr-only")).toHaveTextContent("ab, cd");
    expect(hidden(text)).toBe("");
    for (let i = 0; i < 8; i++) pass(16);
    expect(hidden(text)).toBe("ab");
    for (let i = 0; i < 40; i++) pass(16);
    expect(hidden(text)).toBe("cd");
    for (let i = 0; i < 40; i++) pass(16);
    expect(hidden(text)).toBe("cd");
  });

  it("shows the first word at once with reduced motion", () => {
    calm = true;
    const { container } = render(<Typewriter words={["websites", "apps"]} />);
    pass(2000);
    expect(hidden(container.firstElementChild!)).toBe("websites");
  });

  it("morphs into the next text", () => {
    const { container, rerender } = render(<TextMorph>Save</TextMorph>);
    rerender(<TextMorph>Saved</TextMorph>);
    expect(container.querySelector(".sr-only")).toHaveTextContent("Saved");
  });
});

describe("BlurFade and AnimatedList", () => {
  it("brings content in once it is seen", () => {
    render(<BlurFade>Hello</BlurFade>);
    pass(50);
    expect(screen.getByText("Hello")).toHaveAttribute("data-shown");
  });

  const list = (
    <AnimatedList interval={100} aria-label="Orders">
      <span key="a">First</span>
      <span key="b">Second</span>
      <span key="c">Third</span>
    </AnimatedList>
  );
  it("adds one item at a time, the newest on top", () => {
    render(list);
    const items = () => within(screen.getByRole("list", { name: "Orders" })).getAllByRole("listitem").map((item) => item.textContent);
    expect(items()).toEqual(["First"]);
    pass(20);
    pass(110);
    expect(items()).toEqual(["Second", "First"]);
    pass(110);
    expect(items()).toEqual(["Third", "Second", "First"]);
  });

  it("shows every item at once with reduced motion", () => {
    calm = true;
    render(list);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });
});

describe("Cards and buttons", () => {
  it("leans towards the mouse, but not for touch", () => {
    const { container } = render(<TiltCard max={10}>Card</TiltCard>);
    const card = container.firstElementChild as HTMLElement;
    card.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 }) as DOMRect;
    const move = (pointerType: string) => {
      const event = new MouseEvent("pointermove", { bubbles: true, clientX: 100, clientY: 50 });
      Object.defineProperty(event, "pointerType", { value: pointerType });
      fireEvent(card, event);
    };
    move("touch");
    expect(card.style.getPropertyValue("--tilt-y")).toBe("");
    move("mouse");
    expect(card.style.getPropertyValue("--tilt-y")).toBe("10.00deg");
    fireEvent.pointerOut(card);
    expect(card.style.getPropertyValue("--tilt-y")).toBe("");
  });

  it("makes a wave for each press and takes it away", () => {
    const onClick = vi.fn();
    const { container } = render(<RippleButton onClick={onClick}>Order</RippleButton>);
    fireEvent.click(screen.getByRole("button", { name: "Order" }));
    fireEvent.click(screen.getByRole("button", { name: "Order" }));
    expect(onClick).toHaveBeenCalledTimes(2);
    const waves = container.querySelectorAll("[data-slot=ripple]");
    expect(waves).toHaveLength(2);
    // jsdom has no CSS animations, so React listens for the prefixed event there.
    fireEvent(waves[0], new Event("webkitAnimationEnd", { bubbles: true }));
    expect(container.querySelectorAll("[data-slot=ripple]")).toHaveLength(1);
  });

  it("throws confetti for a moment, and none with reduced motion", () => {
    const pen = new Proxy({}, { get: () => () => {}, set: () => true });
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(pen as never);
    const layers = () => document.querySelectorAll("[data-slot=confetti]").length;
    render(<ConfettiButton>Finish</ConfettiButton>);
    fireEvent.click(screen.getByRole("button", { name: "Finish" }));
    expect(layers()).toBe(1);
    pass(3000);
    expect(layers()).toBe(0);
    calm = true;
    fireConfetti();
    expect(layers()).toBe(0);
    getContext.mockRestore();
  });

  it("reads a quote with its stars and its person", () => {
    render(
      <TestimonialCard name="Ayu Pratama" role="Designer" rating={4}>
        It just works.
      </TestimonialCard>,
    );
    expect(screen.getByRole("img", { name: "4 of 5 stars" })).toBeInTheDocument();
    expect(screen.getByText("It just works.").tagName).toBe("BLOCKQUOTE");
    expect(screen.getByRole("figure")).toHaveTextContent("Ayu PratamaDesigner");
  });
});

describe("Pictures and backgrounds", () => {
  it("fades to a side, or not at all", () => {
    expect(fadeMask("none")).toBeUndefined();
    expect(fadeMask("bottom")).toContain("to bottom");
  });

  it("fills the squares and stays hidden from screen readers", () => {
    const { container } = render(<GridPattern size={20} squares={[[1, 2]]} />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg.querySelector(":scope > rect:last-child")).toHaveAttribute("y", "40.5");
  });

  it("puts the things on a ring at the same distance", () => {
    render(
      <OrbitingCircles>
        <OrbitRing line={false}>
          <i>a</i>
          <i>b</i>
        </OrbitRing>
      </OrbitingCircles>,
    );
    expect(screen.getAllByRole("listitem").map((item) => item.style.getPropertyValue("--orbit-from"))).toEqual(["0deg", "180deg"]);
  });

  it("draws a browser with an address, and a named globe without WebGL", () => {
    render(
      <>
        <DeviceMock device="browser" url="studiokita.example">
          Page
        </DeviceMock>
        <Globe aria-label="Offices in Jakarta" />
      </>,
    );
    expect(screen.getByText("studiokita.example")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Offices in Jakarta" })).not.toHaveAttribute("data-ready");
  });
});
