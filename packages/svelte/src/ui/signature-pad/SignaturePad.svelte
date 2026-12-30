<script lang="ts">
  import { ArrowCounterClockwiseStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { Button } from "../button";
  import { ToggleGroup, ToggleGroupItem } from "../toggle-group";
  import { HEIGHT, LABELS, LETTERS, type Point, safe, type SignaturePadProps, sizeOf, svg, toPath, WIDTH } from "./signature-pad";

  /**
   * A place to sign with a finger, a pen or a mouse. People who can't draw switch to Type and write their name. The
   * result is an SVG, sharp at any size.
   */
  let {
    ref = $bindable(null),
    onValueChange,
    disabled = false,
    labels,
    class: className,
    ...rest
  }: WithRef<SignaturePadProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const id = $props.id();
  let mode = $state<"draw" | "type">("draw");
  let strokes = $state.raw<Point[][]>([]);
  let name = $state("");
  let drawing = false;
  // Points arrive faster than the pad draws, so the handlers read and write the lines here.
  let lines: Point[][] = [];
  const empty = $derived(mode === "draw" ? strokes.length === 0 : name.trim() === "");
  const sendDrawing = (next: Point[][]) => {
    const paths = next.map((points) => `<path d="${toPath(points)}"/>`).join("");
    onValueChange?.(
      next.length === 0
        ? null
        : svg(`<g fill="none" stroke="#000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${paths}</g>`),
    );
  };
  const sendName = (text: string) =>
    onValueChange?.(
      text.trim() === ""
        ? null
        : svg(
            `<text x="300" y="115" text-anchor="middle" dominant-baseline="middle" font-size="${sizeOf(text)}" font-family="${LETTERS}">${safe(text.trim())}</text>`,
          ),
    );
  const pointOf = (event: PointerEvent & { currentTarget: SVGSVGElement }): Point => {
    const box = event.currentTarget.getBoundingClientRect();
    const scale = box.width ? WIDTH / box.width : 1;
    return [Math.round((event.clientX - box.left) * scale * 10) / 10, Math.round((event.clientY - box.top) * scale * 10) / 10];
  };
  const show = (next: Point[][]) => {
    lines = next;
    strokes = next;
  };
  const replace = (next: Point[][]) => {
    show(next);
    sendDrawing(next);
  };
  const end = () => {
    if (!drawing) return;
    drawing = false;
    sendDrawing(lines);
  };
</script>

<div
  bind:this={ref}
  data-slot="signature-pad"
  class={cn("flex w-full flex-col gap-2", disabled && "pointer-events-none opacity-50", className)}
  inert={disabled}
  {...rest}
>
  <div class="flex h-8 items-center gap-1">
    <ToggleGroup
      type="single"
      size="sm"
      aria-label={l.mode}
      value={mode}
      onValueChange={(next) => {
        if (!next) return;
        mode = next as typeof mode;
        if (next === "draw") sendDrawing(strokes);
        else sendName(name);
      }}
      class="mr-auto"
    >
      <ToggleGroupItem value="draw">
        {l.draw}
      </ToggleGroupItem>
      <ToggleGroupItem value="type">
        {l.type}
      </ToggleGroupItem>
    </ToggleGroup>
    {#if mode === "draw"}
      <Button size="sm" variant="ghost" disabled={empty} onclick={() => replace(strokes.slice(0, -1))}>
        <ArrowCounterClockwiseStrokeIcon aria-hidden="true" />
        {l.undo}
      </Button>
    {/if}
    <Button
      size="sm"
      variant="ghost"
      disabled={empty}
      onclick={() => {
        if (mode === "draw") replace([]);
        else {
          name = "";
          sendName("");
        }
      }}
    >
      {l.clear}
    </Button>
  </div>
  <div
    class="@container relative aspect-3/1 overflow-hidden rounded-lg border border-line bg-bg transition-colors select-none hover:border-line-strong has-[input:focus-visible]:border-link has-[input:focus-visible]:ring-1 has-[input:focus-visible]:ring-link"
  >
    <span aria-hidden="true" class="absolute inset-x-6 bottom-[22%] h-px bg-line-strong"></span>{#if mode === "draw"}
      {#if empty}
        <span aria-hidden="true" class="pointer-events-none absolute inset-x-6 bottom-[calc(22%+0.5rem)] text-small text-fg-muted">
          {l.hint}
        </span>
      {/if}
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={empty ? l.pad : l.signed}
        onpointerdown={(event) => {
          if (event.button !== 0) return;
          event.currentTarget.setPointerCapture?.(event.pointerId);
          drawing = true;
          show([...lines, [pointOf(event)]]);
        }}
        onpointermove={(event) => {
          if (!drawing) return;
          const point = pointOf(event);
          const line = lines[lines.length - 1];
          const [x, y] = line[line.length - 1];
          // Points closer than this only make the line shake.
          if (Math.hypot(point[0] - x, point[1] - y) < 3) return;
          show([...lines.slice(0, -1), [...line, point]]);
        }}
        onpointerup={end}
        onpointercancel={end}
        class="absolute inset-0 size-full cursor-crosshair touch-none"
      >
        <g fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="stroke-fg">
          {#each strokes as points, i}
            <path d={toPath(points)}></path>
          {/each}
        </g>
      </svg>
    {:else}
      <!-- The size follows the length of the name, in the units of the pad, so a long one still fits. -->
      <input
        id={`${id}-name`}
        aria-label={l.name}
        placeholder={l.name}
        autocomplete="name"
        maxlength={60}
        value={name}
        oninput={(event) => {
          name = event.currentTarget.value;
          sendName(event.currentTarget.value);
        }}
        style:font-family={name ? LETTERS : undefined}
        style:font-size={name ? `min(2.5rem, ${sizeOf(name) / 6}cqw)` : undefined}
        class="absolute inset-x-6 bottom-[22%] h-3/5 w-[calc(100%-3rem)] bg-transparent text-center text-body text-fg outline-none placeholder:text-fg-subtle"
      />
    {/if}
  </div>
</div>
