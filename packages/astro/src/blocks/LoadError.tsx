/** @jsxImportSource preact */
import { cloudWarningStrokeIcon } from "@liteds/icons";
import { useEffect, useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { CopyButton } from "@/components/ui/code-block/preact";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible/preact";
import { Spinner } from "@/components/ui/spinner/preact";
import { createIcon } from "@/lib/icon";

const CloudWarningStrokeIcon = createIcon(cloudWarningStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  title: "We could not load your projects",
  text: "The server took too long to answer. Your work is safe.",
  retry: "Try again",
  retrying: "Trying again…",
  failed: "Still no answer. Wait a minute, then try again.",
  details: "Details for support",
  code: "Request 8f2a-41c7, timed out after 30s, 25 Dec 2026 09:41",
  copy: "Copy details",
  copied: "Copied",
} as const;
/** When a section fails to load: what happened in plain words, a retry that shows it is working, and details to share. */
export function LoadError() {
  const [status, setStatus] = useState<"error" | "retrying" | "failed">("error");
  const retrying = status === "retrying";
  // The example waits, then fails again. Load your data here instead.
  useEffect(() => {
    if (!retrying) return;
    const timer = setTimeout(() => setStatus("failed"), 1500);
    return () => clearTimeout(timer);
  }, [retrying]);
  return (
    <Card className="w-full max-w-120 items-center gap-4 p-8 text-center">
      <span className="flex size-12 items-center justify-center rounded-lg bg-danger-subtle text-danger">
        <CloudWarningStrokeIcon aria-hidden="true" className="size-6" />
      </span>
      <div className="flex flex-col gap-1">
        <h2 className="text-h5 font-semibold">{content.title}</h2>
        <p className="text-small text-fg-muted">{content.text}</p>
      </div>
      <Button aria-disabled={retrying || undefined} onClick={() => setStatus("retrying")}>
        {retrying && <Spinner size={16} aria-hidden="true" className="text-current" />}
        {retrying ? content.retrying : content.retry}
      </Button>
      <p role="status" className="text-caption text-fg-muted empty:hidden">
        {status === "failed" ? content.failed : null}
      </p>
      <Collapsible className="w-full items-center border-t border-line pt-4">
        <CollapsibleTrigger className="font-medium text-fg-muted">{content.details}</CollapsibleTrigger>
        <CollapsibleContent className="w-full">
          <div className="flex items-center gap-2 rounded-md bg-surface py-1 pr-1 pl-3">
            <code className="min-w-0 flex-1 text-left text-code wrap-anywhere text-fg-muted">{content.code}</code>
            <CopyButton text={content.code} label={content.copy} copiedLabel={content.copied} />
          </div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
