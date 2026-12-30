/** @jsxImportSource preact */
import { arrowCounterClockwiseStrokeIcon, cancelStrokeIcon, heartStrokeIcon } from "@liteds/icons";
import { type PointerEvent, useRef, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import { useId } from "@/lib/id";
import type { ComponentProps } from "@/lib/props";
import { IconButton } from "../icon-button/preact";
import { fill } from "../input-utils/input-utils";
import { FAR, LABELS, type SwipeCard, type SwipeSide } from "./swipe-deck";

const CancelStrokeIcon = createIcon(cancelStrokeIcon);
const ArrowCounterClockwiseStrokeIcon = createIcon(arrowCounterClockwiseStrokeIcon);
const HeartStrokeIcon = createIcon(heartStrokeIcon);

export type SwipeDeckProps = Omit<ComponentProps<"section">, "children"> & {
  /** What people decide about, such as "Photos to keep". */
  "aria-label": string;
  cards: SwipeCard[];
  onSwipe?: (card: SwipeCard, side: SwipeSide) => void;
  onUndo?: (card: SwipeCard) => void;
  /** Shown when all cards are gone. */
  empty?: Content;
  /** The icons of the two buttons: a cross and a heart if left out. */
  icons?: { left: Content; right: Content };
  labels?: Partial<typeof LABELS>;
};
/** One card at a time, thrown left or right to decide. The buttons and the arrow keys do the same. */
export function SwipeDeck({ cards, onSwipe, onUndo, empty, icons, labels, className, ...props }: SwipeDeckProps) {
  const l = { ...LABELS, ...labels };
  const id = useId();
  const [gone, setGone] = useState<{ id: string; side: SwipeSide }[]>([]);
  const [drag, setDrag] = useState<{ from: number; x: number } | null>(null);
  const [said, setSaid] = useState("");
  const last = useRef({ x: 0, at: 0, speed: 0 });
  const left = cards.filter((card) => !gone.some((item) => item.id === card.id));
  const top = left[0];
  const x = drag?.x ?? 0;

  const swipe = (side: SwipeSide) => {
    if (!top) return;
    setGone([...gone, { id: top.id, side }]);
    setDrag(null);
    setSaid(`${fill(l.chose, { name: top.label, choice: l[side] })}. ${left.length > 1 ? left[1].label : l.done}`);
    onSwipe?.(top, side);
  };
  const undo = () => {
    const back = cards.find((card) => card.id === gone[gone.length - 1]?.id);
    setGone(gone.slice(0, -1));
    if (!back) return;
    setSaid(back.label);
    onUndo?.(back);
  };
  const hold = {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (event.button !== 0 || (event.target as HTMLElement).closest("a, button, input")) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      last.current = { x: event.clientX, at: event.timeStamp, speed: 0 };
      setDrag({ from: event.clientX, x: 0 });
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (!drag) return;
      const time = event.timeStamp - last.current.at;
      if (time > 0) last.current = { x: event.clientX, at: event.timeStamp, speed: (event.clientX - last.current.x) / time };
      setDrag({ ...drag, x: event.clientX - drag.from });
    },
    onPointerUp: () => {
      // Far enough, or a quick flick in the same direction.
      const flick = Math.abs(last.current.speed) > 0.5 && Math.abs(x) > 24 && Math.sign(last.current.speed) === Math.sign(x);
      if (Math.abs(x) > FAR || flick) swipe(x > 0 ? "right" : "left");
      else setDrag(null);
    },
    onPointerCancel: () => setDrag(null),
  };
  const sure = Math.min(1, Math.abs(x) / FAR);
  // The last card that left stays for its way out; the next two show behind the top one.
  const leaving = gone[gone.length - 1];
  const drawn = [...cards.filter((card) => card.id === leaving?.id), ...left.slice(0, 3)];

  return (
    <section data-slot="swipe-deck" className={cn("flex w-full max-w-80 flex-col gap-4", className)} {...props}>
      <div
        role="group"
        aria-label={top ? top.label : l.done}
        aria-describedby={`${id}-left`}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key === "ArrowLeft") swipe("left");
          else if (event.key === "ArrowRight") swipe("right");
          else if (event.key === "Backspace" && gone.length > 0) undo();
          else return;
          event.preventDefault();
        }}
        className="relative aspect-[4/5] w-full rounded-xl"
      >
        {!top && <div className="absolute inset-0 flex animate-fade-in items-center justify-center rounded-xl border border-dashed border-line-strong p-6 text-center text-small text-fg-muted">{empty ?? l.done}</div>}
        {drawn.map((card) => {
          const place = left.indexOf(card);
          const out = place < 0;
          const isTop = place === 0;
          return (
            <div
              key={card.id}
              aria-hidden={!isTop}
              inert={!isTop}
              {...(isTop ? hold : {})}
              style={{
                zIndex: out ? 4 : 3 - place,
                transform: out
                  ? `translateX(${leaving.side === "right" ? 140 : -140}%) rotate(${leaving.side === "right" ? 16 : -16}deg)`
                  : isTop
                    ? `translateX(${x}px) rotate(${x / 18}deg)`
                    : `translateY(${place * 10}px) scale(${1 - place * 0.04})`,
              }}
              className={cn(
                "absolute inset-0 overflow-hidden rounded-xl border border-line bg-bg text-left shadow-md select-none [&_img]:pointer-events-none",
                out && "pointer-events-none opacity-0",
                isTop && "cursor-grab touch-pan-y active:cursor-grabbing",
                !(isTop && drag) && "transition-[transform,opacity] duration-(--duration-slower) ease-out",
              )}
            >
              {card.content}
              {isTop && x !== 0 && (
                <span
                  aria-hidden="true"
                  style={{ opacity: sure }}
                  className={cn("absolute top-4 rounded-md px-3 py-1 text-small font-semibold", x > 0 ? "left-4 bg-success-subtle text-success" : "right-4 bg-danger-subtle text-danger")}
                >
                  {x > 0 ? l.right : l.left}
                </span>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-center gap-4 pt-2">
        <IconButton variant="secondary" size="lg" aria-label={l.left} aria-disabled={!top} onClick={() => swipe("left")} className="rounded-full text-danger">
          {icons?.left ?? <CancelStrokeIcon aria-hidden="true" />}
        </IconButton>
        <IconButton variant="secondary" size="md" aria-label={l.undo} aria-disabled={gone.length === 0} onClick={() => gone.length > 0 && undo()} className="rounded-full">
          <ArrowCounterClockwiseStrokeIcon aria-hidden="true" />
        </IconButton>
        <IconButton variant="secondary" size="lg" aria-label={l.right} aria-disabled={!top} onClick={() => swipe("right")} className="rounded-full text-success">
          {icons?.right ?? <HeartStrokeIcon aria-hidden="true" />}
        </IconButton>
      </div>
      <p id={`${id}-left`} className="text-center text-caption text-fg-muted tabular-nums">
        {fill(l.remaining, { count: left.length })}
      </p>
      <span role="status" className="sr-only">
        {said}
      </span>
    </section>
  );
}
