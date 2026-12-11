"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { en as copy } from "@/content/en";
import { relativeDays } from "@/lib/relative-date";

const noopSubscribe = () => () => {};

/**
 * Figma `Site / Header / Version (hover)`: the version chip. Hover, focus or a tap (touch screens have no hover) shows
 * the date of the latest release; "… ago" is worked out on the client only, so hydration matches the static HTML.
 */
export function VersionBadge({ version, updated, isoDate }: { version: string; updated: string | null; isoDate: string | null }) {
  const [open, setOpen] = useState(false);
  const wasOpen = useRef(false);
  const ago = useSyncExternalStore(
    noopSubscribe,
    () => (isoDate ? relativeDays(isoDate) : null),
    () => null,
  );
  const chip = "rounded-full bg-muted px-2 py-0.5 text-caption font-medium text-fg-muted";
  const label = (
    <>
      <span className="sr-only">{copy.site.version} </span>v{version}
    </>
  );
  if (!updated) return <span className={chip}>{label}</span>;

  return (
    <TooltipProvider>
      <Tooltip open={open} onOpenChange={setOpen}>
        <TooltipTrigger
          asChild
          onPointerDown={() => {
            wasOpen.current = open;
          }}
          onClick={() => setOpen(!wasOpen.current)}
        >
          <button type="button" className={`${chip} cursor-default hover:text-fg`}>
            {label}
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom">{copy.site.lastUpdated(updated, ago)}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
