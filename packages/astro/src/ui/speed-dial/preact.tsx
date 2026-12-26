/** @jsxImportSource preact */
import { plusStrokeIcon } from "@liteds/icons";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import { DropdownMenu as MenuPrimitive } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";
import type { SpeedDialAction } from "./speed-dial";

const PlusStrokeIcon = createIcon(plusStrokeIcon);

export type SpeedDialProps = Omit<ComponentProps<"button">, "aria-label" | "children" | "onSelect"> & {
  /** Names the button, such as "Create". */
  "aria-label": string;
  actions: readonly SpeedDialAction[];
  /** The icon of the button; it turns by 45 degrees while the actions are open. */
  icon?: Content;
  side?: "top" | "bottom" | "left" | "right";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Called with the label of the action, after its own `onSelect`. */
  onSelect?: (label: string) => void;
};
/**
 * One round button that opens a few ways to start something. Place it in a corner with `className`
 * (`fixed right-4 bottom-4`). It is a menu, so the arrow keys and Escape work.
 */
export function SpeedDial({ actions, icon, side = "top", open, onOpenChange, onSelect, className, ...props }: SpeedDialProps) {
  const row = side === "left" || side === "right";
  return (
    <MenuPrimitive.Root modal={false} open={open} onOpenChange={onOpenChange}>
      <MenuPrimitive.Trigger asChild>
        <button
          type="button"
          data-slot="speed-dial"
          className={cn(
            "inline-flex size-14 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-fg shadow-lg transition-colors hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-6 [&_svg]:transition-transform [&_svg]:duration-(--duration-spring-snappy) [&_svg]:ease-spring-snappy data-[state=open]:[&_svg]:rotate-45",
            className,
          )}
          {...props}
        >
          {icon ?? <PlusStrokeIcon aria-hidden="true" />}
        </button>
      </MenuPrimitive.Trigger>
      <MenuPrimitive.Portal>
        <MenuPrimitive.Content
          side={side}
          align={row ? "center" : "end"}
          alignOffset={row ? 0 : 6}
          sideOffset={12}
          loop
          className={cn(
            "group z-50 flex gap-2.5 outline-none data-[state=closed]:animate-fade-out",
            row ? "items-center" : "flex-col items-end",
            // The first action is always the one next to the button.
            side === "top" && "flex-col-reverse",
            side === "left" && "flex-row-reverse",
          )}
        >
          {actions.map((action, i) => (
            <MenuPrimitive.Item
              key={action.label}
              disabled={action.disabled}
              onSelect={() => {
                action.onSelect?.();
                onSelect?.(action.label);
              }}
              style={{ animationDelay: `${i * 35}ms` }}
              className="group/action flex animate-spring-in cursor-pointer items-center gap-2.5 outline-none [animation-fill-mode:backwards] data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
            >
              <span
                className={cn(
                  "rounded-md border border-line bg-bg px-2.5 py-1 text-caption font-medium whitespace-nowrap text-fg shadow-sm",
                  row && "sr-only",
                )}
              >
                {action.label}
              </span>
              <span
                aria-hidden="true"
                className="flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-bg text-fg shadow-md outline-offset-2 transition-colors group-data-[highlighted]/action:bg-muted group-data-[highlighted]/action:outline-2 group-data-[highlighted]/action:outline-ring [&_svg]:size-5"
              >
                {action.icon}
              </span>
            </MenuPrimitive.Item>
          ))}
        </MenuPrimitive.Content>
      </MenuPrimitive.Portal>
    </MenuPrimitive.Root>
  );
}
