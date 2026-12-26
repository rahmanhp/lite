/** @jsxImportSource preact */
import { arrowClockwiseStrokeIcon, arrowLeftStrokeIcon, arrowRightStrokeIcon, arrowsSquareOutStrokeIcon, desktopStrokeIcon, deviceMobileStrokeIcon, deviceTabletStrokeIcon, lockStrokeIcon } from "@liteds/icons";
import { useState, useSyncExternalStore } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import type { ComponentProps } from "@/lib/props";
import { IconButton } from "../icon-button/preact";
import { StatusMark } from "../status-mark/preact";
import { LABELS, subscribe, type WebPreviewDevice, WIDTH } from "./web-preview";

const DesktopStrokeIcon = createIcon(desktopStrokeIcon);
const DeviceTabletStrokeIcon = createIcon(deviceTabletStrokeIcon);
const DeviceMobileStrokeIcon = createIcon(deviceMobileStrokeIcon);
const ArrowLeftStrokeIcon = createIcon(arrowLeftStrokeIcon);
const ArrowRightStrokeIcon = createIcon(arrowRightStrokeIcon);
const ArrowClockwiseStrokeIcon = createIcon(arrowClockwiseStrokeIcon);
const LockStrokeIcon = createIcon(lockStrokeIcon);
const ArrowsSquareOutStrokeIcon = createIcon(arrowsSquareOutStrokeIcon);

export type WebPreviewProps = Omit<ComponentProps<"section">, "children" | "title"> & {
  /** The page to show. */
  src?: string;
  /** Its HTML, instead of `src`. */
  html?: string;
  /** What the page is, for screen readers. */
  title: string;
  /** The text of the address bar. `src` when left out. */
  address?: string;
  /** Lets people type another address. Called on Enter. */
  onAddressChange?: (address: string) => void;
  /** Back and Forward show up when one of them is set; one that is not set is off. */
  onBack?: () => void;
  onForward?: () => void;
  status?: "ready" | "loading" | "error";
  device?: WebPreviewDevice;
  onDeviceChange?: (device: WebPreviewDevice) => void;
  /** Shows Open in a new tab. */
  openHref?: string;
  /** What the page may do. Without `allow-same-origin` it cannot reach your site. */
  sandbox?: string;
  labels?: Partial<typeof LABELS>;
};
const DEVICES = [
  ["desktop", DesktopStrokeIcon],
  ["tablet", DeviceTabletStrokeIcon],
  ["mobile", DeviceMobileStrokeIcon],
] as const;
/**
 * A page the assistant built, running in a small browser: an address, reload, and a switch between the widths of a
 * desktop, a tablet and a phone. The page runs in a sandbox. It fills the height of its parent.
 */
export function WebPreview({
  src,
  html,
  title,
  address,
  onAddressChange,
  onBack,
  onForward,
  status = "ready",
  device = "desktop",
  onDeviceChange,
  openHref,
  sandbox = "allow-scripts allow-forms",
  labels,
  className,
  ...props
}: WebPreviewProps) {
  const l = { ...LABELS, ...labels };
  const [reloads, setReloads] = useState(0);
  const page = `${reloads}|${src ?? ""}|${html ?? ""}`;
  const [loaded, setLoaded] = useState<string>();
  const shownAddress = address ?? src ?? "";
  const [draft, setDraft] = useState(shownAddress);
  const [lastAddress, setLastAddress] = useState(shownAddress);
  if (lastAddress !== shownAddress) {
    setLastAddress(shownAddress);
    setDraft(shownAddress);
  }
  // Only in the browser: a page sent with the HTML could finish loading before React listens.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const loading = status === "loading" || (status === "ready" && loaded !== page);
  const step = (label: string, run: (() => void) | undefined, Icon: typeof ArrowLeftStrokeIcon) => (
    <IconButton size="sm" aria-label={label} disabled={!run} onClick={run}>
      <Icon />
    </IconButton>
  );

  return (
    <section
      data-slot="web-preview"
      data-device={device}
      aria-label={l.preview}
      aria-busy={loading || undefined}
      className={cn("flex h-full min-h-0 w-full flex-col overflow-hidden rounded-xl border border-line bg-bg text-left", className)}
      {...props}
    >
      <header className="flex items-center gap-1 border-b border-line p-1.5">
        {(onBack || onForward) && (
          <>
            {step(l.back, onBack, ArrowLeftStrokeIcon)}
            {step(l.forward, onForward, ArrowRightStrokeIcon)}
          </>
        )}
        <IconButton size="sm" aria-label={l.reload} onClick={() => setReloads(reloads + 1)}>
          <ArrowClockwiseStrokeIcon className={cn(loading && "animate-spin")} />
        </IconButton>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onAddressChange?.(draft.trim());
          }}
          className="mx-1 flex h-8 min-w-0 flex-1 items-center gap-1.5 rounded-full bg-muted px-3 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-ring"
        >
          <LockStrokeIcon aria-hidden="true" className="size-3.5 shrink-0 text-fg-muted" />
          <input
            type="text"
            inputMode="url"
            autoCapitalize="none"
            spellcheck={false}
            aria-label={l.address}
            value={draft}
            readOnly={!onAddressChange}
            onChange={(event) => setDraft(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setDraft(shownAddress);
            }}
            className="w-full min-w-0 truncate bg-transparent text-caption text-fg outline-none"
          />
        </form>
        {onDeviceChange && (
          <span role="group" aria-label={l.size} className="hidden items-center sm:flex">
            {DEVICES.map(([name, Icon]) => (
              <IconButton
                key={name}
                size="sm"
                aria-label={l[name]}
                aria-pressed={device === name}
                onClick={() => onDeviceChange(name)}
                className="text-fg-muted aria-pressed:bg-muted aria-pressed:text-fg"
              >
                <Icon />
              </IconButton>
            ))}
          </span>
        )}
        {openHref && (
          <IconButton size="sm" asChild aria-label={l.open}>
            <a href={openHref} target="_blank" rel="noopener">
              <ArrowsSquareOutStrokeIcon />
            </a>
          </IconButton>
        )}
      </header>
      <div className="relative flex min-h-0 flex-1 justify-center overflow-hidden bg-surface">
        <span aria-hidden="true" className={cn("absolute inset-x-0 top-0 z-10 h-0.5 overflow-hidden", !loading && "hidden")}>
          <span className="block h-full w-2/5 animate-loading-bar bg-primary" />
        </span>
        {status === "error" ? (
          <div role="alert" className="m-auto flex max-w-70 flex-col items-center gap-1 p-6 text-center">
            <StatusMark status="error" className="mb-2 size-8 [&_svg]:size-4" />
            <p className="text-small font-medium text-fg">{l.errorTitle}</p>
            <p className="text-small text-fg-muted">{l.errorText}</p>
          </div>
        ) : (
          status === "ready" &&
          mounted && (
            <iframe
              key={reloads}
              title={title}
              src={html === undefined ? src : undefined}
              srcDoc={html}
              sandbox={sandbox}
              onLoad={() => setLoaded(page)}
              style={{ maxWidth: WIDTH[device] }}
              className={cn(
                "h-full w-full bg-(--liteds-white) transition-[max-width,opacity] duration-(--duration-spring-gentle) ease-spring-gentle",
                device !== "desktop" && "border-x border-line",
                loaded !== page && "opacity-0",
              )}
            />
          )
        )}
      </div>
      <span role="status" className="sr-only">
        {loading ? l.loading : ""}
      </span>
    </section>
  );
}
