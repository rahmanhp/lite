import { Component, computed, signal } from "@angular/core";
import { archiveStrokeIcon, checkCircleStrokeIcon, trashStrokeIcon } from "@liteds/icons-angular";
import { ActionBar } from "@/components/ui/action-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  title: "Tasks",
  all: "Select all",
  select: (name: string) => `Select ${name}`,
  done: "Mark as done",
  archive: "Archive",
  remove: "Delete",
  undo: "Undo",
  empty: "Nothing left here.",
  isDone: "Done",
  told: {
    done: (count: number) => `${count} marked as done`,
    archive: (count: number) => `${count} archived`,
    remove: (count: number) => `${count} deleted`,
  },
  tasks: [
    { id: "copy", name: "Rewrite the pricing page", team: "Marketing", done: false },
    { id: "logos", name: "Collect customer logos", team: "Marketing", done: false },
    { id: "invoice", name: "Send December invoices", team: "Finance", done: false },
    { id: "backup", name: "Test the backup", team: "Engineering", done: true },
    { id: "guide", name: "Update the welcome guide", team: "Support", done: false },
  ],
};

type Action = keyof typeof content.told;

/** A list to clean up in one go: select rows, act on all of them from the bar, and undo when it was a mistake. */
@Component({
  selector: "app-bulk-edit",
  imports: [ActionBar, Badge, Button, Checkbox, Icon],
  host: { class: "contents" },
  template: `
    <div class="relative w-full max-w-180 pb-16 @container">
      <div class="flex min-h-9 flex-wrap items-center justify-between gap-3">
        <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
        <p role="status" class="flex items-center gap-2 text-small text-fg-muted">
          {{ last()?.text }}&ngsp;
          @if (last()) {
            <button liteButton size="sm" variant="ghost" (click)="onButtonClick()">{{ content.undo }}</button>
          }
        </p>
      </div>
      @if (tasks().length === 0) {
        <p class="mt-3 rounded-lg border border-line px-4 py-10 text-center text-small text-fg-muted">{{ content.empty }}</p>
      } @else {
        <div class="mt-3 rounded-lg border border-line bg-bg">
          <label class="flex cursor-pointer items-center gap-3 border-b border-line px-4 py-3 text-small text-fg-muted">
            <button
              liteCheckbox
              [checked]="all() ? true : selected().length > 0 ? 'indeterminate' : false"
              (checkedChange)="selected.set(all() ? [] : tasks().map((task) => task.id))"
            ></button
            >&ngsp;{{ content.all }}</label
          >
          <ul class="divide-y divide-line">
            @for (task of tasks(); track task.id) {
              <li>
                <label
                  class="flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors hover:bg-surface has-[[data-state=checked]]:bg-primary-subtle"
                >
                  <button
                    liteCheckbox
                    [aria-label]="content.select(task.name)"
                    [checked]="selected().includes(task.id)"
                    (checkedChange)="selected.set($event ? [...selected(), task.id] : selected().filter((id) => id !== task.id))"
                  ></button>
                  <span class="min-w-0 flex-1">
                    <span class="block truncate text-small font-medium">{{ task.name }}</span>
                    <span class="block text-caption text-fg-muted">{{ task.team }}</span>
                  </span>
                  @if (task.done) {
                    <span liteBadge variant="success">{{ content.isDone }}</span>
                  }
                </label>
              </li>
            }
          </ul>
        </div>
      }
      <div liteActionBar [count]="selected().length" (clear)="selected.set([])" position="absolute">
        <button liteButton size="sm" variant="ghost" [aria-label]="content.done" (click)="run('done')">
          <svg [liteIcon]="checkCircleStrokeIcon"></svg>
          <span class="hidden @min-[34rem]:inline">{{ content.done }}</span>
        </button>
        <button liteButton size="sm" variant="ghost" [aria-label]="content.archive" (click)="run('archive')">
          <svg [liteIcon]="archiveStrokeIcon"></svg>
          <span class="hidden @min-[34rem]:inline">{{ content.archive }}</span>
        </button>
        <button liteButton size="sm" variant="ghost" [aria-label]="content.remove" class="text-danger" (click)="run('remove')">
          <svg [liteIcon]="trashStrokeIcon"></svg>
          <span class="hidden @min-[34rem]:inline">{{ content.remove }}</span>
        </button>
      </div>
    </div>
  `,
})
export class BulkEdit {
  protected readonly tasks = signal(content.tasks);
  protected readonly selected = signal<string[]>(["copy", "logos"]);
  protected readonly last = signal<{ text: string; tasks: typeof content.tasks } | null>(null);
  protected readonly all = computed(() => this.tasks().length > 0 && this.selected().length === this.tasks().length);
  protected run(action: Action) {
    this.last.set({ text: content.told[action](this.selected().length), tasks: this.tasks() });
    this.tasks.set(
      action === "done"
        ? this.tasks().map((task) => (this.selected().includes(task.id) ? { ...task, done: true } : task))
        : this.tasks().filter((task) => !this.selected().includes(task.id)),
    );
    this.selected.set([]);
  }
  protected onButtonClick() {
    const last = this.last();
    if (last) this.tasks.set(last.tasks);
    this.last.set(null);
  }
  protected readonly content = content;
  protected readonly checkCircleStrokeIcon = checkCircleStrokeIcon;
  protected readonly archiveStrokeIcon = archiveStrokeIcon;
  protected readonly trashStrokeIcon = trashStrokeIcon;
}
