import NextLink from "next/link";
import { SlidingMark } from "@/components/site/motion";
import { PlatformPicker } from "@/components/site/platform-picker";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { PLATFORMS, platformOf } from "@/lib/platforms";
import { onPlatform } from "@/lib/switch-platform";

/**
 * Figma `Platform tabs` under the title: the same page on every platform, as links (each platform has its own URL) that
 * look like a segmented control. A phone has no room for them, so it shows the picker of the sidebar there.
 */
export function PlatformTabs({ href }: { href: string }) {
  const current = platformOf(href);
  return (
    <>
      <PlatformPicker large className="md:hidden" />
      <nav aria-label={copy.docs.platforms} className="hidden overflow-x-auto md:block">
        <ul data-slide className="flex w-max gap-0.5 rounded-lg bg-muted p-1">
          {PLATFORMS.map(({ id, label }) => {
            const active = id === current;
            return (
              <li key={id}>
                <NextLink
                  href={onPlatform(href, id) ?? href}
                  prefetch={false}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative isolate flex h-9 items-center rounded-md px-3 text-small whitespace-nowrap transition-colors",
                    active ? "text-fg" : "text-fg-muted hover:text-fg",
                  )}
                >
                  {active && <SlidingMark group="platform-tabs" className="bg-bg shadow-sm" />}
                  {label}
                </NextLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
