"use client";

import { AspectRatio as AspectRatioPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

/** Figma `Web / Aspect Ratio`: keeps media at a ratio such as 16 / 9, 4 / 3 or 1. */
export function AspectRatio(props: ComponentProps<typeof AspectRatioPrimitive.Root>) {
  return <AspectRatioPrimitive.Root data-slot="aspect-ratio" {...props} />;
}
