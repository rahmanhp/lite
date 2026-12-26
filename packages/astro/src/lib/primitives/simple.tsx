/** @jsxImportSource preact */
import { both, createContext, El, useContext, useEffect, useState, type Props } from "./core";

/** Parts that need little or no code: the wrappers that Radix has for them, with the same markup. */

export const AspectRatio = {
  Root: ({ ratio = 1, style, ...props }: Props<"div"> & { ratio?: number }) => (
    <div data-radix-aspect-ratio-wrapper="" style={{ position: "relative", width: "100%", paddingBottom: `${100 / ratio}%` }}>
      <El {...props} style={{ ...(style as object), position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }} />
    </div>
  ),
};

const ImageState = createContext<{ loaded: boolean; setLoaded: (loaded: boolean) => void }>(null!);
function AvatarRoot(props: Props<"span">) {
  const [loaded, setLoaded] = useState(false);
  return (
    <ImageState.Provider value={{ loaded, setLoaded }}>
      <El as="span" {...props} />
    </ImageState.Provider>
  );
}
/** Shown once it has loaded, so a broken picture never shows. */
function AvatarImage({ src, ...props }: Props<"img">) {
  const { loaded, setLoaded } = useContext(ImageState);
  useEffect(() => {
    setLoaded(false);
    if (!src) return;
    const image = new Image();
    image.onload = () => setLoaded(true);
    image.src = String(src);
    if (image.complete && image.naturalWidth) setLoaded(true);
    return () => void (image.onload = null);
  }, [src]);
  return loaded ? <El as="img" src={src} {...props} /> : null;
}
function AvatarFallback({ delayMs: _, ...props }: Props<"span"> & { delayMs?: number }) {
  return useContext(ImageState).loaded ? null : <El as="span" {...props} />;
}
export const Avatar = { Root: AvatarRoot, Image: AvatarImage, Fallback: AvatarFallback };

export const Label = {
  Root: ({ onMouseDown, ...props }: Props<"label">) => (
    <El
      as="label"
      {...props}
      onMouseDown={both(onMouseDown as never, (event: MouseEvent) => {
        // A double click on a label must not select text next to it.
        if (!(event.target as Element).closest("button, input, select, textarea") && event.detail > 1) event.preventDefault();
      })}
    />
  ),
};

const Progressed = createContext<{ value?: number | null; max: number }>({ max: 100 });
const progressState = (value: number | null | undefined, max: number) => (value == null ? "indeterminate" : value === max ? "complete" : "loading");
export const Progress = {
  Root: ({ value, max = 100, ...props }: Props<"div"> & { value?: number | null; max?: number }) => (
    <Progressed.Provider value={{ value, max }}>
      <El
        aria-valuemax={max}
        aria-valuemin={0}
        aria-valuenow={value ?? undefined}
        aria-valuetext={value == null ? undefined : `${Math.round((value / max) * 100)}%`}
        role="progressbar"
        data-state={progressState(value, max)}
        data-value={value ?? undefined}
        data-max={max}
        {...props}
      />
    </Progressed.Provider>
  ),
  Indicator: (props: Props<"div">) => {
    const { value, max } = useContext(Progressed);
    return <El data-state={progressState(value, max)} data-value={value ?? undefined} data-max={max} {...props} />;
  },
};

export const Separator = {
  Root: ({ orientation = "horizontal", decorative, ...props }: Props<"div"> & { orientation?: "horizontal" | "vertical"; decorative?: boolean }) => (
    <El
      data-orientation={orientation}
      {...(decorative ? { role: "none" } : { role: "separator", "aria-orientation": orientation === "vertical" ? "vertical" : undefined })}
      {...props}
    />
  ),
};
