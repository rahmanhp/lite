"use client";

import type { ComponentProps } from "react";
import { Group, Panel, Separator } from "react-resizable-panels";
import { cn } from "@/lib/cn";

/** Figma `Web / Resizable`: panels split by a 1px `line` handle with a small grip. */
export function ResizablePanelGroup({ className, ...props }: ComponentProps<typeof Group>) {
  return (
    <Group
      data-slot="resizable-panel-group"
      className={cn("size-full", className)}
      {...props}
    />
  );
}

export function ResizablePanel(props: ComponentProps<typeof Panel>) {
  return <Panel data-slot="resizable-panel" {...props} />;
}

export type ResizableHandleProps = ComponentProps<typeof Separator> & {
  /** Show the grip in the middle of the handle. */
  withHandle?: boolean;
};

export function ResizableHandle({ className, withHandle = true, ...props }: ResizableHandleProps) {
  return (
    <Separator
      data-slot="resizable-handle"
      className={cn(
        "relative flex items-center justify-center bg-line focus-visible:-outline-offset-1 aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full aria-[orientation=vertical]:w-px",
        className,
      )}
      {...props}
    >
      {withHandle && (
        <span
          aria-hidden="true"
          className="z-10 block h-5 w-3 shrink-0 rounded-sm border border-line bg-surface in-aria-[orientation=horizontal]:h-3 in-aria-[orientation=horizontal]:w-5"
        />
      )}
    </Separator>
  );
}
