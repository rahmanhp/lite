import { Component, signal } from "@angular/core";
import { Button } from "@/components/ui/button";
import { Queue, type QueueItem } from "@/components/ui/queue";
import { agentDemo as c } from "@/content/agent-demo";

@Component({
  selector: "app-queue-demo",
  imports: [Button, Queue],
  host: { class: "contents" },
  template: `
    <div class="flex w-full flex-col items-center gap-4 max-w-120">
      <lite-queue [(items)]="items" [onSendNow]="remove" [onEdit]="remove"></lite-queue>
      @if (items().length === 0) {
        <button liteButton size="sm" variant="secondary" (click)="items.set([...c.queue])">{{ c.reset }}</button>
      }
    </div>
  `,
})
export class QueueDemo {
  protected readonly items = signal<QueueItem[]>([...c.queue]);
  protected readonly remove = (item: QueueItem) => {
    this.items.set(this.items().filter((other) => other.id !== item.id));
  };
  protected readonly c = c;
}
