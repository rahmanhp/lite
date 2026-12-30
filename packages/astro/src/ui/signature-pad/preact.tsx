/** @jsxImportSource preact */
import { arrowCounterClockwiseStrokeIcon } from "@liteds/icons";
import { type PointerEvent, useRef, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import { useId } from "@/lib/id";
import type { ComponentProps } from "@/lib/props";
import { Button } from "../button/preact";
import { ToggleGroup, ToggleGroupItem } from "../toggle-group/preact";
import { HEIGHT, LABELS, LETTERS, type Point, safe, sizeOf, svg, toPath, WIDTH } from "./signature-pad";

const ArrowCounterClockwiseStrokeIcon = createIcon(arrowCounterClockwiseStrokeIcon);

export type SignaturePadProps = Omit<ComponentProps<"div">, "onChange" | "children" | "defaultValue"> & {
  /** Called with the signature as an SVG, or `null` once it is empty. */
  onValueChange?: (svg: string | null) => void;
  disabled?: boolean;
  labels?: Partial<typeof LABELS>;
};
/**
 * A place to sign with a finger, a pen or a mouse. People who can't draw switch to Type and write their name. The
 * result is an SVG, sharp at any size.
 */
export function SignaturePad({ onValueChange, disabled = false, labels, className, ...props }: SignaturePadProps) {
  const l = { ...LABELS, ...labels };
  const id = useId();
  const [mode, setMode] = useState<"draw" | "type">("draw");
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const [name, setName] = useState("");
  const drawing = useRef(false);
  // Points arrive faster than the pad draws, so the handlers read and write the lines here.
  const lines = useRef<Point[][]>([]);
  const empty = mode === "draw" ? strokes.length === 0 : name.trim() === "";

  const sendDrawing = (next: Point[][]) => {
    const paths = next.map((points) => `<path d="${toPath(points)}"/>`).join("");
    onValueChange?.(next.length === 0 ? null : svg(`<g fill="none" stroke="#000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${paths}</g>`));
  };
  const sendName = (text: string) =>
    onValueChange?.(
      text.trim() === ""
        ? null
        : svg(`<text x="300" y="115" text-anchor="middle" dominant-baseline="middle" font-size="${sizeOf(text)}" font-family="${LETTERS}">${safe(text.trim())}</text>`),
    );
  const pointOf = (event: PointerEvent<SVGSVGElement>): Point => {
    const box = event.currentTarget.getBoundingClientRect();
    const scale = box.width ? WIDTH / box.width : 1;
    return [Math.round((event.clientX - box.left) * scale * 10) / 10, Math.round((event.clientY - box.top) * scale * 10) / 10];
  };
  const show = (next: Point[][]) => {
    lines.current = next;
    setStrokes(next);
  };
  const replace = (next: Point[][]) => {
    show(next);
    sendDrawing(next);
  };
  const end = () => {
    if (!drawing.current) return;
    drawing.current = false;
    sendDrawing(lines.current);
  };

  return (
    <div data-slot="signature-pad" className={cn("flex w-full flex-col gap-2", disabled && "pointer-events-none opacity-50", className)} inert={disabled} {...props}>
      <div className="flex h-8 items-center gap-1">
        <ToggleGroup
          type="single"
          size="sm"
          aria-label={l.mode}
          value={mode}
          onValueChange={(next) => {
            if (!next) return;
            setMode(next as typeof mode);
            if (next === "draw") sendDrawing(strokes);
            else sendName(name);
          }}
          className="mr-auto"
        >
          <ToggleGroupItem value="draw">{l.draw}</ToggleGroupItem>
          <ToggleGroupItem value="type">{l.type}</ToggleGroupItem>
        </ToggleGroup>
        {mode === "draw" && (
          <Button size="sm" variant="ghost" disabled={empty} onClick={() => replace(strokes.slice(0, -1))}>
            <ArrowCounterClockwiseStrokeIcon aria-hidden="true" />
            {l.undo}
          </Button>
        )}
        <Button
          size="sm"
          variant="ghost"
          disabled={empty}
          onClick={() => {
            if (mode === "draw") replace([]);
            else {
              setName("");
              sendName("");
            }
          }}
        >
          {l.clear}
        </Button>
      </div>
      <div className="@container relative aspect-3/1 overflow-hidden rounded-lg border border-line bg-bg transition-colors select-none hover:border-line-strong has-[input:focus-visible]:border-link has-[input:focus-visible]:ring-1 has-[input:focus-visible]:ring-link">
        <span aria-hidden="true" className="absolute inset-x-6 bottom-[22%] h-px bg-line-strong" />
        {mode === "draw" ? (
          <>
            {empty && (
              <span aria-hidden="true" className="pointer-events-none absolute inset-x-6 bottom-[calc(22%+0.5rem)] text-small text-fg-muted">
                {l.hint}
              </span>
            )}
            <svg
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
              role="img"
              aria-label={empty ? l.pad : l.signed}
              onPointerDown={(event) => {
                if (event.button !== 0) return;
                event.currentTarget.setPointerCapture?.(event.pointerId);
                drawing.current = true;
                show([...lines.current, [pointOf(event)]]);
              }}
              onPointerMove={(event) => {
                if (!drawing.current) return;
                const point = pointOf(event);
                const line = lines.current[lines.current.length - 1];
                const [x, y] = line[line.length - 1];
                // Points closer than this only make the line shake.
                if (Math.hypot(point[0] - x, point[1] - y) < 3) return;
                show([...lines.current.slice(0, -1), [...line, point]]);
              }}
              onPointerUp={end}
              onPointerCancel={end}
              className="absolute inset-0 size-full cursor-crosshair touch-none"
            >
              <g fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="stroke-fg">
                {strokes.map((points, i) => (
                  <path key={i} d={toPath(points)} />
                ))}
              </g>
            </svg>
          </>
        ) : (
          <input
            id={`${id}-name`}
            aria-label={l.name}
            placeholder={l.name}
            autoComplete="name"
            maxLength={60}
            value={name}
            onChange={(event) => {
              setName(event.currentTarget.value);
              sendName(event.currentTarget.value);
            }}
            // The size follows the length of the name, in the units of the pad, so a long one still fits.
            style={{ fontFamily: name ? LETTERS : undefined, fontSize: name ? `min(2.5rem, ${sizeOf(name) / 6}cqw)` : undefined }}
            className="absolute inset-x-6 bottom-[22%] h-3/5 w-[calc(100%-3rem)] bg-transparent text-center text-body text-fg outline-none placeholder:text-fg-subtle"
          />
        )}
      </div>
    </div>
  );
}
