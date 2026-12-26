import type { Type } from "@angular/core";

type Definition = {
  selectors: (string | number)[][];
  inputs: Record<string, unknown>;
  directiveDefs?: unknown;
  hostDirectives?: { directive: Type<unknown> }[];
};

/** The inputs of every directive that a component uses, by the attribute that puts the directive on an element. */
export function inputsIn(block: Type<unknown>, found = new Map<string, Set<string>>(), seen = new Set<unknown>()) {
  const { ɵcmp, ɵdir } = block as unknown as { ɵcmp?: Definition; ɵdir?: Definition };
  const definition = ɵcmp ?? ɵdir;
  if (!definition || seen.has(definition)) return found;
  seen.add(definition);
  for (const name of definition.selectors.flat())
    if (typeof name === "string" && name)
      found.set(
        name.toLowerCase(),
        new Set([...(found.get(name.toLowerCase()) ?? []), ...Object.keys(definition.inputs).map((one) => one.toLowerCase())]),
      );
  const { directiveDefs } = definition;
  for (const one of (typeof directiveDefs === "function" ? directiveDefs() : (directiveDefs ?? [])) as { type: Type<unknown> }[])
    inputsIn(one.type, found, seen);
  return found;
}

/** Attributes of HTML that some components also have as an input: on these elements they stay to be compared. */
const REAL = /^(id|role|tabindex|aria-.*|class|style)$/;
const REAL_ON: Record<string, RegExp> = {
  a: /^href$/,
  button: /^(type|disabled|name)$/,
  iframe: /^(src|title|sandbox)$/,
  img: /^(src|alt|width|height|loading)$/,
  input: /^(type|value|name|placeholder|disabled|required|readonly|checked|min|max|step|accept|multiple)$/,
  label: /^for$/,
  textarea: /^(value|rows|name|placeholder|disabled|required|readonly)$/,
};
const isReal = (element: Element, name: string) => REAL.test(name) || Boolean(REAL_ON[element.localName]?.test(name));

/** Takes away what only Angular adds: its own marks, the attributes that name a directive or an input, and elements without a box. */
export function tidy(root: Element, inputs: Map<string, Set<string>>) {
  for (const element of [root, ...root.querySelectorAll("*")]) {
    const attributes = [...element.attributes];
    const own = attributes.flatMap(({ name }) => [...(inputs.get(name) ?? [])]);
    for (const { name } of attributes)
      if ((own.includes(name) && !isReal(element, name)) || /^(lite|ng-|_ng|ngh|ngskip|data-lite-|jsaction)/i.test(name))
        element.removeAttribute(name);
  }
  // The elements of Angular components that have no single root of their own take no part in the layout.
  for (const element of [...root.querySelectorAll("*")])
    if (/^(app|lite)-/.test(element.localName)) element.replaceWith(...element.childNodes);
}
