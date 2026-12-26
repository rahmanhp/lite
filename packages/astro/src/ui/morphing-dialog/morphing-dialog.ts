import type { Content } from "@/lib/content";

export type MorphingDialogProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: Content;
};
export const RADIUS = { borderRadius: 12 };
