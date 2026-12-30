"use client";

import { CaretUpDownStrokeIcon } from "@liteds/icons-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { en as copy } from "@/content/en";
import { createChoice } from "@/lib/choice";
import { cn } from "@/lib/cn";
import { PLATFORM_IDS, PLATFORM_STORAGE_KEY, PLATFORMS, type PlatformId, platformOf } from "@/lib/platforms";
import { onPlatform } from "@/lib/switch-platform";
import { PlatformIcon } from "./nav-icons";

const picked = createChoice(PLATFORM_STORAGE_KEY, PLATFORM_IDS);

/** The platform of the page, or on a page without one the last platform someone looked at. */
export function usePlatform(): PlatformId {
  const own = platformOf(usePathname());
  const last = picked.useValue();
  useEffect(() => {
    if (own && own !== last) picked.set(own);
  }, [own, last]);
  return own ?? last;
}

/**
 * Figma `OS picker`: changes the platform and stays on the same page when it exists there, else on its category. On a
 * page that is the same for every platform it only changes what the sidebar lists.
 */
export function PlatformPicker({ className, large }: { className?: string; large?: boolean }) {
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const platform = usePlatform();
  const pick = (next: string) => {
    picked.set(next as PlatformId);
    const href = onPlatform(pathname, next as PlatformId);
    if (href) router.push(href);
  };
  return (
    <Select value={platform} onValueChange={pick}>
      {/* The arrows of the design stand in for the chevron of Select. */}
      <SelectTrigger size="lg" aria-label={copy.docs.platform} className={cn("text-small [&>svg:last-child]:hidden", className)}>
        <SelectValue />
        <CaretUpDownStrokeIcon aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
      </SelectTrigger>
      <SelectContent>
        {PLATFORMS.map(({ id, label }) => (
          <SelectItem key={id} value={id} className={cn("data-[state=checked]:text-link", large ? "h-11" : "h-9")}>
            <span className="flex items-center gap-3">
              <PlatformIcon platform={id} className="size-4 shrink-0" />
              {label}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
