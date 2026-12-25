import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type DeviceMockProps = ComponentProps<"div"> & {
  device?: "phone" | "tablet" | "laptop" | "browser";
  /** The address in the bar of the browser. */
  url?: ReactNode;
};

const BODY = "bg-(--liteds-neutral-900) shadow-lg ring-1 ring-(--liteds-neutral-700)";
const SCREEN = "relative size-full overflow-hidden bg-bg text-fg";

/** A drawn phone, tablet, laptop or browser around a picture or a small demo. It takes the width you give it. */
export function DeviceMock({ device = "phone", url, className, children, ...props }: DeviceMockProps) {
  if (device === "browser")
    return (
      <div data-slot="device-mock" data-device={device} className={cn("flex w-full max-w-160 flex-col overflow-hidden rounded-lg border border-line bg-bg shadow-lg", className)} {...props}>
        <div className="flex h-9 shrink-0 items-center gap-3 border-b border-line bg-surface px-3">
          <span aria-hidden="true" className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-2.5 rounded-full bg-line-strong" />
            ))}
          </span>
          {url && <span className="mx-auto max-w-3/5 min-w-0 truncate rounded-sm bg-muted px-3 text-caption leading-5 text-fg-muted">{url}</span>}
          {url && <span className="w-10.5" />}
        </div>
        <div className="relative aspect-[16/10] overflow-hidden">{children}</div>
      </div>
    );
  if (device === "laptop")
    return (
      <div data-slot="device-mock" data-device={device} className={cn("w-full max-w-160", className)} {...props}>
        <div className={cn("mx-[8%] aspect-[16/10] rounded-t-[3%_5%] p-[1.6%]", BODY)}>
          <div className={cn(SCREEN, "rounded-[1%]")}>{children}</div>
        </div>
        <div aria-hidden="true" className="relative aspect-[60/1.4] rounded-t-sm rounded-b-[2%_100%] bg-linear-to-b from-(--liteds-neutral-300) to-(--liteds-neutral-500) shadow-md">
          <span className="absolute inset-x-[43%] top-0 h-2/5 rounded-b-sm bg-(--liteds-neutral-500)" />
        </div>
      </div>
    );
  const phone = device === "phone";
  return (
    <div data-slot="device-mock" data-device={device} className={cn("w-full", phone ? "max-w-64" : "max-w-96", className)} {...props}>
      {/* In a box of its own, because a padding in % counts from the box around it. */}
      <div className={cn(phone ? "aspect-[9/19] rounded-[16%/7.6%] p-[3.5%]" : "aspect-[3/4] rounded-[7%/5.25%] p-[4%]", BODY)}>
        <div className={cn(SCREEN, phone ? "rounded-[13.5%/6.1%]" : "rounded-[3.6%/2.7%]")}>
          {children}
          {phone && <span aria-hidden="true" className="absolute top-[1.6%] left-1/2 aspect-[3.4/1] w-[30%] -translate-x-1/2 rounded-full bg-(--liteds-neutral-950)" />}
        </div>
      </div>
    </div>
  );
}
