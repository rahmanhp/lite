import { type Component, hydrate, mount, unmount } from "svelte";
import "../../../tests/parity/browser/page.css";

/** The blocks and demos of the Svelte package on a page of their own, for `tests/parity/browser`. */
const files = import.meta.glob<{ default: Component }>(["../src/blocks/*.svelte", "./demos/*.svelte"]);
const pascal = (name: string) => name.replace(/(^|-)(.)/g, (_, dash, letter: string) => letter.toUpperCase());

async function load(item: string) {
  const [kind, name] = item.split("/");
  const path = kind === "blocks" ? `../src/blocks/${pascal(name)}.svelte` : `./demos/${pascal(name)}Preview.svelte`;
  return (await files[path]()).default;
}

export async function render(item: string) {
  const { render } = await import("svelte/server");
  return render(await load(item)).body;
}

if (typeof document !== "undefined") {
  const params = new URLSearchParams(location.search);
  const component = await load(params.get("item") ?? "");
  const root = document.getElementById("root")!;
  let app = (params.has("ssr") ? hydrate : mount)(component, { target: root });
  /** Starts again from the first render. */
  Object.assign(window, {
    again: () => {
      void unmount(app);
      app = mount(component, { target: root });
    },
  });
}
