import "@angular/compiler";
import { type ApplicationRef, provideZonelessChangeDetection, type Type } from "@angular/core";
import { bootstrapApplication, type BootstrapContext, provideClientHydration } from "@angular/platform-browser";
import { inputsIn, tidy } from "../__tests__/tidy";
import "../../../tests/parity/browser/page.css";

/** The blocks and demos of the Angular package on a page of their own, for `tests/parity/browser`. Compiled by ngc first. */
const files = import.meta.glob<Record<string, Type<unknown>>>([
  "../.test/play/packages/angular/src/blocks/*.js",
  "../.test/play/packages/angular/playground/demos/*.js",
]);
const pascal = (name: string) => name.replace(/(^|-)(.)/g, (_, dash, letter: string) => letter.toUpperCase());
const selector = (component: Type<unknown>) => (component as unknown as { ɵcmp: { selectors: string[][] } }).ɵcmp.selectors[0][0];

async function load(item: string) {
  const [kind, name] = item.split("/");
  const place = "../.test/play/packages/angular";
  if (kind === "blocks") return (await files[`${place}/src/blocks/${name}.js`]())[pascal(name)];
  // One demo alone, to find a bug: `?item=demos/toast-demo`.
  if (name.endsWith("-demo")) return (await files[`${place}/playground/demos/${name}.js`]())[pascal(name)];
  return (await files[`${place}/playground/demos/${name}-preview.js`]())[`${pascal(name)}Preview`];
}

export async function render(item: string) {
  const { provideServerRendering, renderApplication } = await import("@angular/platform-server");
  const component = await load(item);
  const providers = [provideZonelessChangeDetection(), provideServerRendering(), provideClientHydration()];
  const html = await renderApplication((context: BootstrapContext) => bootstrapApplication(component, { providers }, context), {
    document: `<html><head></head><body><${selector(component)}></${selector(component)}></body></html>`,
    url: "/",
  });
  return html.match(/<body[^>]*>([\s\S]*)<\/body>/)![1];
}

if (typeof document !== "undefined") {
  const params = new URLSearchParams(location.search);
  const component = await load(params.get("item") ?? "");
  const root = document.getElementById("root")!;
  const inputs = inputsIn(component);
  let app: ApplicationRef;
  const start = async (hydrate: boolean) => {
    if (!hydrate) root.replaceChildren(document.createElement(selector(component)));
    const providers = [provideZonelessChangeDetection(), ...(hydrate ? [provideClientHydration()] : [])];
    app = await bootstrapApplication(component, { providers });
  };
  await start(params.has("ssr"));
  Object.assign(window, {
    /** Starts again from the first render. */
    again: () => {
      app.destroy();
      return start(false);
    },
    tidy: (copy: Element) => tidy(copy, inputs),
  });
}
