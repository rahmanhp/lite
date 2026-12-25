import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";

/** Every React block as `[name, render]`, with the name of its file: `sign-in`. */
const files = import.meta.glob<Record<string, ComponentType>>("../../src/components/blocks/*.tsx");

export const pascal = (name: string) => name.replace(/(^|-)(.)/g, (_, dash, letter: string) => letter.toUpperCase());

export const reactBlocks = Object.entries(files).map(([path, load]) => {
  const name = path.replace(/^.*\/|\.tsx$/g, "");
  return [name, async () => renderToStaticMarkup(createElement((await load())[pascal(name)]))] as const;
});
