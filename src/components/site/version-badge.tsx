"use client";

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { en as copy } from "@/content/en";

/** Figma `Site / Header / Version (hover)`: the version chip; hover or focus shows the date of the latest release. */
export function VersionBadge({ version, updated }: { version: string; updated: string | null }) {
  const chip = "rounded-full bg-muted px-2 py-0.5 text-caption font-medium text-fg-muted";
  if (!updated) {
    return (
      <span className={chip}>
        <span className="sr-only">{copy.site.version} </span>v{version}
      </span>
    );
  }
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button type="button" className={`${chip} cursor-default transition-colors hover:text-fg`}>
            <span className="sr-only">{copy.site.version} </span>v{version}
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom">{copy.site.lastUpdated(updated)}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
