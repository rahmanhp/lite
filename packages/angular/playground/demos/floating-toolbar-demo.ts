import { Component, signal } from "@angular/core";
import { chatCircleStrokeIcon, linkStrokeIcon, textBoldStrokeIcon, textItalicStrokeIcon } from "@liteds/icons-angular";
import { FloatingToolbar, FloatingToolbarButton, FloatingToolbarSeparator } from "@/components/ui/floating-toolbar";
import { fill } from "@/components/ui/input-utils";
import { navigationDemo as c } from "@/content/navigation-demo";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";

const t = c.toolbar;

@Component({
  selector: "app-floating-toolbar-demo",
  imports: [FloatingToolbar, FloatingToolbarButton, FloatingToolbarSeparator, Icon],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-140 flex-col gap-4 text-left">
      <div liteFloatingToolbar (selectionChange)="text.set($event)" [toolbar]="toolbarContent">
        <ng-template #toolbarContent>
          <button liteFloatingToolbarButton [aria-label]="t.bold" [pressed]="on().includes('bold')" (click)="toggle('bold')">
            <svg [liteIcon]="textBoldStrokeIcon"></svg>
          </button>
          <button liteFloatingToolbarButton [aria-label]="t.italic" [pressed]="on().includes('italic')" (click)="toggle('italic')">
            <svg [liteIcon]="textItalicStrokeIcon"></svg>
          </button>
          <button liteFloatingToolbarButton [aria-label]="t.link">
            <svg [liteIcon]="linkStrokeIcon"></svg>
          </button>
          <div liteFloatingToolbarSeparator></div>
          <button liteFloatingToolbarButton><svg [liteIcon]="chatCircleStrokeIcon"></svg>{{ t.comment }}</button>
        </ng-template>
        <p
          role="textbox"
          [attr.aria-label]="c.progress.title"
          aria-readonly="true"
          aria-multiline="true"
          tabindex="0"
          [class]="
            cn(
              'rounded-lg border border-line bg-bg p-5 text-body text-fg',
              on().includes('bold') && 'font-medium',
              on().includes('italic') && 'italic'
            )
          "
        >
          {{ t.text }}
        </p>
      </div>
      <p class="truncate text-small text-fg-muted">{{ text() ? fill(t.selected, { text: text() }) : t.none }}</p>
    </div>
  `,
})
export class FloatingToolbarDemo {
  protected readonly text = signal("");
  protected readonly on = signal<string[]>([]);
  protected toggle(name: string) {
    this.on.set(this.on().includes(name) ? this.on().filter((one) => one !== name) : [...this.on(), name]);
  }
  protected readonly t = t;
  protected readonly textBoldStrokeIcon = textBoldStrokeIcon;
  protected readonly textItalicStrokeIcon = textItalicStrokeIcon;
  protected readonly linkStrokeIcon = linkStrokeIcon;
  protected readonly chatCircleStrokeIcon = chatCircleStrokeIcon;
  protected readonly c = c;
  protected readonly cn = cn;
  protected readonly fill = fill;
}
