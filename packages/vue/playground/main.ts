import { type Component, createApp, createSSRApp, h } from "vue";
import "../../../tests/parity/browser/page.css";

/** The blocks and demos of the Vue package on a page of their own, for `tests/parity/browser`. */
const files = import.meta.glob<{ default: Component }>(["../src/blocks/*.vue", "./demos/*.vue"]);
const pascal = (name: string) => name.replace(/(^|-)(.)/g, (_, dash, letter: string) => letter.toUpperCase());

async function load(item: string) {
  const [kind, name] = item.split("/");
  const path = kind === "blocks" ? `../src/blocks/${pascal(name)}.vue` : `./demos/${pascal(name)}Preview.vue`;
  return (await files[path]()).default;
}

export async function render(item: string) {
  const { renderToString } = await import("vue/server-renderer");
  const component = await load(item);
  return renderToString(createSSRApp({ render: () => h(component) }));
}

if (typeof document !== "undefined") {
  const params = new URLSearchParams(location.search);
  const component = await load(params.get("item") ?? "");
  const root = document.getElementById("root")!;
  let app = (params.has("ssr") ? createSSRApp : createApp)({ render: () => h(component) });
  app.mount(root);
  /** Starts again from the first render. */
  Object.assign(window, {
    again: () => {
      app.unmount();
      app = createApp({ render: () => h(component) });
      app.mount(root);
    },
  });
}
