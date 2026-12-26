import { Component, computed, signal } from "@angular/core";
import { fill } from "@/components/ui/input-utils";
import { type Version, VersionHistory } from "@/components/ui/version-history";
import { dataDemo as c } from "@/content/data-demo";

const versions = c.versions.list.map((item) => ({ ...item, authors: [...item.authors] }));

const nameOf = (item: (typeof versions)[number]) => ("name" in item ? item.name : `${item.day}, ${item.time}`);

@Component({
  selector: "app-version-history-demo",
  imports: [VersionHistory],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-88 flex-col gap-3">
      <section
        liteVersionHistory
        [versions]="versions"
        [checked]="value()"
        (checkedChange)="onVersionHistoryUpdateModelValue($event)"
        [onRestore]="onVersionHistoryRestore"
      ></section>
      <p role="status" class="text-small text-fg-muted">
        {{
          restored()
            ? fill(c.versions.restored, { name: restored() })
            : chosen() && fill(c.versions.preview, { name: nameOf($any(chosen())) })
        }}
      </p>
    </div>
  `,
})
export class VersionHistoryDemo {
  protected readonly value = signal<string>(c.versions.list[0].id);
  protected readonly restored = signal("");
  protected readonly chosen = computed(() => versions.find((item) => item.id === this.value()));
  protected onVersionHistoryUpdateModelValue(id: string) {
    this.value.set(id);
    this.restored.set("");
  }
  protected readonly onVersionHistoryRestore = (version: Version) => {
    const item = versions.find((other) => other.id === version.id);
    if (item) this.restored.set(nameOf(item));
  };
  protected readonly versions = versions;
  protected readonly fill = fill;
  protected readonly c = c;
  protected readonly nameOf = nameOf;
}
