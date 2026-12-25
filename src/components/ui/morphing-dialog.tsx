"use client";

import { CancelStrokeIcon } from "@liteds/icons-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { createContext, use, useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { iconButtonVariants } from "./icon-button";
import { useControlled } from "./input-utils";

const Morph = createContext({ id: "", open: false });

export type MorphingDialogProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
};

/**
 * A card that grows into a dialog and shrinks back into its place. Put a MorphingDialogTrigger and a
 * MorphingDialogContent in it; the parts with the same `name` in both move from one to the other.
 */
export function MorphingDialog({ open, onOpenChange, children }: MorphingDialogProps) {
  const [shown, setShown] = useControlled(open, false, onOpenChange);
  const id = useId();
  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 380, damping: 36 }}>
      <Morph value={{ id, open: shown }}>
        <DialogPrimitive.Root open={shown} onOpenChange={setShown}>
          {children}
        </DialogPrimitive.Root>
      </Morph>
    </MotionConfig>
  );
}

const RADIUS = { borderRadius: 12 };

/** The card on the page. The whole card is a button. */
export function MorphingDialogTrigger({ className, children, ...props }: ComponentProps<typeof motion.button>) {
  const { id } = use(Morph);
  return (
    <DialogPrimitive.Trigger asChild>
      <motion.button
        type="button"
        data-slot="morphing-dialog-trigger"
        layoutId={`${id}-card`}
        style={RADIUS}
        className={cn("cursor-pointer overflow-hidden border border-line bg-bg text-left text-fg shadow-sm transition-shadow hover:shadow-md", className)}
        {...props}
      >
        {children}
      </motion.button>
    </DialogPrimitive.Trigger>
  );
}

export type MorphingDialogContentProps = ComponentProps<typeof motion.div> & {
  /** Names the × button. */
  closeLabel?: string;
};

/** The dialog the card turns into. It needs a MorphingDialogTitle. */
export function MorphingDialogContent({ closeLabel = "Close", className, children, ...props }: MorphingDialogContentProps) {
  const { id, open } = use(Morph);
  return (
    <AnimatePresence>
      {open && (
        <DialogPrimitive.Portal forceMount key="dialog">
          <DialogPrimitive.Overlay forceMount asChild>
            <motion.div
              className="fixed inset-0 z-50 bg-material-scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            />
          </DialogPrimitive.Overlay>
          <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
            <DialogPrimitive.Content forceMount asChild aria-describedby={undefined}>
              <motion.div
                data-slot="morphing-dialog-content"
                layoutId={`${id}-card`}
                style={RADIUS}
                className={cn(
                  "pointer-events-auto relative flex max-h-full w-full max-w-120 flex-col overflow-y-auto border border-line bg-bg text-fg shadow-lg outline-none",
                  className,
                )}
                {...props}
              >
                {children as ReactNode}
                <DialogPrimitive.Close
                  aria-label={closeLabel}
                  className={cn(iconButtonVariants({ variant: "secondary", size: "sm" }), "absolute top-3 right-3 rounded-full")}
                >
                  <CancelStrokeIcon aria-hidden="true" />
                </DialogPrimitive.Close>
              </motion.div>
            </DialogPrimitive.Content>
          </div>
        </DialogPrimitive.Portal>
      )}
    </AnimatePresence>
  );
}

/** A part that is in both the card and the dialog, such as the picture: give it the same `name` in both. */
export function MorphingDialogPart({ name, ...props }: ComponentProps<typeof motion.div> & { name: string }) {
  const { id } = use(Morph);
  return <motion.div layoutId={`${id}-${name}`} data-slot="morphing-dialog-part" {...props} />;
}

/** The title in the dialog. It names the dialog, and grows out of the MorphingDialogPart called "title" in the card. */
export function MorphingDialogTitle({ className, children, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  const { id } = use(Morph);
  return (
    <motion.div layoutId={`${id}-title`} className="w-fit">
      <DialogPrimitive.Title data-slot="morphing-dialog-title" className={cn("text-h4", className)} {...props}>
        {children}
      </DialogPrimitive.Title>
    </motion.div>
  );
}

/** What only the dialog has: it fades in once the dialog is open. */
export function MorphingDialogBody({ className, ...props }: ComponentProps<typeof motion.div>) {
  return (
    <motion.div
      data-slot="morphing-dialog-body"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0, transition: { delay: 0.12, duration: 0.25 } }}
      exit={{ opacity: 0, transition: { duration: 0.1 } }}
      className={cn("text-small text-fg-muted", className)}
      {...props}
    />
  );
}
