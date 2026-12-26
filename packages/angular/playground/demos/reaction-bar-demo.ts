import { booleanAttribute, Component, computed, input } from "@angular/core";
import { ReactionBar } from "@/components/ui/reaction-bar";
import { dataDemo as c } from "@/content/data-demo";

@Component({
  selector: "app-reaction-bar-demo",
  imports: [ReactionBar],
  host: { class: "contents" },
  template: ` <div liteReactionBar [value]="value()"></div> `,
})
export class ReactionBarDemo {
  readonly empty = input(false, { transform: booleanAttribute });
  protected readonly value = computed(() =>
    this.empty() ? [] : c.reactions.map((item) => ({ ...item, mine: "mine" in item, people: [...item.people] })),
  );
}
