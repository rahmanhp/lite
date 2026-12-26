import { type ComponentType, h, hydrate, render } from "preact";
import { control, type Control } from "@/lib/browser/behavior";
import { IdPrefix } from "@/lib/id";
import { revive, unpack } from "./values";

declare module "@/lib/browser/behavior" {
  interface Control {
    /** Gives a component new props, such as rows that came from a server. Functions and Preact elements work here too. */
    update?: (props: Record<string, unknown>) => void;
  }
}

/** The event of a callback. A listener that has to finish first, such as a request, passes its promise to `waitUntil`. */
export class LitedsEvent extends CustomEvent<unknown> {
  waits: unknown[] = [];
  waitUntil(promise: Promise<unknown>) {
    this.waits.push(promise);
  }
}
const kebab = (name: string) => name.replace(/^on/, "").replace(/[A-Z]/g, (letter, at: number) => (at ? "-" : "") + letter.toLowerCase());

/** Makes the element of a component work: `<liteds-calendar>` becomes the calendar the server drew in it. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function define(name: string, view: (props: any) => unknown) {
  if (customElements.get(name)) return;
  customElements.define(
    name,
    class extends HTMLElement {
      #props: Record<string, unknown> | undefined;
      #live = false;

      connectedCallback() {
        if (this.#live) return;
        this.#live = true;
        const first = !this.#props;
        if (first) {
          const drawn = unpack(JSON.parse(this.dataset.litedsProps ?? "{}")) as Record<string, unknown>;
          this.#props = { ...(revive(drawn) as object), ...this.#callbacks() };
          // Only what the server drew may be left; the scripts have already started.
          for (const node of [...this.childNodes]) if (node.nodeName === "SCRIPT" || (node.nodeType === 3 && !node.nodeValue!.trim())) node.remove();
        }
        this.#draw(first && this.hasChildNodes());
      }

      disconnectedCallback() {
        // An element that only moves to another place stays as it is.
        queueMicrotask(() => {
          if (this.isConnected || !this.#live) return;
          this.#live = false;
          render(null, this);
        });
      }

      #draw(drawn = false) {
        const element = h(IdPrefix.Provider, { value: this.dataset.litedsIsland ?? "liteds" }, h(view as unknown as ComponentType, this.#props!));
        if (drawn) hydrate(element, this);
        else render(element, this);
        // `document.querySelector("#mine").liteds.update()`: the id sits on the element inside.
        for (const element of [this, this.firstElementChild]) {
          const own = element instanceof HTMLElement ? element : undefined;
          if (own && !own.liteds?.update) control(own, { update: { value: (props: Record<string, unknown>) => this.#update(props) } });
        }
      }

      #update(props: Record<string, unknown>) {
        const { class: className, ...rest } = props;
        this.#props = { ...this.#props, ...(revive(rest) as object), ...(className === undefined ? {} : { className }) };
        if (this.#live) this.#draw();
      }

      /** Callbacks become events. A change is also kept, so the component shows it, unless a listener prevents that. */
      #callbacks() {
        const list = this.dataset.litedsOn?.split(" ") ?? [];
        return Object.fromEntries(
          list.map((entry) => {
            const [callback, prop] = entry.split(":");
            return [
              callback,
              (...details: unknown[]) => {
                const event = new LitedsEvent(`liteds:${kebab(callback)}`, { detail: details.length > 1 ? details : details[0], bubbles: true, cancelable: true });
                const said = (this.firstElementChild ?? this).dispatchEvent(event);
                if (said && prop) this.#update({ [prop]: details[0] });
                if (event.waits.length) return Promise.all(event.waits);
              },
            ];
          }),
        );
      }
    },
  );
}
export type { Control };
