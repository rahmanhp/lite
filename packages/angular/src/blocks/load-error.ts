import { afterRenderEffect, Component, computed, signal } from "@angular/core";
import { cloudWarningStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/code-block";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Spinner } from "@/components/ui/spinner";
import { Icon } from "@/lib/icon";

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
@Component({
  selector: "app-load-error",
  imports: [Button, Card, Collapsible, CollapsibleContent, CollapsibleTrigger, CopyButton, Icon, Spinner],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-120 items-center gap-4 p-8 text-center">
      <span class="flex size-12 items-center justify-center rounded-lg bg-danger-subtle text-danger">
        <svg [liteIcon]="cloudWarningStrokeIcon" class="size-6"></svg>
      </span>
      <div class="flex flex-col gap-1">
        <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.text }}</p>
      </div>
      <button liteButton [aria-disabled]="retrying() || undefined" (click)="status.set('retrying')">
        @if (retrying()) {
          <svg liteSpinner [size]="16" aria-hidden="true" class="text-current"></svg>
        }
        {{ retrying() ? content.retrying : content.retry }}
      </button>
      <p role="status" class="text-caption text-fg-muted empty:hidden">{{ status() === "failed" ? content.failed : null }}</p>
      <div liteCollapsible class="w-full items-center border-t border-line pt-4">
        <button liteCollapsibleTrigger class="font-medium text-fg-muted">{{ content.details }}</button>
        <div liteCollapsibleContent class="w-full">
          <div class="flex items-center gap-2 rounded-md bg-surface py-1 pr-1 pl-3">
            <code class="min-w-0 flex-1 text-left text-code wrap-anywhere text-fg-muted">{{ content.code }}</code>
            <lite-copy-button [text]="content.code" [label]="content.copy" [copiedLabel]="content.copied"></lite-copy-button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class LoadError {
  protected readonly status = signal<"error" | "retrying" | "failed">("error");
  protected readonly retrying = computed(() => this.status() === "retrying");
  protected readonly cloudWarningStrokeIcon = cloudWarningStrokeIcon;
  protected readonly content = content;
  constructor() {
    // The example waits, then fails again. Load your data here instead.
    afterRenderEffect((onCleanup) => {
      if (!this.retrying()) return;
      const timer = setTimeout(() => this.status.set("failed"), 1500);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
