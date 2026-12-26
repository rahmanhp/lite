/** @jsxImportSource preact */
import { cn } from "@/lib/cn";
import { Slider as SliderPrimitive } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";

export type SliderProps = ComponentProps<typeof SliderPrimitive.Root> & {
  /** Accessible names of the thumbs, in order (one for Single, two for Range). */
  thumbLabels: string[];
};
/** Figma `Web / Slider`: 4px `muted` track, `primary` range, 16px thumbs with a 2px `link` ring; Single or Range. */
export function Slider({ className, thumbLabels, value, defaultValue, ...props }: SliderProps) {
  const count = (value ?? defaultValue ?? [0]).length;
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      value={value}
      defaultValue={defaultValue}
      className={cn(
        "relative flex h-5 w-full touch-none items-center select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-1 grow overflow-hidden rounded-full bg-muted">
        <SliderPrimitive.Range className="absolute h-full rounded-full bg-primary" />
      </SliderPrimitive.Track>
      {Array.from({ length: count }, (_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          aria-label={thumbLabels[i]}
          className="block size-4 cursor-grab rounded-full border-2 border-link bg-bg transition-shadow focus-visible:ring-6 focus-visible:ring-ring/25 focus-visible:outline-none active:cursor-grabbing"
        />
      ))}
    </SliderPrimitive.Root>
  );
}
