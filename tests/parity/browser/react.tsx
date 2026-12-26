import { createElement, type ComponentType } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./page.css";

const files = import.meta.glob<Record<string, ComponentType>>(["../../../src/components/blocks/*.tsx", "../../../.port/demos/*.tsx"]);
const pascal = (name: string) => name.replace(/(^|-)(.)/g, (_, dash, letter: string) => letter.toUpperCase());

/** `blocks/cart`, or `demos/actions` for the export ActionsPreview of that file. */
async function load(item: string) {
  const [kind, name] = item.split("/");
  const path = kind === "blocks" ? `../../../src/components/blocks/${name}.tsx` : `../../../.port/demos/${name}.tsx`;
  return (await files[path]())[pascal(name) + (kind === "demos" ? "Preview" : "")];
}

export async function render(item: string) {
  const { renderToString } = await import("react-dom/server");
  return renderToString(createElement(await load(item)));
}

if (typeof document !== "undefined") {
  const params = new URLSearchParams(location.search);
  const component = await load(params.get("item") ?? "");
  const element = document.getElementById("root")!;
  let root = params.has("ssr") ? hydrateRoot(element, createElement(component)) : createRoot(element);
  if (!params.has("ssr")) root.render(createElement(component));
  /** Starts again from the first render. */
  Object.assign(window, {
    again: () => {
      root.unmount();
      root = createRoot(element);
      root.render(createElement(component));
    },
  });
}
