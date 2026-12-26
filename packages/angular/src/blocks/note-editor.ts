import { afterRenderEffect, Component, computed, signal } from "@angular/core";
import { plusStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { InlineEdit } from "@/components/ui/inline-edit";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { TreeView, type TreeViewItem } from "@/components/ui/tree-view";
import { Icon } from "@/lib/icon";

type Note = { id: string; folder: string; title: string; html: string };

/** Example content: replace it with your own. */
const content = {
  notes: "Notes",
  add: "New note",
  untitled: "Untitled",
  name: "Title",
  text: "Text of the note",
  placeholder: "Write something",
  saving: "Saving",
  saved: "Saved",
  folders: [
    { id: "team", label: "Team" },
    { id: "own", label: "Only you" },
  ],
  start: [
    {
      id: "kickoff",
      folder: "team",
      title: "Kickoff, spring campaign",
      html: "<p>Goal: <strong>500 new sign-ups</strong> before the end of March.</p><ul><li><p>Dina writes the page</p></li><li><p>Bima plans the letters</p></li><li><p>Nadia sets up the numbers</p></li></ul><p>We meet again on Thursday.</p>",
    },
    { id: "retro", folder: "team", title: "What went well", html: "<p>The checklist saved us a day.</p>" },
    { id: "ideas", folder: "own", title: "Ideas for later", html: "<p>A page that shows every change of the year.</p>" },
  ] as Note[],
};

/** Notes in folders beside the open one. The title is edited in place, and saving happens by itself. */
@Component({
  selector: "app-note-editor",
  imports: [Button, Icon, InlineEdit, RichTextEditor, StatusIndicator, TreeView],
  host: { class: "contents" },
  template: `
    <div class="w-full @container">
      <div class="grid overflow-hidden rounded-lg border border-line bg-bg @min-[34rem]:grid-cols-[13rem_1fr]">
        <div class="flex flex-col gap-2 border-b border-line bg-surface p-3 @min-[34rem]:border-r @min-[34rem]:border-b-0">
          <h2 class="px-2 text-small font-semibold">{{ content.notes }}</h2>
          <ul
            liteTreeView
            [aria-label]="content.notes"
            [items]="tree()"
            [value]="open()"
            [expanded]="content.folders.map((folder) => folder.id)"
            (valueChange)="notes().some((one) => one.id === $event) ? open.set($event) : null"
          ></ul>
          <button liteButton size="sm" variant="ghost" class="self-start" (click)="onButtonClick()">
            <svg [liteIcon]="plusStrokeIcon"></svg>{{ content.add }}
          </button>
        </div>
        <div class="flex min-w-0 flex-col gap-3 p-4">
          <div class="flex items-start justify-between gap-3">
            <h3 class="min-w-0 flex-1 text-h5 font-semibold">
              @for (key of [note().id]; track "" + key) {
                <div
                  liteInlineEdit
                  [label]="content.name"
                  [value]="note().title"
                  [placeholder]="content.untitled"
                  [onSave]="(title) => change({ title })"
                ></div>
              }
            </h3>
            <span
              liteStatusIndicator
              role="status"
              size="sm"
              [tone]="saving() ? 'info' : 'success'"
              [pulse]="saving()"
              class="mt-2 shrink-0 text-fg-muted"
              >{{ saving() ? content.saving : content.saved }}</span
            >
          </div>
          @for (key2 of [note().id]; track "" + key2) {
            <div
              liteRichTextEditor
              [aria-label]="content.text"
              [placeholder]="content.placeholder"
              [value]="note().html"
              (valueChange)="change({ html: $event })"
            ></div>
          }
        </div>
      </div>
    </div>
  `,
})
export class NoteEditor {
  protected readonly notes = signal(content.start);
  protected readonly open = signal(content.start[0].id);
  protected readonly saving = signal(false);
  protected readonly note = computed(() => this.notes().find((one) => one.id === this.open()) ?? this.notes()[0]);
  protected change(part: Partial<Note>) {
    this.notes.set(this.notes().map((one) => (one.id === this.note().id ? { ...one, ...part } : one)));
    this.saving.set(true);
  }
  protected readonly tree = computed<TreeViewItem[]>(() =>
    content.folders.map((folder) => ({
      ...folder,
      children: this.notes()
        .filter((one) => one.folder === folder.id)
        .map((one) => ({ id: one.id, label: one.title || content.untitled })),
    })),
  );
  protected onButtonClick() {
    const id = `note-${this.notes().length}`;
    this.notes.set([...this.notes(), { id, folder: "own", title: "", html: "" }]);
    this.open.set(id);
  }
  protected readonly content = content;
  protected readonly plusStrokeIcon = plusStrokeIcon;
  constructor() {
    // The example only waits. Send the note to your server here, a moment after people stop typing.
    afterRenderEffect((onCleanup) => {
      this.notes();
      if (!this.saving()) return;
      const timer = setTimeout(() => this.saving.set(false), 900);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
