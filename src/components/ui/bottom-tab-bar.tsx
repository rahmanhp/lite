"use client";

import { Slot } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BottomTabBarProps = ComponentProps<"nav"> & {
  /** Names the bar for screen readers, such as "Main". */
  "aria-label": string;
};

/**
 * The main places of an app on a phone, within reach of the thumb. It stays at the bottom while the page scrolls under
 * it, and leaves room for the home bar of the phone.
 */
export function BottomTabBar({ className, children, ...props }: BottomTabBarProps) {
  return (
    <nav
      data-slot="bottom-tab-bar"
      className={cn(
        "sticky bottom-0 z-40 w-full border-t border-line bg-material-bar pb-[env(safe-area-inset-bottom)] backdrop-blur-bar",
        className,
      )}
      {...props}
    >
      <ul className="mx-auto flex h-16 max-w-160 items-stretch justify-around px-2">{children}</ul>
    </nav>
  );
}

export type BottomTabBarItemProps = Omit<ComponentProps<"button">, "children"> & {
  label: string;
  /** The icon: use the Stroke style. */
  icon: ReactNode;
  /** The icon of the open place: the same one in the Solid style. */
  activeIcon?: ReactNode;
  active?: boolean;
  /** A count on the icon; `true` shows a dot only. */
  badge?: ReactNode;
  /** What the badge means for screen readers, such as "3 new messages". */
  badgeLabel?: string;
  /** Use the child (a link) as the tab: `<BottomTabBarItem asChild …><Link href="/" /></BottomTabBarItem>`. */
  asChild?: boolean;
  children?: ReactNode;
};

/** One place: an icon with its name under it. At most five fit. */
export function BottomTabBarItem({
  label,
  icon,
  activeIcon,
  active = false,
  badge,
  badgeLabel,
  asChild,
  className,
  children,
  ...props
}: BottomTabBarItemProps) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <li className="flex min-w-0 flex-1">
      <Comp
        data-slot="bottom-tab-bar-item"
        {...(asChild ? {} : { type: "button" as const })}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex w-full min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-md text-caption font-medium transition-colors focus-visible:-outline-offset-2",
          active ? "text-link" : "text-fg-muted hover:text-fg",
          className,
        )}
        {...props}
      >
        <span
          aria-hidden="true"
          className={cn(
            "relative flex h-7 w-14 items-center justify-center rounded-full transition-colors [&_svg]:size-5",
            active && "bg-primary-subtle",
          )}
        >
          <span key={String(active)} className={cn("flex", active && "animate-spring-in")}>
            {active && activeIcon ? activeIcon : icon}
          </span>
          {badge === true ? (
            <span className="absolute top-0.5 right-4 size-2 rounded-full bg-danger-solid ring-2 ring-bg" />
          ) : (
            badge && (
              <span className="absolute -top-0.5 left-8 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger-solid px-1 text-caption-xs font-medium text-primary-fg ring-2 ring-bg">
                {badge}
              </span>
            )
          )}
        </span>
        <span className="max-w-full truncate">{label}</span>
        {badge && badgeLabel && <span className="sr-only">, {badgeLabel}</span>}
        {asChild && <Slot.Slottable>{children}</Slot.Slottable>}
      </Comp>
    </li>
  );
}
