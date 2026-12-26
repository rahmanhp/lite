/**
 * Ports the Vue components and blocks to Angular, as a first draft that is then finished by hand:
 *
 *   npx tsx scripts/port/angular.ts ui/tag-input blocks/Cart    (or `ui`, `blocks` for all of them)
 *
 * Vue is the source and not React, because its files already keep state, markup and events apart, as Angular does. It
 * writes to `packages/angular/src` and marks what it could not translate with `TODO(port)`. Files that are already
 * there are kept unless `--overwrite` is given. The rules are in `packages/angular/CONTRIBUTING.md`.
 */
import ts from "typescript";
import type { AttributeNode, DirectiveNode, ElementNode, TemplateChildNode } from "@vue/compiler-dom";
import { parse as parseSfc } from "@vue/compiler-sfc";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { format } from "prettier";
import { kebab, lowerFirst, pascal, VOID_TAGS } from "./names";

const ROOT = join(__dirname, "../..");
const VUE = join(ROOT, "packages/vue/src");
const OUT = join(ROOT, "packages/angular/src");
/** Files that are pages of their own, as blocks are: the code examples of the docs and the demos of `/preview`. */
const PAGES = { blocks: join(VUE, "blocks"), examples: join(VUE, "../examples"), demos: join(VUE, "../playground/demos") };
const isPage = (path: string) => Object.values(PAGES).some((folder) => path.startsWith(folder));

/** Elements of the parts that sit on a primitive, where the Vue file does not show the element. */
const TAGS: Record<string, string> = {
  Accordion: "div", AccordionItem: "div", AccordionTrigger: "h3", AccordionContent: "div", AlertDialogContent: "div", AlertDialogTitle: "h2",
  AlertDialogDescription: "p", AlertDialogAction: "button", AlertDialogCancel: "button", AlertDialogTrigger: "button", AspectRatio: "div", Avatar: "span",
  AvatarImage: "img", AvatarFallback: "span", Button: "button", IconButton: "button", Checkbox: "button", Collapsible: "div", CollapsibleTrigger: "button",
  CollapsibleContent: "div", ContextMenuTrigger: "div", ContextMenuContent: "div", ContextMenuItem: "div", ContextMenuLabel: "div", ContextMenuSeparator: "div",
  ContextMenuGroup: "div", ContextMenuShortcut: "span", DialogTrigger: "button", DialogContent: "div", DialogTitle: "h2", DialogDescription: "p", DialogClose: "button",
  DialogOverlay: "div", DropdownMenuTrigger: "button", DropdownMenuContent: "div", DropdownMenuItem: "div", DropdownMenuLabel: "div", DropdownMenuSeparator: "div",
  DropdownMenuGroup: "div", DropdownMenuCheckboxItem: "div", DropdownMenuRadioGroup: "div", DropdownMenuRadioItem: "div", HoverCardTrigger: "a",
  HoverCardContent: "div", Label: "label", FieldLabel: "label", Link: "a", NavigationMenu: "nav", NavigationMenuList: "ul", NavigationMenuItem: "li",
  NavigationMenuTrigger: "button", NavigationMenuContent: "div", NavigationMenuLink: "a", NavigationMenuCard: "a", PopoverTrigger: "button", PopoverContent: "div",
  PopoverAnchor: "div", PopoverClose: "button", Progress: "div", RadioGroup: "div", RadioGroupItem: "button", ResizablePanelGroup: "div", ResizablePanel: "div",
  ResizableHandle: "div", ScrollArea: "div", ScrollBar: "div", SelectTrigger: "button", SelectValue: "span", SelectContent: "div", SelectItem: "div",
  SelectGroup: "div", SelectLabel: "div", SelectSeparator: "div", Separator: "div", SheetTrigger: "button", SheetContent: "div", SheetTitle: "h2",
  SheetDescription: "p", SheetClose: "button", Slider: "span", Switch: "button", Tabs: "div", TabsList: "div", TabsTrigger: "button", TabsContent: "div",
  Toggle: "button", ToggleGroup: "div", ToggleGroupItem: "button", TooltipTrigger: "button", TooltipContent: "div", BreadcrumbLink: "a", PaginationLink: "a",
  SidebarItem: "a", DockItem: "button", FloatingToolbarButton: "button", FloatingToolbarSeparator: "div", ToastAction: "button", ToastClose: "button",
  NavDrawerTrigger: "button",
};
/** Roots without an element of their own. */
const CONTAINERS = new Set(["Dialog", "AlertDialog", "Sheet", "Popover", "DropdownMenu", "ContextMenu", "HoverCard", "Tooltip", "TooltipProvider", "Select", "MorphingDialog"]);
/** Panels that open at the end of the page. */
const PORTALS = new Set(["DialogContent", "AlertDialogContent", "SheetContent", "PopoverContent", "DropdownMenuContent", "ContextMenuContent", "HoverCardContent", "TooltipContent", "SelectContent", "MorphingDialogContent"]);

/** Parts of Reka UI: the class in the Angular package, its file and its element. `null` leaves only what is inside. */
const REKA: Record<string, [cls: string, from: string, tag: string] | null> = {
  PopoverRoot: ["Popover", "ui/popover", "ng-container"], PopoverTrigger: ["PopoverTrigger", "ui/popover", "button"], PopoverAnchor: ["PopoverAnchor", "ui/popover", "div"],
  PopoverContent: ["PopoverPanel", "ui/popover", "div"], PopoverClose: ["PopoverClose", "ui/popover", "button"], PopoverPortal: null,
  DropdownMenuRoot: ["DropdownMenu", "ui/dropdown-menu", "ng-container"], DropdownMenuTrigger: ["DropdownMenuTrigger", "ui/dropdown-menu", "button"],
  DropdownMenuContent: ["DropdownMenuPanel", "ui/dropdown-menu", "div"], DropdownMenuItem: ["DropdownMenuRow", "ui/dropdown-menu", "div"], DropdownMenuPortal: null,
  DropdownMenuCheckboxItem: ["MenuCheckboxItem", "lib/menu", "div"], DropdownMenuRadioGroup: ["MenuRadioGroup", "lib/menu", "div"], DropdownMenuRadioItem: ["MenuRadioItem", "lib/menu", "div"],
  DialogRoot: ["Dialog", "ui/dialog", "ng-container"], DialogTrigger: ["DialogTrigger", "ui/dialog", "button"], DialogContent: ["DialogPanel", "ui/dialog", "div"],
  DialogTitle: ["DialogName", "ui/dialog", "h2"], DialogDescription: ["DialogText", "ui/dialog", "p"], DialogClose: ["DialogClose", "ui/dialog", "button"],
  DialogOverlay: ["DialogOverlay", "ui/dialog", "div"], DialogPortal: null,
  CollapsibleRoot: ["CollapsibleRoot", "ui/collapsible", "div"], CollapsibleTrigger: ["CollapsibleButton", "ui/collapsible", "button"], CollapsibleContent: ["CollapsiblePanel", "ui/collapsible", "div"],
  ToolbarRoot: ["Toolbar", "lib/toolbar", "div"], ToolbarButton: ["ToolbarButton", "lib/toolbar", "button"], ToolbarSeparator: ["ToolbarSeparator", "lib/toolbar", "div"],
  SliderRoot: ["SliderRoot", "ui/slider", "span"], TabsRoot: ["Tabs", "ui/tabs", "div"], TabsList: ["TabsRow", "ui/tabs", "div"], TabsTrigger: ["TabsButton", "ui/tabs", "button"], TabsContent: ["TabsPanel", "ui/tabs", "div"],
  TooltipProvider: ["TooltipProvider", "ui/tooltip", "ng-container"],
};
/** Roots that hold a state for the parts in them: the element inside becomes the host, with this as a host directive. */
const STATES = new Set(["TooltipProvider", "PopoverRoot", "Popover", "DropdownMenuRoot", "DropdownMenu", "CollapsibleRoot"]);

/** Components that take their children as a list: each one gets `*liteItem`. */
const ITEM_LISTS = new Set(["AnimatedList", "Carousel", "OrbitingCircles", "Stepper"]);
/** Outputs that would also catch the event of the same name from an `<input>` inside. */
const OUTPUTS: Record<string, string> = { change: "changed", input: "typed", submit: "submitted", copy: "copied", select: "selected", reset: "cleared", close: "closed", cancel: "canceled", play: "played", open: "opened" };
/** Inputs that mean something else as an attribute of the page: bound, so the page does not get them. */
const CONFUSING = new Set(["title", "role", "hidden", "open", "dir", "lang", "style", "width", "height"]);
const BOOLEAN = new Set("disabled,readonly,required,multiple,checked,hidden,autofocus,autoplay,controls,loop,muted,playsinline,selected,inert,open,default,reversed,novalidate,allowfullscreen".split(","));
/** Root attributes that the caller often sets, next to a value the component has by itself. */
const OVERRIDES = new Set(["aria-label", "aria-labelledby", "aria-describedby", "id", "role", "tabindex", "type"]);
const GLOBALS = new Set("Infinity,NaN,isFinite,isNaN,parseFloat,parseInt,encodeURIComponent,decodeURIComponent,Math,Number,Date,Array,Object,Boolean,String,JSON,Intl,Map,Set,RegExp,window,document".split(","));
const SYNC_CALLS = new Set("map,filter,find,findIndex,findLast,some,every,forEach,flatMap,reduce,sort,toSorted,from,replace,replaceAll".split(","));

const ELEMENT = 1, TEXT = 2, COMMENT = 3, INTERPOLATION = 5, DIRECTIVE = 7;
const camel = (name: string) => name.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
const single = (text: string) => `'${text.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/\n/g, "\\n")}'`;

// ------------------------------------------------------------------ the Vue program

const sources = new Map<string, { generic?: string; script: string; template: ElementNode[]; root: TemplateChildNode[] }>();
function sfc(path: string) {
  let found = sources.get(path);
  if (!found) {
    const { descriptor } = parseSfc(readFileSync(path, "utf8"), { filename: path });
    let children = (descriptor.template?.ast?.children ?? []) as TemplateChildNode[];
    const only = children.filter((node) => (node.type as number) === 1) as ElementNode[];
    // The setting for less motion: `lib/motion.ts` looks at it by itself.
    if (only.length === 1 && only[0].tag === "MotionConfig") ({ children } = only[0]);
    const generic = descriptor.scriptSetup?.attrs.generic;
    found = { generic: typeof generic === "string" ? generic : undefined, script: descriptor.scriptSetup?.content ?? "", template: children.filter((node) => (node.type as number) === ELEMENT) as ElementNode[], root: children };
    sources.set(path, found);
  }
  return found;
}
const vuePaths: string[] = [];
const tsPaths: string[] = [];
(function walk(folder: string) {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (entry.name.endsWith(".vue")) vuePaths.push(path);
    else if (entry.name.endsWith(".ts")) tsPaths.push(path);
  }
  // Only when they are asked for: they slow the start down.
  if (folder === VUE) for (const kind of ["examples", "demos"] as const) if (process.argv.some((arg) => arg.startsWith(kind))) walk(PAGES[kind]);
})(VUE);

const options: ts.CompilerOptions = {
  target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, strict: true, skipLibCheck: true, noEmit: true,
  lib: ["lib.esnext.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"], paths: { "@/*": [join(VUE, "*")] }, allowArbitraryExtensions: true, types: [],
};
const host = ts.createCompilerHost(options, true);
const isVirtual = (path: string) => path.endsWith(".vue.ts");
const { fileExists, readFile, getSourceFile } = host;
host.fileExists = (path) => (isVirtual(path) ? existsSync(path.slice(0, -3)) : fileExists.call(host, path));
host.readFile = (path) => (isVirtual(path) ? sfc(path.slice(0, -3)).script : readFile.call(host, path));
host.getSourceFile = (path, version, ...rest) =>
  isVirtual(path) ? ts.createSourceFile(path, `${sfc(path.slice(0, -3)).script}\nexport default {} as never;${(sfc(path.slice(0, -3)).generic ?? "").split(/,(?![^<{(]*[>})])/).filter(Boolean).map((one) => `type ${one.trim().split(" ")[0]} = ${one.split(" extends ")[1] ?? "any"};`).join("\n")}`, version, true) : getSourceFile.call(host, path, version, ...rest);
const program = ts.createProgram([...tsPaths, ...vuePaths.map((path) => `${path}.ts`)], options, host);
const checker = program.getTypeChecker();

const REF = /^(Readonly<)?(Shallow|Computed|WritableComputed|Model|Template)?Ref(SymbolFor)?</;
/** A ref that can hold nothing. */
function canBeEmpty(node: ts.Node) {
  const value = checker.getTypeAtLocation(node).getProperty("value");
  if (!value) return false;
  const type = checker.getTypeOfSymbolAtLocation(value, node);
  return type.isUnion() && (type.types.some((one) => one.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null)) || type.types.every((one) => one.flags & ts.TypeFlags.Object));
}
function isRef(node: ts.Expression) {
  try {
    const type = checker.getNonNullableType(checker.getTypeAtLocation(node));
    return REF.test(checker.typeToString(type)) || (type.isUnion() && type.types.every((one) => REF.test(checker.typeToString(one))));
  } catch {
    return false;
  }
}

// ------------------------------------------------------------------ what callers need to know about a component

type Info = {
  cls: string;
  selector: string;
  tag: string;
  kind: "attribute" | "container" | "portal" | "element";
  /** Vue name of a prop → Angular name of the input. */
  inputs: Map<string, string>;
  booleans: Set<string>;
  slots: Map<string, string>;
  outputs: Map<string, { name: string; fields?: string[] }>;
  /** The caller's attributes go to an element inside. */
  inner: boolean;
  exported: boolean;
};
const infos = new Map<string, Info>();

const reactSources = new Map<string, string>();
function reactSource(folder: string) {
  if (!reactSources.has(folder)) {
    const path = [".tsx", ".ts"].map((end) => join(ROOT, "src/components/ui", folder + end)).find((file) => existsSync(file));
    reactSources.set(folder, path ? readFileSync(path, "utf8") : "");
  }
  return reactSources.get(folder)!;
}
/** The React name of `modelValue`: `value`, or `checked`, `pressed`… */
function modelName(folder: string, name: string) {
  const source = reactSource(folder);
  const start = source.search(new RegExp(`function ${name}\\b`));
  const near = start < 0 ? source : source.slice(start, start + 2500);
  for (const one of ["checked", "pressed"]) if (new RegExp(`\\bon${pascal(one)}Change\\b`).test(near)) return one;
  return "value";
}

type Prop = { name: string; type: string; optional: boolean; doc: string; node?: ts.TypeNode };

/** The members of the type in `defineProps<…>()`. */
function membersOf(type: ts.TypeNode | undefined, file: ts.SourceFile): Prop[] {
  if (!type) return [];
  if (ts.isTypeLiteralNode(type)) return type.members.flatMap((member) => memberOf(member, file));
  if (ts.isIntersectionTypeNode(type)) return type.types.flatMap((one) => membersOf(one, file));
  if (ts.isTypeReferenceNode(type)) {
    const name = type.typeName.getText(file);
    for (const statement of file.statements) {
      if (ts.isInterfaceDeclaration(statement) && statement.name.text === name) {
        const inherited = (statement.heritageClauses ?? []).flatMap((clause) => {
          if (/@vue-ignore/.test(clause.getFullText(file))) return [];
          return clause.types.flatMap((one) => foreign(one.expression.getText(file), file));
        });
        return [...inherited, ...statement.members.flatMap((member) => memberOf(member, file))];
      }
      if (ts.isTypeAliasDeclaration(statement) && statement.name.text === name) return membersOf(statement.type, file);
    }
    return foreign(name, file);
  }
  return [];
}
/** A props type that another file holds. */
function foreign(name: string, file: ts.SourceFile): Prop[] {
  for (const statement of file.statements) {
    if (!ts.isImportDeclaration(statement)) continue;
    const bindings = statement.importClause?.namedBindings;
    if (!bindings || !ts.isNamedImports(bindings) || !bindings.elements.some((one) => one.name.text === name)) continue;
    const from = (statement.moduleSpecifier as ts.StringLiteral).text;
    const base = from.startsWith("@/") ? join(VUE, from.slice(2)) : join(dirname(file.fileName), from);
    for (const path of [`${base}.ts`, join(base, "index.ts"), join(base, `${basename(base)}.ts`)]) {
      const source = program.getSourceFile(path);
      const found = source?.statements.find((one) => (ts.isInterfaceDeclaration(one) || ts.isTypeAliasDeclaration(one)) && one.name.text === name);
      if (found && ts.isInterfaceDeclaration(found)) return found.members.flatMap((member) => memberOf(member, source!));
      if (found && ts.isTypeAliasDeclaration(found)) return membersOf(found.type, source!);
    }
  }
  return [];
}
function memberOf(member: ts.TypeElement, file: ts.SourceFile): Prop[] {
  if (!member.name) return [];
  const name = ts.isStringLiteral(member.name) ? member.name.text : member.name.getText(file);
  const doc = /\/\*\*[\s\S]*?\*\//.exec(member.getFullText(file).slice(0, member.getLeadingTriviaWidth(file)))?.[0] ?? "";
  const node = ts.isPropertySignature(member) ? member.type : undefined;
  return [{ name, type: node?.getText(file) ?? "unknown", optional: Boolean(member.questionToken), doc, node }];
}

const hasProp = (element: ElementNode, test: (prop: AttributeNode | DirectiveNode) => boolean) => element.props.some(test);
const isBind = (prop: AttributeNode | DirectiveNode, name?: string): prop is DirectiveNode =>
  (prop.type as number) === DIRECTIVE && (prop as DirectiveNode).name === "bind" && (name === undefined ? !(prop as DirectiveNode).arg : argOf(prop as DirectiveNode) === name);
const argOf = (prop: DirectiveNode) => (prop.arg as { content?: string } | undefined)?.content ?? "";
const expOf = (prop: DirectiveNode) => (prop.exp as { content?: string } | undefined)?.content ?? "";
const eachElement = (nodes: TemplateChildNode[], visit: (element: ElementNode) => void) => {
  for (const node of nodes) {
    if ((node.type as number) !== ELEMENT) continue;
    visit(node as ElementNode);
    eachElement((node as ElementNode).children, visit);
  }
};

function callNamed(file: ts.SourceFile, name: string): ts.CallExpression | undefined {
  let found: ts.CallExpression | undefined;
  const visit = (node: ts.Node) => {
    if (found) return;
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === name) found = node;
    else ts.forEachChild(node, visit);
  };
  for (const statement of file.statements) visit(statement);
  return found;
}

/** `emit` types: `{ change: [rule: Rule] }`. */
function emitsOf(file: ts.SourceFile) {
  const type = callNamed(file, "defineEmits")?.typeArguments?.[0];
  if (!type || !ts.isTypeLiteralNode(type)) return [];
  return type.members.flatMap((member) => {
    if (!ts.isPropertySignature(member) || !member.type || !ts.isTupleTypeNode(member.type)) return [];
    const name = ts.isStringLiteral(member.name) ? member.name.text : member.name.getText(file);
    const args = member.type.elements.map((one, i) =>
      ts.isNamedTupleMember(one) ? { name: one.name.text, type: one.type.getText(file) + (one.questionToken ? " | undefined" : "") } : { name: `value${i || ""}`, type: one.getText(file) },
    );
    const doc = /\/\*\*[\s\S]*?\*\//.exec(member.getFullText(file).slice(0, member.getLeadingTriviaWidth(file)))?.[0] ?? "";
    return [{ name, args, doc }];
  });
}

const DROPPED = /^on(Paste|Blur|Focus|Keydown|KeyDown|Keyup|Input|Click|Pointer\w+|Mouse\w+|Drag\w*|Drop|Scroll|Submit|Copy|Cut)$/;
/** A handler that only passes on a page event: listen on the element itself, events bubble. */
const isPageHandler = (prop: Prop) => DROPPED.test(prop.name) && /\((event|e)\??: (React\.)?\w*Event\w*/.test(prop.type);

const folderOf = (path: string) => (isPage(path) ? "blocks" : basename(dirname(path)));

function selectorOf(folder: string, name: string) {
  if (folder === "blocks") return `app-${kebab(lowerFirst(name))}`;
  const exported = isExported(folder, name);
  const base = pascal(folder);
  return `lite${exported || name.startsWith(base) ? name : base + name}`;
}
const indexes = new Map<string, string>();
function isExported(folder: string, name: string) {
  if (!indexes.has(folder)) {
    const path = join(VUE, "ui", folder, "index.ts");
    indexes.set(folder, existsSync(path) ? readFileSync(path, "utf8") : "");
  }
  return new RegExp(`\\b${name}\\b`).test(indexes.get(folder)!.replace(/from "[^"]*"/g, "").replace(/\bdefault as /g, ""));
}

for (const path of vuePaths) {
  const folder = folderOf(path);
  const name = basename(path, ".vue");
  const file = program.getSourceFile(`${path}.ts`)!;
  const props = membersOf(callNamed(file, "defineProps")?.typeArguments?.[0], file);
  const { template, root } = sfc(path);
  const model = modelName(folder, name);
  const info: Info = {
    cls: folder === "blocks" ? pascal(name) : name,
    selector: selectorOf(folder, name),
    tag: folder === "blocks" ? `app-${kebab(lowerFirst(name))}` : (TAGS[name] ?? (template[0] && /^[a-z]/.test(template[0].tag) && !["component", "slot", "template"].includes(template[0].tag) ? template[0].tag : "div")),
    kind: folder === "blocks" ? "element" : CONTAINERS.has(name) ? "container" : PORTALS.has(name) ? "portal" : "attribute",
    inputs: new Map(),
    booleans: new Set(),
    slots: new Map(),
    outputs: new Map(),
    inner: false,
    exported: folder === "blocks" || isExported(folder, name),
  };
  const defaults = props.some((prop) => prop.name === "modelValue" || prop.name === "defaultValue") || /update:modelValue/.test(file.text);
  if (defaults) {
    info.inputs.set("modelValue", model).set("defaultValue", model).set("model-value", model);
    info.outputs.set("update:modelValue", { name: `${model}Change` });
  }
  for (const prop of props) {
    if (["class", "modelValue", "defaultValue", "asChild", "as"].includes(prop.name) || isPageHandler(prop)) continue;
    const updated = /^onUpdate:?(.*)$/.exec(prop.name)?.[1];
    if (updated) {
      const own = lowerFirst(updated) === "modelValue" ? model : lowerFirst(updated);
      info.outputs.set(`update:${lowerFirst(updated)}`, { name: `${own}Change` });
      continue;
    }
    const plain = /^default[A-Z]/.test(prop.name) && props.some((one) => one.name === lowerFirst(prop.name.slice(7))) ? lowerFirst(prop.name.slice(7)) : prop.name;
    info.inputs.set(prop.name, plain);
    if (prop.type === "boolean") info.booleans.add(plain);
  }
  for (const { name: event, args } of emitsOf(file)) {
    const [, updated] = /^update:(.*)$/.exec(event) ?? [];
    if (updated) info.outputs.set(event, { name: `${updated === "modelValue" ? model : updated}Change` });
    else {
      const own = camel(event);
      info.outputs.set(own, { name: OUTPUTS[own] ?? own, fields: args.length > 1 ? args.map((arg) => arg.name) : undefined });
    }
  }
  eachElement(root, (element) => {
    if (element.tag === "slot") {
      const slot = element.props.find((prop) => prop.name === "name") as AttributeNode | undefined;
      if (slot?.value) info.slots.set(slot.value.content, camel(slot.value.content));
    }
    if (element !== template[0] && hasProp(element, (prop) => isBind(prop) && expOf(prop).includes("$attrs"))) info.inner = true;
  });
  infos.set(`${folder}/${name}`, info);
}

/** The parts that come straight from the primitives (`export { DialogRoot as Dialog } from "reka-ui"`). */
for (const [name, tag] of Object.entries(TAGS)) if (![...infos.keys()].some((key) => key.endsWith(`/${name}`))) infos.set(`*/${name}`, bare(name, tag));
for (const name of CONTAINERS) if (![...infos.keys()].some((key) => key.endsWith(`/${name}`))) infos.set(`*/${name}`, bare(name, "ng-container"));
function bare(name: string, tag: string): Info {
  const model = "value";
  return {
    cls: name, selector: `lite${name}`, tag, kind: CONTAINERS.has(name) ? "container" : PORTALS.has(name) ? "portal" : "attribute",
    inputs: new Map([["modelValue", model], ["defaultValue", model], ["defaultOpen", "open"], ...["open", "value", "disabled", "modal", "name", "delayDuration", "openDelay", "closeDelay", "side", "align", "orientation", "required", "label", "textValue"].map((one) => [one, one] as [string, string])]),
    booleans: new Set(["disabled", "modal", "required"]), slots: new Map(), inner: false, exported: true,
    outputs: new Map([["update:modelValue", { name: `${model}Change` }], ["update:open", { name: "openChange" }], ["select", { name: "select" }]]),
  };
}

/** Files that were written by hand say themselves what they take. */
for (const file of existsSync(join(OUT, "ui")) ? readdirSync(join(OUT, "ui")) : []) {
  const folder = file.replace(/\.ts$/, "");
  const source = ts.createSourceFile(file, readFileSync(join(OUT, "ui", file), "utf8"), ts.ScriptTarget.Latest, true);
  for (const statement of source.statements) {
    if (!ts.isClassDeclaration(statement) || !statement.name) continue;
    const key = [...infos.keys()].find((one) => one === `${folder}/${statement.name!.text}` || one === `*/${statement.name!.text}`);
    const info = key && infos.get(key);
    if (!info) continue;
    const selector = /selector:\s*"([^"]*)"/.exec(statement.getText(source).slice(0, 400))?.[1];
    const attribute = selector && /\[(\w+)\]/.exec(selector)?.[1];
    if (attribute) info.selector = attribute;
    const own = selector && /^lite-[\w-]+$/.exec(selector)?.[0];
    if (own) Object.assign(info, { selector: own, tag: own, kind: "element" });
    const wanted = selector && /^([a-z]\w*)\[/.exec(selector)?.[1];
    if (wanted) info.tag = wanted;
    const inherited = /extends (\w+)/.exec(statement.heritageClauses?.[0]?.getText(source) ?? "")?.[1] ?? "";
    if (/Panel|Menu|Roving|Dialog|Popover|Overlay|Root|Button|Item|Trigger|Close/.test(inherited)) for (const one of ["open", "side", "align", "sideOffset", "alignOffset", "collisionPadding", "id", "disabled", "value", "modal", "textValue", "loop", "orientation", "min", "max", "step", "name", "checked"]) info.inputs.set(one, one);
    for (const member of statement.members) {
      if (!ts.isPropertyDeclaration(member) || !member.initializer) continue;
      const text = member.initializer.getText(source);
      const kind = /^(input|model|output)\b/.exec(text)?.[1];
      if (!kind) continue;
      const own = /alias: "([^"]+)"/.exec(text)?.[1] ?? member.name.getText(source);
      if (kind !== "output") info.inputs.set(own, own);
      if (/booleanAttribute|model\((true|false)\)/.test(text)) info.booleans.add(own);
      if (kind === "model") {
        info.outputs.set(`update:${own}`, { name: `${own}Change` });
        if (["value", "checked", "pressed"].includes(own)) {
          info.inputs.set("modelValue", own).set("defaultValue", own);
          info.outputs.set("update:modelValue", { name: `${own}Change` });
        }
      }
      if (kind === "output") info.outputs.set(own, { name: own });
    }
  }
}

for (const [name, part] of Object.entries(REKA)) {
  if (!part) continue;
  const [cls, , tag] = part;
  const known = [...infos].find(([key, info]) => info.cls === cls && !key.startsWith("reka/"))?.[1] ?? bare(cls, tag);
  const isPanel = /^(Popover|DropdownMenu|Dialog)Content$/.test(name);
  infos.set(`reka/${name}`, {
    ...known, cls, selector: `lite${cls}`, tag, kind: tag === "ng-container" ? "container" : isPanel ? "portal" : "attribute",
    inputs: new Map([...known.inputs, ...["open", "side", "align", "sideOffset", "alignOffset", "collisionPadding", "loop", "disabled", "value", "orientation", "modal", "textValue", "delayDuration", "checked"].map((one) => [one, one] as [string, string]), ["defaultOpen", "open"]]),
    outputs: new Map([...known.outputs, ["update:open", { name: "openChange" }]]),
  });
}

const infoFor = (folder: string, name: string) => infos.get(`${folder}/${name}`) ?? infos.get(`*/${name}`);

// ------------------------------------------------------------------ one component

type Binding =
  | { kind: "input"; name: string; loose: boolean }
  | { kind: "signal"; name: string; loose: boolean } // a ref, a computed or a constant made from props
  | { kind: "derived"; name: string }
  | { kind: "host"; name: string }
  | { kind: "member"; path: string; signal: boolean; loose: boolean }
  | { kind: "field"; name: string }
  | { kind: "class" }
  | { kind: "emit" }
  | { kind: "props" }
  | { kind: "dropped" }
  | { kind: "slots" }
  | { kind: "updater"; name: string } // `onUpdate:open`: a model tells by itself
  | { kind: "module"; name: string };

const isFunctionLike = (node: ts.Node): node is ts.FunctionLikeDeclaration =>
  ts.isArrowFunction(node) || ts.isFunctionExpression(node) || ts.isFunctionDeclaration(node) || ts.isMethodDeclaration(node);

function namesIn(name: ts.BindingName): string[] {
  return ts.isIdentifier(name) ? [name.text] : name.elements.flatMap((one) => (ts.isBindingElement(one) ? namesIn(one.name) : []));
}
/** Whether a name belongs to a function or block around it. */
function isShadowed(id: ts.Identifier, stop?: ts.Node): boolean {
  for (let node: ts.Node | undefined = id.parent; node && node !== stop; node = node.parent) {
    if (isFunctionLike(node) && node.parameters.some((one) => namesIn(one.name).includes(id.text))) return true;
    if (ts.isSourceFile(node)) return false;
    if (ts.isBlock(node) || ts.isCaseBlock(node)) {
      const statements = ts.isBlock(node) ? node.statements : node.clauses.flatMap((clause) => [...clause.statements]);
      for (const one of statements) {
        if (ts.isVariableStatement(one) && one.declarationList.declarations.some((d) => namesIn(d.name).includes(id.text))) return true;
        if (ts.isFunctionDeclaration(one) && one.name?.text === id.text) return true;
      }
    }
    if ((ts.isForOfStatement(node) || ts.isForStatement(node) || ts.isForInStatement(node)) && node.initializer && ts.isVariableDeclarationList(node.initializer))
      if (node.initializer.declarations.some((d) => namesIn(d.name).includes(id.text))) return true;
    if (ts.isCatchClause(node) && node.variableDeclaration && namesIn(node.variableDeclaration.name).includes(id.text)) return true;
  }
  return false;
}
/** Identifiers that are names of properties, not values. */
function isName(id: ts.Identifier) {
  const { parent } = id;
  return (
    (ts.isPropertyAccessExpression(parent) && parent.name === id) ||
    (ts.isPropertyAssignment(parent) && parent.name === id) ||
    (ts.isBindingElement(parent) && (parent.propertyName === id || parent.name === id)) ||
    (ts.isParameter(parent) && parent.name === id) ||
    (ts.isVariableDeclaration(parent) && parent.name === id) ||
    ts.isMethodDeclaration(parent) || ts.isPropertySignature(parent) || ts.isTypeReferenceNode(parent) || ts.isQualifiedName(parent) || ts.isTypeQueryNode(parent) ||
    ts.isImportSpecifier(parent) || ts.isExportSpecifier(parent) || ts.isLabeledStatement(parent) || ts.isNamedTupleMember(parent) || ts.isTypeParameterDeclaration(parent) ||
    (ts.isFunctionDeclaration(parent) && parent.name === id)
  );
}

const ICON = /^[A-Z]\w*(Stroke|Solid|Twotone)Icon$/;

class Module {
  imports = new Map<string, Map<string, string>>();
  todo: string[] = [];
  constructor(public folder: string) {}
  use(from: string, name: string, as = name) {
    if (!this.imports.has(from)) this.imports.set(from, new Map());
    this.imports.get(from)!.set(as, name);
    return as;
  }
  mark(text: string) {
    this.todo.push(text.replace(/\s+/g, " ").slice(0, 160));
    return `/* TODO(port): ${text.replace(/\s+/g, " ").replace(/\*\//g, "").slice(0, 160)} */`;
  }
  header() {
    const lines: string[] = [];
    const rank = (from: string) => (from.startsWith("@angular") ? 0 : from.startsWith("@/") ? 2 : from.startsWith(".") ? 3 : 1);
    for (const [from, names] of [...this.imports].sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))) {
      if (!names.size) continue;
      const list = [...names].map(([as, name]) => (as === name.replace(/^type /, "") ? name : `${name} as ${as}`)).sort((a, b) => a.replace("type ", "").localeCompare(b.replace("type ", "")));
      lines.push(`import { ${list.join(", ")} } from "${from}";`);
    }
    return lines.join("\n");
  }
}

/** Prints TypeScript of Vue as TypeScript of Angular. */
class Writer {
  /** `script`: refs have `.value`, `template`: refs are open. */
  mode: "script" | "template" = "script";
  /** Where the text goes: a class needs `this.`, a template does not. */
  target: "class" | "template" = "class";
  file!: ts.SourceFile;
  /** Names that already stand for the value in a function. */
  hoisted: Set<string>[] = [];
  top?: ts.Node;
  constructor(public module: Module, public bindings: Map<string, Binding>, public component?: Component) {}

  bindingOf(id: ts.Identifier): Binding | undefined {
    if (isName(id)) return undefined;
    const binding = this.bindings.get(id.text);
    return binding && !isShadowed(id) ? binding : undefined;
  }
  self(name: string) {
    return this.target === "class" ? `this.${name}` : name;
  }
  read(id: string, binding: Binding): string {
    if (binding.kind === "input" || binding.kind === "derived" || binding.kind === "signal") {
      if (this.hoisted.some((names) => names.has(id))) return id;
      if (this.target === "template" && this.component?.lets.has(id)) return id;
      return `${this.self(binding.name)}()`;
    }
    if (binding.kind === "class") return `${this.self("userClass")}()`;
    if (binding.kind === "member") return `${this.self(binding.path)}${binding.signal ? "()" : ""}`;
    if (binding.kind === "module") return this.target === "template" ? this.component!.expose(binding.name) : binding.name;
    if (binding.kind === "host") return `${this.module.use("@angular/core", "signal")}(${this.self(binding.name)})`;
    if (binding.kind === "field") return this.self(binding.name);
    if (binding.kind === "slots") return "slots";
    if (binding.kind === "updater") return `${this.self(binding.name)}.set`;
    return id;
  }
  /** A signal itself, not its value. */
  signalOf(node: ts.Expression): string | undefined {
    const bare = unwrap(node);
    if (ts.isIdentifier(bare)) {
      const binding = this.bindingOf(bare);
      if (binding?.kind === "signal") return this.target === "template" && this.component?.lets.has(bare.text) ? `this.${binding.name}` : this.self(binding.name);
      if (binding?.kind === "member" && binding.signal) return this.self(binding.path);
    }
    return undefined;
  }

  print(node: ts.Node): string {
    const own = this.special(node);
    if (own !== undefined) return own;
    const start = node.getStart(this.file);
    const { text } = this.file;
    let out = "";
    let at = start;
    ts.forEachChild(node, (child) => {
      const from = child.getStart(this.file);
      if (from < at) return;
      out += text.slice(at, from) + this.print(child);
      at = child.end;
    });
    return out + text.slice(at, node.end);
  }
  many = (nodes: readonly ts.Node[]) => nodes.map((node) => this.print(node)).join(", ");

  /** The value of a ref that is written: `x.value = …`. */
  private target_(node: ts.Expression): string | undefined {
    const bare = unwrap(node);
    if (this.mode === "script" || !ts.isIdentifier(bare)) {
      if (!ts.isPropertyAccessExpression(bare) || bare.name.text !== "value") return undefined;
      const known = this.signalOf(bare.expression);
      if (known) return known;
      return this.mode === "script" && isRef(bare.expression) ? this.print(bare.expression) : undefined;
    }
    return this.signalOf(bare);
  }

  private special(node: ts.Node): string | undefined {
    // types
    if (ts.isTypeReferenceNode(node) || ts.isIndexedAccessTypeNode(node)) {
      const text = node.getText(this.file);
      if (/^HTMLAttributes\["class"\]$/.test(text)) return "string";
      if (ts.isTypeReferenceNode(node)) {
        const name = node.typeName.getText(this.file);
        const args = () => (node.typeArguments ? `<${this.many(node.typeArguments)}>` : "");
        if (["VNodeChild", "VNode", "VNodeArrayChildren"].includes(name)) return this.module.use("@/lib/render", "type Content", "Content");
        if (["Component", "FunctionalComponent"].includes(name)) return "string";
        if (["CSSProperties", "StyleValue"].includes(name)) return "Record<string, string | number>";
        if (["Ref", "ShallowRef", "WritableComputedRef"].includes(name)) return this.module.use("@angular/core", "type WritableSignal", "WritableSignal") + args();
        if (["ComputedRef"].includes(name)) return this.module.use("@angular/core", "type Signal", "Signal") + args();
        if (name === "MaybeRefOrGetter" || name === "MaybeRef") return `(() => ${this.many(node.typeArguments ?? [])})`;
        if (name === "Readonly" && node.typeArguments?.[0] && /^(Shallow|Computed)?Ref</.test(node.typeArguments[0].getText(this.file)))
          return this.module.use("@angular/core", "type Signal", "Signal") + `<${this.many((node.typeArguments[0] as ts.TypeReferenceNode).typeArguments ?? [])}>`;
        if (name === "InjectionKey") return this.module.use("@angular/core", "InjectionToken", "InjectionToken") + args();
      }
      return undefined;
    }
    if (ts.isIdentifier(node)) {
      if (ICON.test(node.text) && !isName(node)) {
        const icon = lowerFirst(node.text);
        this.module.use("@liteds/icons-angular", icon);
        return this.target === "template" ? this.component!.expose(icon) : icon;
      }
      if (ts.isShorthandPropertyAssignment(node.parent)) return undefined;
      const binding = this.bindingOf(node);
      if (binding) {
        const isSignal = binding.kind === "signal" || (binding.kind === "member" && binding.signal);
        if (this.mode === "script" && isSignal) return this.self(binding.kind === "signal" ? binding.name : (binding as { path: string }).path);
        return this.read(node.text, binding);
      }
      if (this.target === "template" && GLOBALS.has(node.text) && !isName(node) && !isShadowed(node) && !this.component!.locals.some((names) => names.has(node.text))) return this.component!.expose(node.text);
      return undefined;
    }
    if (ts.isShorthandPropertyAssignment(node)) {
      const { name } = node;
      if (ICON.test(name.text)) return `${name.text}: ${this.print(Object.assign(ts.factory.createIdentifier(name.text), { parent: node.parent }))}`;
      const binding = this.bindings.get(name.text);
      if (!binding || isShadowed(name)) return this.target === "template" ? `${name.text}: ${name.text}` : undefined;
      const isSignal = binding.kind === "signal" || (binding.kind === "member" && binding.signal);
      const value = this.mode === "script" && isSignal ? this.self(binding.kind === "signal" ? binding.name : (binding as { path: string }).path) : this.read(name.text, binding);
      return value === name.text && this.target === "class" ? value : `${name.text}: ${value}`;
    }
    if (ts.isExpressionStatement(node)) {
      const call = unwrap(node.expression);
      if (ts.isCallExpression(call) && ts.isIdentifier(call.expression) && this.bindingOf(call.expression)?.kind === "dropped") return "";
      return undefined;
    }
    // refs
    if (ts.isPropertyAccessExpression(node)) {
      const { expression, name } = node;
      const bare = unwrap(expression);
      const question = node.questionDotToken ? "?." : ".";
      if (ts.isIdentifier(bare)) {
        const binding = this.bindingOf(bare);
        if (binding?.kind === "props") {
          const prop = this.component!.propName(name.text);
          return `${this.self(prop)}()`;
        }
        if (name.text === "value" && binding?.kind === "host") return this.self(binding.name);
        if (name.text === "value" && this.mode === "script" && binding?.kind === "signal") {
          if (this.hoisted.some((names) => names.has(bare.text))) return bare.text;
          return `${this.self(binding.name)}()`;
        }
        if (name.text === "value" && this.mode === "script" && binding?.kind === "member" && binding.signal) return `${this.self(binding.path)}()`;
        if (bare.text === "$slots") return this.component!.slotRead(name.text, this.target);
        if (bare.text === "Number" || bare.text === "Object") return undefined;
      }
      if (name.text === "value" && this.mode === "script" && isRef(expression)) return `${this.print(expression)}${question === "?." ? "?." : ""}()`;
      return undefined;
    }
    if (ts.isElementAccessExpression(node) && this.target === "template" && node.expression.getText(this.file) === "$slots" && ts.isStringLiteral(node.argumentExpression))
      return this.component!.slotRead(node.argumentExpression.text);
    if (ts.isBinaryExpression(node)) {
      const operator = node.operatorToken.kind;
      if (operator >= ts.SyntaxKind.FirstAssignment && operator <= ts.SyntaxKind.LastAssignment) {
        const signal = this.target_(node.left);
        if (signal) {
          const right = this.print(node.right);
          if (operator === ts.SyntaxKind.EqualsToken) return `${signal}.set(${/^\(\{/.test(right) ? right.slice(1, -1) : right})`;
          const sign = node.operatorToken.getText(this.file).slice(0, -1);
          return `${signal}.set(${signal}() ${sign} ${right})`;
        }
      }
      // `title || $slots.title`: one input holds both
      if (operator === ts.SyntaxKind.BarBarToken) {
        const [left, right] = [this.print(node.left), this.print(node.right)];
        if (left === right || left.endsWith(`|| ${right}`)) return left;
      }
      return undefined;
    }
    if (ts.isPrefixUnaryExpression(node) || ts.isPostfixUnaryExpression(node)) {
      if (node.operator === ts.SyntaxKind.PlusPlusToken || node.operator === ts.SyntaxKind.MinusMinusToken) {
        const signal = this.target_(node.operand as ts.Expression);
        if (signal) return `${signal}.set(${signal}() ${node.operator === ts.SyntaxKind.PlusPlusToken ? "+" : "-"} 1)`;
      }
      return undefined;
    }
    if (ts.isParenthesizedExpression(node)) {
      const inner = unwrap(node.expression);
      if (ts.isBinaryExpression(inner) && inner.operatorToken.kind === ts.SyntaxKind.EqualsToken && this.target_(inner.left)) return this.print(inner);
      if (this.target === "template" && (ts.isAsExpression(node.expression) || ts.isNonNullExpression(node.expression))) return this.print(node.expression);
      return undefined;
    }
    if (ts.isCallExpression(node)) return this.call(node);
    if (isFunctionLike(node) && node.body && this.target === "class") return this.fn(node);
    if (this.target === "template") return this.templateOnly(node);
    return undefined;
  }

  /** Reads of an input several times in one function: once at the top, so TypeScript keeps what it learned. */
  private fn(node: ts.FunctionLikeDeclaration): string | undefined {
    const counts = new Map<string, number>();
    const loose = new Set<string>();
    const written = new Set<string>();
    const sync = (inner: ts.Node) => ts.isCallExpression(inner.parent) && ts.isPropertyAccessExpression(inner.parent.expression) && SYNC_CALLS.has(inner.parent.expression.name.text);
    // Outside `computed`: only when nothing in the function can change the state on the way.
    const text = node.body!.getText(this.file);
    const safe = !(ts.isArrowFunction(node) && node.modifiers) && ![...this.bindings].some(([name, one]) => one.kind === "field" && new RegExp(`(?<![.\\w])${name}\\(`).test(text)) && !/\bemit\(/.test(text);
    for (const [, name] of text.matchAll(/(\w+)\.value\s*(?:[-+*/|&?]{0,2}=(?!=)|\+\+|--)/g)) written.add(name);
    const parentCall = ts.isCallExpression(node.parent) && ts.isIdentifier(node.parent.expression) ? node.parent.expression.text : "";
    const visit = (inner: ts.Node) => {
      if (isFunctionLike(inner) && inner !== node && !sync(inner)) return;
      if (ts.isIdentifier(inner) && !this.hoisted.some((names) => names.has(inner.text))) {
        const binding = this.bindingOf(inner);
        if (binding?.kind === "input" || binding?.kind === "derived" || (binding?.kind === "signal" && (parentCall === "computed" || safe) && this.mode === "script" && ts.isPropertyAccessExpression(inner.parent) && inner.parent.name.text === "value")) {
          counts.set(inner.text, (counts.get(inner.text) ?? 0) + 1);
          if (binding.kind !== "derived" && binding.loose) loose.add(inner.text);
        }
      }
      ts.forEachChild(inner, visit);
    };
    visit(node.body!);
    for (const name of written) counts.delete(name);
    const names = new Set([...counts].filter(([name, count]) => count > 1 && loose.has(name) && !written.has(name)).map(([name]) => name));
    if (!names.size) return undefined;
    const lines = [...names].map((name) => `const ${name} = ${this.read(name, this.bindings.get(name)!)};`);
    this.hoisted.push(names);
    let body: string;
    if (ts.isBlock(node.body!)) body = this.print(node.body!).replace(/^\{/, `{\n${lines.join("\n")}`);
    else body = `{\n${lines.join("\n")}\nreturn ${this.print(node.body!)};\n}`;
    this.hoisted.pop();
    const head = this.file.text.slice(node.getStart(this.file), node.body!.getStart(this.file));
    // The head may hold types to translate.
    const params = node.parameters.map((one) => this.print(one)).join(", ");
    if (ts.isArrowFunction(node)) return `${node.modifiers ? "async " : ""}${node.typeParameters ? `<${this.many(node.typeParameters)}>` : ""}(${params})${node.type ? `: ${this.print(node.type)}` : ""} => ${body}`;
    if (ts.isFunctionDeclaration(node)) return `${head.replace(/\([\s\S]*$/, "")}(${params})${node.type ? `: ${this.print(node.type)}` : ""} ${body}`;
    return head + body;
  }

  private call(node: ts.CallExpression): string | undefined {
    const callee = node.expression;
    const [first, second] = node.arguments;
    const text = ts.isIdentifier(callee) ? callee.text : "";
    const core = (name: string) => this.module.use("@angular/core", name);
    const reactive = (name: string) => this.module.use("@/lib/reactive", name);
    const types = node.typeArguments ? `<${this.many(node.typeArguments)}>` : "";
    if (text && ts.isIdentifier(callee) && !isShadowed(callee)) {
      if (this.bindings.get(text)?.kind === "emit") return this.component!.emitCall(this, node);
      if (this.bindings.get(text)?.kind === "dropped") return "undefined";
      if (this.bindings.get(text)?.kind === "updater") return `${this.self((this.bindings.get(text) as { name: string }).name)}.set(${this.many(node.arguments)})`;
      if ((text === "ref" || text === "shallowRef") && !first && node.typeArguments) return `${core("signal")}<${this.many(node.typeArguments)} | undefined>(undefined)`;
      if (text === "ref" || text === "shallowRef") return `${core("signal")}${types}(${first ? this.many(node.arguments) : "undefined"})`;
      if (text === "computed") return `${core("computed")}${types}(${this.many(node.arguments)})`;
      if (text === "readonly") return this.print(first);
      if (text === "useId") return `${reactive("uid")}()`;
      if (text === "useExternal") return `${reactive("external")}${types}(${this.many(node.arguments)})`;
      if (text === "watchPostEffect" || text === "watchEffect") return `${core(text === "watchEffect" ? "effect" : "afterRenderEffect")}(${this.print(first)})`;
      if (text === "onMounted") return `${core("afterNextRender")}(${this.print(first)})`;
      if (text === "onUpdated") return `${core("afterEveryRender")}(${this.print(first)})`;
      if (text === "onBeforeUnmount" || text === "onUnmounted" || text === "onScopeDispose") return `${core("inject")}(${core("DestroyRef")}).onDestroy(${this.print(first)})`;
      if (text === "nextTick") return first ? `void ${reactive("tick")}().then(${this.print(first)})` : `${reactive("tick")}()`;
      if (text === "toValue") return ts.isIdentifier(first) ? `${this.print(first)}()` : `${this.print(first)}()`;
      if (text === "inject") {
        core("inject");
        if (!second) return `inject${types}(${this.print(first)})`;
        const fallback = this.print(second);
        return `(inject${types}(${this.print(first)}, { optional: true })${/^(null|undefined)$/.test(fallback) ? "" : ` ?? ${fallback}`})`;
      }
      if (text === "slotText") return `${this.module.use("@/lib/render", "textOf")}(${this.component!.childrenRef(this.target)})`;
      if (text === "isFilled") return `${this.module.use("@/lib/render", "filled")}(${this.component!.childrenRef(this.target)})`;
      if (text === "watch") {
        const source = ts.isArrowFunction(first) || ts.isFunctionExpression(first) ? this.print(first) : ts.isArrayLiteralExpression(first)
          ? `() => [${first.elements.map((one) => (ts.isArrowFunction(one) ? `(${this.print(one)})()` : `${this.print(one)}()`)).join(", ")}] as const`
          : this.print(first);
        const option = node.arguments[2]?.getText(this.file) ?? "";
        const immediate = /immediate: true/.test(option);
        return `${reactive("watch")}(${source}, ${this.print(second)}${immediate ? ", true" : ""})`;
      }
      if (text === "h") return this.vnode(node);
    }
    return undefined;
  }

  /** `h()` in data becomes data. */
  private vnode(node: ts.CallExpression): string {
    const [type, props, children] = node.arguments;
    if (ts.isIdentifier(type) && ICON.test(type.text)) {
      const name = props && /class:\s*("[^"]*")/.exec(props.getText(this.file))?.[1];
      return `{ icon: ${this.print(type)}${name ? `, class: ${name}` : ""} }`;
    }
    if (type && ts.isStringLiteral(type) && type.text === "span" && props && children) {
      const name = /^\{\s*class:\s*(["'][^"']*["'])\s*\}$/.exec(props.getText(this.file))?.[1];
      const inner = ts.isArrayLiteralExpression(children) && children.elements.length === 1 ? children.elements[0] : ts.isArrayLiteralExpression(children) ? undefined : children;
      if (name && inner && !ts.isCallExpression(inner)) return `{ text: ${this.print(inner)}, class: ${this.target === "template" ? name.replace(/"/g, "'") : name} }`;
    }
    return `null ${this.module.mark(`h(${[type, props, children].filter(Boolean).map((one) => one.getText(this.file)).join(", ")})`)}`;
  }

  private templateOnly(node: ts.Node): string | undefined {
    if (ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) {
      const inner = this.print(node.expression);
      return node.type.getText(this.file) === "const" ? inner : /^\$event\b/.test(inner) || /^\(?\$event/.test(inner) ? `$any(${inner})` : `$any(${inner})`;
    }
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return single(node.text);
    if (ts.isTemplateExpression(node)) {
      const parts = [node.head.text ? single(node.head.text) : "''"];
      for (const span of node.templateSpans) {
        const value = this.print(span.expression);
        parts.push(/^[\w.$()]+$/.test(value) ? value : `(${value})`);
        if (span.literal.text) parts.push(single(span.literal.text));
      }
      const text = parts[0] === "''" && parts[1] && /^'/.test(parts[2] ?? "") ? parts.slice(1).join(" + ") : parts.join(" + ");
      return ts.isPropertyAssignment(node.parent) || ts.isConditionalExpression(node.parent) || ts.isCallExpression(node.parent) || ts.isArrowFunction(node.parent) || !node.parent || ts.isParenthesizedExpression(node.parent) || ts.isExpressionStatement(node.parent) ? text : `(${text})`;
    }
    if (ts.isArrowFunction(node) && ts.isBlock(node.body)) return this.component!.lift(this, node, "run");
    if (ts.isArrowFunction(node) && node.parameters.some((one) => !ts.isIdentifier(one.name))) return this.component!.lift(this, node, "from");
    if (ts.isArrowFunction(node)) {
      const names = new Set(node.parameters.map((one) => one.name.getText(this.file)));
      this.component!.locals.push(names);
      const out = `(${[...names].join(", ")}) => ${this.print(node.body)}`;
      this.component!.locals.pop();
      return out;
    }
    if (ts.isNewExpression(node) || ts.isRegularExpressionLiteral(node)) return this.component!.lift(this, node, "value");
    return undefined;
  }
}

const unwrap = (node: ts.Expression): ts.Expression =>
  ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isNonNullExpression(node) || ts.isSatisfiesExpression(node) ? unwrap(node.expression) : node;

class Component {
  bindings = new Map<string, Binding>();
  /** Lines of the class, in the order of the source. */
  fields: string[] = [];
  setup: string[] = [];
  /** Module level code of the script: types, constants. */
  outside: string[] = [];
  exposed = new Set<string>();
  members = new Set<string>();
  lets = new Set<string>();
  locals: Set<string>[] = [];
  used = new Set<string>();
  /** Components of this file that the template uses. */
  needs = new Set<string>();
  host: [string, string][] = [];
  providers: string[] = [];
  doc = "";
  attrs = false;
  refs = new Map<string, boolean>();
  slotsAsTemplate = false;
  writer: Writer;
  info: Info;
  props: Prop[] = [];
  extra: string[] = [];
  file: ts.SourceFile;
  imported = new Map<string, { folder: string; name: string }>();
  modelIs: string;
  contentNames = new Set<string>();

  constructor(public path: string, public module: Module, shared: Map<string, Binding>) {
    this.info = infos.get(`${folderOf(path)}/${basename(path, ".vue")}`)!;
    this.file = program.getSourceFile(`${path}.ts`)!;
    this.modelIs = modelName(folderOf(path), basename(path, ".vue"));
    for (const [name, binding] of shared) this.bindings.set(name, binding);
    this.writer = new Writer(module, this.bindings, this);
    this.writer.file = this.file;
  }
  get isBlock() {
    return this.module.folder === "blocks";
  }
  propName(name: string) {
    return name === "class" ? "userClass" : name === "modelValue" ? this.modelIs : (this.info.inputs.get(name) ?? name);
  }
  expose(name: string) {
    this.exposed.add(name);
    return name;
  }
  free(name: string) {
    let out = name;
    for (let i = 2; this.members.has(out); i++) out = `${name}${i}`;
    this.members.add(out);
    return out;
  }
  childrenRef(target: "class" | "template") {
    this.slotsAsTemplate = true;
    if (target === "template") return "children";
    if (!this.members.has("children")) {
      this.members.add("children");
      this.module.use("@angular/core", "viewChild");
      this.module.use("@angular/core", "type TemplateRef", "TemplateRef");
      this.extra.push(`private readonly children = viewChild.required<TemplateRef<unknown>>("children");`);
    }
    return "this.children()";
  }
  slotRead(name: string, target: "class" | "template" = "template") {
    if (target === "class") {
      if (name === "default") return `${this.module.use("@/lib/render", "filled")}(${this.childrenRef("class")})`;
      return `this.${this.info.slots.get(name) ?? camel(name)}()`;
    }
    if (name === "default") {
      this.slotsAsTemplate = true;
      return `${this.expose(this.module.use("@/lib/render", "filled"))}(children)`;
    }
    const input = this.info.slots.get(name) ?? camel(name);
    return this.lets.has(input) ? input : `${input}()`;
  }

  emitCall(writer: Writer, node: ts.CallExpression): string {
    const [event, ...args] = node.arguments;
    if (!ts.isStringLiteral(event)) return this.module.mark(node.getText(writer.file));
    const [, updated] = /^update:(.*)$/.exec(event.text) ?? [];
    if (updated) {
      const name = updated === "modelValue" ? this.modelIs : updated;
      return `${writer.self(name)}.set(${writer.many(args)})`;
    }
    const output = this.info.outputs.get(camel(event.text)) ?? { name: camel(event.text) };
    const value = output.fields ? `{ ${output.fields.map((field, i) => (args[i] ? this.pair(field, writer.print(args[i])) : "")).filter(Boolean).join(", ")} }` : writer.many(args);
    return `${writer.self(output.name)}.emit(${value})`;
  }
  private pair(name: string, value: string) {
    return name === value ? name : `${name}: ${value}`;
  }

  /** A function for what a template cannot say. Names of the template become its parameters. */
  lift(writer: Writer, node: ts.Node, hint: string): string {
    const free = new Set<string>();
    const visit = (inner: ts.Node) => {
      if (ts.isIdentifier(inner) && !isName(inner) && (this.locals.some((names) => names.has(inner.text)) || inner.text === "$event") && !isShadowed(inner, node.parent)) free.add(inner.text);
      ts.forEachChild(inner, visit);
    };
    visit(node);
    const { target } = writer;
    const hidden = new Map<string, Binding>();
    for (const name of free) {
      const binding = this.bindings.get(name);
      if (!binding) continue;
      hidden.set(name, binding);
      this.bindings.delete(name);
    }
    writer.target = "class";
    const text = writer.print(node);
    writer.target = target;
    for (const [name, binding] of hidden) this.bindings.set(name, binding);
    const name = this.free(hint);
    if (free.size && ts.isArrowFunction(node)) {
      const own = node.parameters.map((one) => one.name.getText(writer.file));
      const typed = node.parameters.map((one) => (one.type ? one.getText(writer.file) : `${one.getText(writer.file)}: any`));
      const at = text.indexOf("=>", this.headLength(text)) + 2;
      const inside = text.slice(at).trim().replace(/\$event/g, "event");
      this.extra.push(`protected ${node.modifiers ? "async " : ""}${name}(${[...typed, ...[...free].map((one) => (one === "$event" ? "event: Event" : `${one}: any`))].join(", ")}) ${inside.startsWith("{") ? inside : `{\nreturn ${inside};\n}`}`);
      const args = own.map((one, i) => (/^\w+$/.test(one) ? one : `value${i}`));
      return `(${args.join(", ")}) => ${name}(${[...args, ...free].join(", ")})`;
    }
    const params = [...free].map((one) => (one === "$event" ? "event: Event" : `${one}: any`));
    const body = text.replace(/\$event/g, "event");
    if (!params.length && ts.isArrowFunction(node)) this.extra.push(`protected readonly ${name} = ${body};`);
    else this.extra.push(`protected ${name}(${params.join(", ")}) {\nreturn ${body};\n}`);
    if (!params.length && ts.isArrowFunction(node)) return name;
    return `${name}(${[...free].join(", ")})`;
  }

  // ---------------------------------------------------------------- script

  script() {
    const { file, module, writer } = this;
    const { statements } = file;
    const text = file.text;
    const destructured = new Map<string, { local: string; initial?: ts.Expression }>();
    const instance = new Set<string>();
    let controlled: { local: string; prop: string; initial?: ts.Expression; type?: string } | undefined;

    // 1. imports
    for (const statement of statements) {
      if (!ts.isImportDeclaration(statement)) continue;
      const from = (statement.moduleSpecifier as ts.StringLiteral).text;
      const clause = statement.importClause;
      if (clause?.name && from.endsWith(".vue")) {
        const name = basename(from, ".vue");
        this.imported.set(clause.name.text, { folder: from.includes("/ui/") ? basename(dirname(from)) : this.module.folder, name });
      }
      const bindings = clause?.namedBindings;
      if (!bindings || !ts.isNamedImports(bindings)) continue;
      for (const one of bindings.elements) {
        const name = (one.propertyName ?? one.name).text;
        const as = one.name.text;
        const isType = one.isTypeOnly || clause?.isTypeOnly;
        this.importOne(from, name, as, Boolean(isType));
      }
    }

    // 2. props and emits
    const call = callNamed(file, "defineProps");
    this.props = membersOf(call?.typeArguments?.[0], file);
    const holder = call && ts.isVariableDeclaration(call.parent) ? call.parent : call && ts.isCallExpression(call.parent) && ts.isVariableDeclaration(call.parent.parent) ? call.parent.parent : undefined;
    if (holder && ts.isIdentifier(holder.name)) this.bindings.set(holder.name.text, { kind: "props" });
    if (holder && ts.isObjectBindingPattern(holder.name))
      for (const one of holder.name.elements) {
        const prop = one.propertyName ? (ts.isStringLiteral(one.propertyName) ? one.propertyName.text : one.propertyName.getText(file)) : (one.name as ts.Identifier).text;
        destructured.set(prop, { local: (one.name as ts.Identifier).text, initial: one.initializer });
      }
    // `useControlled(() => value, default, emit)`: a `model` does all of that.
    const control = callNamed(file, "useControlled");
    if (control && ts.isVariableDeclaration(control.parent) && ts.isIdentifier(control.parent.name)) {
      const source = /\(\) => (?:props\.)?(\w+)/.exec(control.arguments[0].getText(file))?.[1] ?? "";
      const prop = [...destructured].find(([, one]) => one.local === source)?.[0] ?? source;
      let initial: ts.Expression | undefined = control.arguments[1];
      if (initial && ts.isIdentifier(initial)) {
        const other = [...destructured].find(([, one]) => one.local === (initial as ts.Identifier).text);
        if (other) initial = other[1].initial;
      }
      controlled = { local: control.parent.name.text, prop, initial, type: control.typeArguments?.[0]?.getText(file) };
      if (/emit\([^)]*\)[\s\S]*;/.test(control.arguments[2]?.getText(file) ?? "")) module.mark(`more happens when the value changes: ${control.arguments[2].getText(file)}`);
    }
    const emits = emitsOf(file);
    for (const prop of [...this.props]) {
      const updated = /^onUpdate:?(.*)$/.exec(prop.name)?.[1];
      if (!updated) continue;
      const own = lowerFirst(updated);
      if (!emits.some((one) => one.name === `update:${own}`)) emits.push({ name: `update:${own}`, args: [{ name: "value", type: "unknown" }], doc: "" });
      this.bindings.set(destructured.get(prop.name)?.local ?? prop.name, { kind: "updater", name: this.propName(own) });
      this.props = this.props.filter((one) => one !== prop);
    }
    const emitCall = callNamed(file, "defineEmits");
    if (emitCall && ts.isVariableDeclaration(emitCall.parent)) this.bindings.set((emitCall.parent.name as ts.Identifier).text, { kind: "emit" });

    const drop = new Set<string>(["asChild", "as"]);
    for (const prop of this.props) {
      const { name } = prop;
      const local = destructured.get(name)?.local ?? name;
      if (this.state && name === "open") {
        drop.add(name);
        continue;
      }
      if (sfc(this.path).template[0]?.tag === "ChartFrame" && ["title", "description", "showTable"].includes(name)) {
        this.bindings.set(local, { kind: "input", name, loose: false });
        drop.add(name);
        continue;
      }
      if (name === "class") {
        this.bindings.set(local, { kind: "class" });
        continue;
      }
      if (isPageHandler(prop)) {
        this.bindings.set(local, { kind: "dropped" });
        drop.add(name);
        continue;
      }
      if (drop.has(name)) continue;
      const isDefault = /^default[A-Z]/.test(name);
      const base = name === "defaultValue" ? "modelValue" : isDefault ? lowerFirst(name.slice(7)) : "";
      if (isDefault && this.props.some((one) => one.name === base)) {
        drop.add(name);
        this.bindings.set(local, { kind: "input", name: this.propName(name), loose: true });
        continue;
      }
      const loose = prop.optional && !destructured.get(name)?.initial && prop.type !== "boolean";
      this.bindings.set(local, { kind: "input", name: this.propName(name), loose: loose || /\|/.test(prop.type) });
    }
    if (controlled) this.bindings.set(controlled.local, { kind: "signal", name: this.propName(controlled.prop), loose: false });

    for (const prop of this.props) this.members.add(this.propName(prop.name));
    for (const { name } of this.info.outputs.values()) this.members.add(name);
    for (const name of this.info.slots.values()) this.members.add(name);
    if (this.info.inner || /inheritAttrs: false/.test(text)) for (const name of ["id", "name", "placeholder", "autocomplete", "inputmode", "autofocus", "required", "readonly", "rows", "ariaLabel", "ariaLabelledby", "ariaDescribedby", "ariaInvalid", "forwarded"]) this.members.add(name);

    // 3. what lives in the component and what does not
    const reads = (node: ts.Node): boolean => {
      let found = false;
      const visit = (inner: ts.Node) => {
        if (found) return;
        if (ts.isIdentifier(inner) && !isName(inner) && !isShadowed(inner, node.parent)) {
          const binding = this.bindings.get(inner.text);
          if ((binding && binding.kind !== "module") || instance.has(inner.text)) found = true;
          if (/^(use[A-Z]\w*|ref|shallowRef|computed|inject|provide|watch\w*|on(Mounted|BeforeUnmount|Unmounted|Updated))$/.test(inner.text)) found = true;
        }
        ts.forEachChild(inner, visit);
      };
      visit(node);
      return found;
    };
    const readsInput = (node: ts.Node): boolean => {
      let found = false;
      const visit = (inner: ts.Node) => {
        if (found || isFunctionLike(inner)) return;
        if (ts.isIdentifier(inner) && !isName(inner)) {
          const kind = this.bindings.get(inner.text)?.kind;
          if (kind === "input" || kind === "props" || kind === "derived") found = true;
        }
        ts.forEachChild(inner, visit);
      };
      visit(node);
      return found;
    };
    for (let again = true; again; ) {
      again = false;
      for (const statement of statements) {
        const names = ts.isVariableStatement(statement) ? statement.declarationList.declarations.flatMap((one) => namesIn(one.name)) : ts.isFunctionDeclaration(statement) ? [statement.name!.text] : [];
        if (!names.length || names.every((name) => instance.has(name) || this.bindings.has(name))) continue;
        const isLet = ts.isVariableStatement(statement) && !(statement.declarationList.flags & ts.NodeFlags.Const);
        if (isLet || reads(statement)) {
          for (const name of names) instance.add(name);
          again = true;
        }
      }
    }

    // 4. bindings of the script
    const calledOnly = (name: string) => {
      let only = true;
      const check = (node: ts.Node) => {
        if (ts.isIdentifier(node) && node.text === name && !isName(node) && !ts.isFunctionDeclaration(node.parent)) if (!(ts.isCallExpression(node.parent) && node.parent.expression === node)) only = false;
        ts.forEachChild(node, check);
      };
      check(file);
      return only;
    };
    const rootRef = (() => {
      const root = sfc(this.path).template[0];
      const ref = root?.props.find((prop) => (prop.type as number) !== DIRECTIVE && prop.name === "ref") as AttributeNode | undefined;
      return sfc(this.path).template.length === 1 && !this.isBlock ? ref?.value?.content : undefined;
    })();
    type Plan = { statement: ts.Statement; declaration?: ts.VariableDeclaration };
    const plan: Plan[] = [];
    const generics = (sfc(this.path).generic ?? "").split(/,(?![^<{(]*[>})])/).map((one) => one.trim().split(" ")[0]);
    for (const statement of statements) {
      if (ts.isTypeAliasDeclaration(statement) && generics.includes(statement.name.text)) continue;
      if (ts.isImportDeclaration(statement) || ts.isExportAssignment(statement)) continue;
      if (ts.isVariableStatement(statement)) for (const declaration of statement.declarationList.declarations) plan.push({ statement, declaration });
      else plan.push({ statement });
    }
    const outsideNodes: ts.Statement[] = [];
    const dropped = new Set<string>();
    for (const { statement, declaration } of plan) {
      if (declaration && ts.isIdentifier(declaration.name)) {
        const name = declaration.name.text;
        if (this.bindings.has(name) && this.bindings.get(name)!.kind !== "module") {
          if (/^\w+\.open$/.test((this.bindings.get(name) as { name?: string }).name ?? "")) dropped.add(name);
          continue;
        }
        if (!instance.has(name)) {
          this.bindings.set(name, { kind: "module", name });
          continue;
        }
        const initial = declaration.initializer && unwrap(declaration.initializer);
        const callee = initial && ts.isCallExpression(initial) && ts.isIdentifier(initial.expression) ? initial.expression.text : "";
        const member = this.members.has(name) ? this.free(`${name}Now`) : this.free(name);
        if (callee === "useTemplateRef" && (initial as ts.CallExpression).arguments[0] && (initial as ts.CallExpression).arguments[0].getText(file).slice(1, -1) === rootRef) this.bindings.set(name, { kind: "host", name: member });
        else if (callee === "useSlots") this.bindings.set(name, { kind: "slots" });
        else if (initial && isRef(declaration.name)) this.bindings.set(name, { kind: "signal", name: member, loose: canBeEmpty(declaration.name) });
        else if (initial && !isFunctionLike(initial) && readsInput(initial) && !callee.startsWith("use") && callee !== "inject") this.bindings.set(name, { kind: "derived", name: member });
        else this.bindings.set(name, { kind: "field", name: member });
      } else if (declaration && !callNamedIn(declaration, "defineProps")) {
        const names = namesIn(declaration.name);
        if (!names.some((name) => instance.has(name))) {
          for (const name of names) this.bindings.set(name, { kind: "module", name });
          continue;
        }
        const callee = declaration.initializer && ts.isCallExpression(declaration.initializer) ? declaration.initializer.expression.getText(file).replace(/^use/, "") : "parts";
        const holderName = this.free(lowerFirst(callee));
        (declaration as { holder?: string }).holder = holderName;
        if (ts.isObjectBindingPattern(declaration.name))
          for (const one of declaration.name.elements) {
            const local = one.name as ts.Identifier;
            this.bindings.set(local.text, { kind: "member", path: `${holderName}.${one.propertyName?.getText(file) ?? local.text}`, signal: isRef(local), loose: false });
          }
        else module.mark(declaration.getText(file));
      } else if (ts.isFunctionDeclaration(statement)) {
        const name = statement.name!.text;
        if (instance.has(name)) this.bindings.set(name, { kind: "field", name: this.free(this.members.has(name) ? `${name}Now` : name) });
        else this.bindings.set(name, { kind: "module", name });
      }
    }

    // 5. the inputs
    const comment = (node: ts.Node) => text.slice(node.getFullStart(), node.getStart(file)).trim();
    for (const prop of this.props) {
      if (drop.has(prop.name)) continue;
      if (prop.name === "class") {
        module.use("@angular/core", "input");
        this.extra.unshift(`readonly userClass = input("", { alias: "class" });`);
        continue;
      }
      const name = this.propName(prop.name);
      this.members.add(name);
      const initial = controlled?.prop === prop.name ? controlled.initial : destructured.get(prop.name)?.initial;
      const isModel = emits.some((one) => one.name === `update:${prop.name}`);
      const isSlot = this.info.slots.has(prop.name) || this.info.slots.has(kebab(prop.name));
      let type = prop.node ? writer.print(prop.node).replace(/\bHTMLAttributes\["class"\]/g, "string") : "unknown";
      if (prop.node && prop.node.getSourceFile() !== file) type = prop.node.getText();
      if (isSlot) {
        type = module.use("@/lib/render", "type Content", "Content");
        this.contentNames.add(name);
      }
      const start = initial ? this.asDefault(initial) : undefined;
      if (/\(.*\) =>/.test(type) && prop.optional && !initial) type = `(${type}) | undefined`;
      const kind = module.use("@angular/core", isModel ? "model" : "input");
      let line: string;
      const bool = prop.type === "boolean";
      if (bool && !isModel) line = `input(${start ?? "false"}, { transform: ${module.use("@angular/core", "booleanAttribute")} })`;
      else if (bool) line = `${kind}${start === undefined && initial === undefined && !controlled ? "(false)" : `(${start ?? "false"})`}`;
      else if (prop.type === "number" && !isModel && start !== undefined) line = `input(${start}, { transform: ${module.use("@angular/core", "numberAttribute")} })`;
      else if (start !== undefined) {
        if (!/^(string|number|boolean)$/.test(type) || !/^("|\d|true|false)/.test(start)) line = `${kind}<${type}${start === "undefined" ? " | undefined" : ""}>(${start})`;
        else line = `${kind}(${start})`;
      } else if (prop.optional) line = `${kind}<${type}>()`;
      else line = `${kind}.required<${type}>()`;
      this.fields.push(`${prop.doc ? `${prop.doc}\n` : ""}readonly ${name} = ${line};`);
    }
    for (const [slot, name] of this.info.slots) {
      if (this.props.some((prop) => prop.name === name) || slot === "default") continue;
      module.use("@angular/core", "input");
      const type = module.use("@/lib/render", "type Content", "Content");
      this.members.add(name);
      this.contentNames.add(name);
      this.fields.push(`readonly ${name} = input<${type}>();`);
    }
    for (const one of emits) {
      const [, updated] = /^update:(.*)$/.exec(one.name) ?? [];
      if (updated) {
        if (this.state && updated === "open") continue;
        if (!this.props.some((prop) => prop.name === updated)) {
          module.use("@angular/core", "model");
          this.fields.push(`readonly ${this.propName(updated)} = model<${one.args[0]?.type ?? "unknown"}>();`);
        }
        continue;
      }
      const output = this.info.outputs.get(camel(one.name))!;
      module.use("@angular/core", "output");
      const type = one.args.length > 1 ? `{ ${one.args.map((arg) => `${arg.name}: ${arg.type}`).join("; ")} }` : (one.args[0]?.type ?? "void");
      this.fields.push(`${one.doc ? `${one.doc}\n` : ""}readonly ${output.name} = output<${type}>();`);
    }

    // 6. the rest, in order
    const done = new Set<ts.Statement>();
    for (const { statement, declaration } of plan) {
      const lead = comment(statement);
      const isMacro = /\bdefine(Props|Emits|Options|Slots|Expose)\b/.test(statement.getText(file)) || (ts.isInterfaceDeclaration(statement) && statement.name.text === "Props") || (ts.isTypeAliasDeclaration(statement) && statement.name.text === "Props");
      if (isMacro) {
        const found = /\/\*\*[\s\S]*?\*\//.exec(lead)?.[0];
        if (found && !this.doc) this.doc = found;
        if (/defineExpose/.test(statement.getText(file))) module.mark(statement.getText(file));
        continue;
      }
      const alone = /(\/\*\*(?:(?!\*\/)[\s\S])*\*\/)\s*?\n\s*?\n/.exec(`${text.slice(statement.getFullStart(), statement.getStart(file))}`)?.[1];
      if (alone && !this.doc && !done.has(statement)) this.doc = alone;
      const blocks = (lead.match(/\/\*\*[\s\S]*?\*\/|\/\/.*/g) ?? []).filter((one) => one !== alone);
      const note = (declaration ? blocks.slice(-1) : blocks).join("\n");
      const put = (line: string) => this.fields.push(`${note && !done.has(statement) ? `${note}\n` : ""}${line}`);

      if (ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement)) this.outside.push(`${lead && lead !== alone ? `${lead.replace(alone ?? "\0", "").trim()}\n` : ""}${writer.print(statement)}`);
      else if (declaration) {
        const names = namesIn(declaration.name);
        const { initializer } = declaration;
        if (controlled?.local === names[0] || dropped.has(names[0])) continue;
        if (!names.some((name) => instance.has(name))) {
          if (!done.has(statement)) this.outside.push(`${lead && lead !== alone ? `${lead.replace(alone ?? "\0", "").trim()}\n` : ""}${writer.print(statement)}`);
          done.add(statement);
          continue;
        }
        const path = (declaration as { holder?: string }).holder;
        if (path) put(`private readonly ${path} = ${writer.print(initializer!)};`);
        else if (controlled?.local === names[0]) {
          /* the model */
        } else {
          const binding = this.bindings.get(names[0])!;
          const initial = initializer && unwrap(initializer);
          const isLet = !((statement as ts.VariableStatement).declarationList.flags & ts.NodeFlags.Const);
          const type = declaration.type ? `: ${writer.print(declaration.type)}` : "";
          if (binding.kind === "host") {
            module.use("@/lib/reactive", "hostElement");
            put(`private readonly ${binding.name} = hostElement${(initial as ts.CallExpression).typeArguments ? `<${writer.many((initial as ts.CallExpression).typeArguments!)}>` : ""}();`);
          } else if (initial && ts.isCallExpression(initial) && initial.expression.getText(file) === "useTemplateRef") {
            const ref = initial.arguments[0].getText(file).slice(1, -1);
            this.refs.set(ref, true);
            module.use("@angular/core", "viewChild");
            module.use("@angular/core", "ElementRef");
            module.use("@/lib/reactive", "elementOf");
            const kind = initial.typeArguments ? writer.many(initial.typeArguments) : "HTMLElement";
            const member = (binding as { name: string }).name;
            put(`private readonly ${member}Ref = viewChild<unknown, ElementRef<${kind}>>("${ref}Ref", { read: ElementRef });\nprotected readonly ${member} = elementOf(this.${member}Ref);`);
          } else if (binding.kind === "slots") {
            /* read through the template */
          } else if (binding.kind === "derived") {
            module.use("@angular/core", "computed");
            put(`protected readonly ${binding.name} = computed${declaration.type ? `<${writer.print(declaration.type)}>` : ""}(() => ${this.asBody(initial!)});`);
          } else if (initial && isFunctionLike(initial)) {
            const { name } = binding as { name: string };
            const printed = writer.print(initial);
            if (calledOnly(names[0]) && this.calledInTemplate(names[0]) && ts.isArrowFunction(initial)) put(this.asMethod(name, initial, printed));
            else put(`protected readonly ${name}${type} = ${printed};`);
          } else if (binding.kind === "signal" && initial && ts.isCallExpression(initial) && /^(ref|shallowRef)$/.test(initial.expression.getText(file)) && initial.arguments[0] && readsInput(initial.arguments[0])) {
            module.use("@angular/core", "linkedSignal");
            put(`protected readonly ${binding.name} = linkedSignal${initial.typeArguments ? `<${writer.many(initial.typeArguments)}>` : ""}(() => ${this.asBody(initial.arguments[0])});`);
          } else {
            const { name } = binding as { name: string };
            put(`${isLet ? "private" : "protected readonly"} ${name}${type || (isLet && !initializer ? ": any" : "")}${initializer ? ` = ${writer.print(initializer)}` : ""};`);
          }
        }
        done.add(statement);
      } else if (ts.isFunctionDeclaration(statement)) {
        const name = statement.name!.text;
        if (!instance.has(name)) this.outside.push(`${lead && lead !== alone ? `${lead.replace(alone ?? "\0", "").trim()}\n` : ""}${writer.print(statement)}`);
        else if (calledOnly(name) && this.calledInTemplate(name)) put(`protected ${writer.print(statement).replace(/^(async )?function\s*\*?\s*\w+/, `$1${(this.bindings.get(name) as { name: string }).name}`)}`);
        else {
          const printed = writer.print(statement).replace(/^(async )?function\s*\w+/, "$1");
          const at = printed.indexOf("{", this.headLength(printed));
          put(`protected readonly ${(this.bindings.get(name) as { name: string }).name} = ${printed.slice(0, at)}=> ${printed.slice(at)};`);
        }
      } else if (ts.isExpressionStatement(statement)) {
        const { expression } = statement;
        if (ts.isCallExpression(expression) && expression.expression.getText(file) === "provide") {
          const [key, value] = expression.arguments;
          const own = ts.isIdentifier(value) && this.bindings.has(value.text) ? writer.print(value).replace(/^this\./, "") : this.free("shared");
          if (own.startsWith("shared")) put(`readonly ${own} = ${writer.print(value)};`);
          else this.fields = this.fields.map((field) => field.replace(new RegExp(`(protected|private) (readonly )?(${own})\\b(?= =|:|\\()`), "readonly $3"));
          module.use("@angular/core", "inject");
          this.providers.push(`{ provide: ${key.getText(file)}, useFactory: () => inject(${this.info.cls}).${own.replace(/\(\)$/, "")} }`);
        } else this.setup.push(`${lead ? `${lead}\n` : ""}${writer.print(statement)}`);
      } else {
        outsideNodes.push(statement);
        this.setup.push(module.mark(statement.getText(file)));
      }
    }
    if (!this.doc) {
      const loose = /^\s*(?:import[^;]*;\s*)*(\/\*\*(?:(?!\*\/)[\s\S])*\*\/)\s*\n\s*\n/.exec(text)?.[1];
      if (loose) this.doc = loose;
    }
  }
  private headLength(text: string) {
    let depth = 0;
    for (let i = 0; i < text.length; i++) {
      if (text[i] === "(") depth++;
      if (text[i] === ")" && --depth === 0) return i;
    }
    return 0;
  }
  private asBody(node: ts.Expression) {
    const text = this.writer.print(node);
    return ts.isObjectLiteralExpression(node) ? `(${text})` : text;
  }
  private asDefault(node: ts.Expression): string {
    const factory = ts.isArrowFunction(node) && node.parameters.length === 0 && !ts.isBlock(node.body) && (ts.isParenthesizedExpression(node.body) || ts.isArrayLiteralExpression(node.body));
    return this.writer.print(factory ? unwrap((node as ts.ArrowFunction).body as ts.Expression) : node);
  }
  private asMethod(name: string, node: ts.ArrowFunction, printed: string) {
    const arrow = printed.indexOf("=>", this.headLength(printed));
    const head = printed.slice(0, arrow).trim();
    const body = printed.slice(arrow + 2).trim();
    const isAsync = /^async\b/.test(head);
    const params = head.replace(/^async\s*/, "");
    return `protected ${isAsync ? "async " : ""}${name}${params.startsWith("(") || params.startsWith("<") ? params : `(${params})`} ${ts.isBlock(node.body) || body.startsWith("{\n") ? body : /^(void )?this\.\w+(\.\w+)*\.(emit|set)\(/.test(body) ? `{\n${body};\n}` : `{\nreturn ${body};\n}`}`;
  }
  /** Not passed on as a value in the template. */
  private calledInTemplate(name: string) {
    let only = true;
    const check = (code: string) => {
      if (!new RegExp(`\\b${name}\\b`).test(code)) return;
      const file = ts.createSourceFile("x.ts", `(${code})`, ts.ScriptTarget.Latest, true);
      const visit = (node: ts.Node) => {
        if (ts.isIdentifier(node) && node.text === name && !isName(node) && !(ts.isCallExpression(node.parent) && node.parent.expression === node)) only = false;
        ts.forEachChild(node, visit);
      };
      visit(file);
    };
    eachElement(sfc(this.path).root, (element) => {
      for (const prop of element.props) {
        if ((prop.type as number) !== DIRECTIVE) continue;
        const directive = prop as DirectiveNode;
        if (directive.name === "on" && expOf(directive) === name) continue;
        check(expOf(directive));
      }
    });
    return only;
  }

  private importOne(from: string, name: string, as: string, isType: boolean) {
    const { module } = this;
    if (from === "vue" || from === "reka-ui" || from.endsWith(".vue")) {
      if (from === "reka-ui") this.imported.set(as, { folder: "reka", name });
      return;
    }
    if (from === "@liteds/icons-vue") return;
    const target = from.startsWith("@/components/ui/") ? from.slice(16) : from.startsWith("../") && !this.isBlock ? from.slice(3) : null;
    if (target) {
      if (name === "RenderNode") {
        this.imported.set(as, { folder: "render-node", name });
        return;
      }
      if (infoFor(target, name) && /^[A-Z]/.test(name) && !isType) {
        this.imported.set(as, { folder: target, name });
        return;
      }
      const path = this.isBlock ? `@/components/ui/${target}` : `./${target}`;
      if (name === "useControlled") return;
      if (isType) module.use(path, `type ${name}`, as);
      else {
        this.bindings.set(as, { kind: "module", name: as });
        (this as { late?: [string, string, string][] }).late ??= [];
        (this as unknown as { late: [string, string, string][] }).late.push([path, name, as]);
      }
      return;
    }
    if (from.startsWith("./")) {
      if (!isType) this.bindings.set(as, { kind: "module", name: as });
      if (this.isBlock) module.use(from, isType ? `type ${name}` : name, as);
      return;
    }
    if (from.startsWith("@/lib/") && ["external", "slot-text", "children"].includes(from.slice(6))) return;
    if (!isType) this.bindings.set(as, { kind: "module", name: as });
    module.use(from, isType ? `type ${name}` : name, as);
  }

  // ---------------------------------------------------------------- template

  /** An expression of the template. */
  ex(code: string, where: "template" | "host" = "template"): string {
    const { writer } = this;
    const file = ts.createSourceFile("x.ts", `(${code})`, ts.ScriptTarget.Latest, true);
    const statement = file.statements[0] as ts.ExpressionStatement;
    const before = { file: writer.file, mode: writer.mode, target: writer.target };
    Object.assign(writer, { file, mode: "template", target: "template" });
    const lets = this.lets;
    if (where === "host") this.lets = new Set();
    const out = writer.print((statement.expression as ts.ParenthesizedExpression).expression);
    this.lets = lets;
    Object.assign(writer, before);
    return out;
  }
  quote(code: string) {
    return code.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/\s*\n\s*/g, " ");
  }

  /** A handler: `fn`, `x = 1`, `() => { … }`. */
  handler(code: string, modifiers: string[], hint: string, fields: string[] | undefined, where: "template" | "host", isPage: boolean): string {
    const { writer } = this;
    const file = ts.createSourceFile("x.ts", code, ts.ScriptTarget.Latest, true);
    const before = { file: writer.file, mode: writer.mode, target: writer.target };
    const lets = this.lets;
    if (where === "host") this.lets = new Set();
    Object.assign(writer, { file, mode: "template", target: "template" });
    const event = (count: number) => (fields ? fields.slice(0, count).map((field) => `$event.${field}`).join(", ") : count ? "$event" : "");
    const steps: string[] = [];
    if (modifiers.includes("prevent")) steps.push("$event.preventDefault()");
    if (modifiers.includes("stop")) steps.push("$event.stopPropagation()");
    for (const statement of code.trim() ? file.statements : []) {
      if (!ts.isExpressionStatement(statement)) {
        steps.push(this.lift(writer, statement, hint));
        continue;
      }
      const expression = unwrap(statement.expression);
      if (ts.isIdentifier(expression) || (ts.isPropertyAccessExpression(expression) && !this.isSignalText(expression))) {
        steps.push(`${writer.print(expression)}(${event(this.arity(expression, isPage, fields))})`);
        continue;
      }
      if (ts.isArrowFunction(expression) || ts.isFunctionExpression(expression)) {
        const params = expression.parameters.map((one) => one.name.getText(file));
        const values = fields ?? ["$event"];
        const simple = !ts.isBlock(expression.body) || expression.body.statements.every((one) => ts.isExpressionStatement(one));
        if (simple && expression.parameters.every((one) => ts.isIdentifier(one.name))) {
          const rename = new Map(params.map((name, i) => [name, fields ? `$event.${values[i]}` : "$event"]));
          const parts = ts.isBlock(expression.body) ? expression.body.statements.map((one) => (one as ts.ExpressionStatement).expression) : [expression.body];
          const strip = (part: ts.Node) => {
            const text = part.getText(file);
            const inner = ts.createSourceFile("x.ts", `(${text})`, ts.ScriptTarget.Latest, true);
            const keep = writer.file;
            writer.file = inner;
            this.locals.push(new Set(params));
            const hidden = params.filter((name) => this.bindings.has(name)).map((name) => [name, this.bindings.get(name)!] as const);
            for (const [name] of hidden) this.bindings.delete(name);
            let out = writer.print(((inner.statements[0] as ts.ExpressionStatement).expression as ts.ParenthesizedExpression).expression);
            for (const [name, binding] of hidden) this.bindings.set(name, binding);
            this.locals.pop();
            writer.file = keep;
            for (const [name, value] of rename) out = out.replace(new RegExp(`(?<![\\w.'$])${name}\\b(?!')(?!:)`, "g"), value);
            return this.quiet(out);
          };
          steps.push(...parts.map(strip));
          continue;
        }
        const name = this.free(hint);
        const keep = writer.target;
        const free = [...this.freeLocals(expression)];
        const hidden = free.filter((one) => this.bindings.has(one)).map((one) => [one, this.bindings.get(one)!] as const);
        for (const [one] of hidden) this.bindings.delete(one);
        writer.target = "class";
        const text = writer.print(expression.body);
        const typed = expression.parameters.map((one) => (one.type ? writer.print(one) : `${one.name.getText(file)}: any`));
        writer.target = keep;
        for (const [one, binding] of hidden) this.bindings.set(one, binding);
        this.extra.push(`protected ${expression.modifiers ? "async " : ""}${name}(${[...typed, ...free.map((one) => `${one}: any`)].join(", ")}) ${ts.isBlock(expression.body) ? text : `{\n${text};\n}`}`);
        steps.push(`${name}(${[...params.map((_, i) => (fields ? `$event.${values[i]}` : "$event")), ...free].join(", ")})`);
        continue;
      }
      steps.push(this.quiet(writer.print(statement.expression)));
    }
    this.lets = lets;
    Object.assign(writer, before);
    return steps.join("; ");
  }
  /** A handler that ends in `false` stops the event: `a && b()` would. */
  private quiet(code: string) {
    const file = ts.createSourceFile("x.ts", code, ts.ScriptTarget.Latest, true);
    const expression = file.statements.length === 1 && ts.isExpressionStatement(file.statements[0]) ? unwrap(file.statements[0].expression) : null;
    if (expression && ts.isBinaryExpression(expression) && expression.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) return `${expression.left.getText(file)} ? ${expression.right.getText(file)} : null`;
    return code;
  }
  private isSignalText(node: ts.PropertyAccessExpression) {
    return node.name.text === "value";
  }
  private freeLocals(node: ts.Node) {
    const free = new Set<string>();
    const visit = (inner: ts.Node) => {
      if (ts.isIdentifier(inner) && !isName(inner) && this.locals.some((names) => names.has(inner.text)) && !isShadowed(inner)) free.add(inner.text);
      ts.forEachChild(inner, visit);
    };
    visit(node);
    return free;
  }
  /** How many arguments a function of the script takes. */
  private arity(node: ts.Expression, isPage: boolean, fields?: string[]): number {
    if (ts.isIdentifier(node)) {
      for (const statement of this.file.statements) {
        if (ts.isFunctionDeclaration(statement) && statement.name?.text === node.text) return statement.parameters.length;
        if (ts.isVariableStatement(statement))
          for (const one of statement.declarationList.declarations)
            if (one.name.getText(this.file) === node.text && one.initializer && isFunctionLike(unwrap(one.initializer))) return (unwrap(one.initializer) as ts.ArrowFunction).parameters.length;
      }
    }
    return fields?.length ?? 1;
  }

  template(): { template: string; onlySlot: boolean } {
    const { root, template } = sfc(this.path);
    const elements = template;
    this.decideLets(root);
    if (this.isBlock) return { template: this.children(root), onlySlot: false };
    if (this.state) return this.stateTemplate();
    const [element] = elements;
    const from = this.imported.get(element.tag);
    if (elements.length === 1 && (element.tag === "component" || element.tag === "Wrap" || (from?.folder === "reka" && from.name === "Primitive"))) {
      element.props = element.props.filter((prop) => !["is", "as", "as-child", "asChild"].includes((prop.type as number) === DIRECTIVE ? argOf(prop as DirectiveNode) || prop.name : prop.name));
      const before = element.children.find((node) => (node.type as number) === ELEMENT && (node as ElementNode).tag === "template" && (node as ElementNode).props.some((prop) => (prop.type as number) === DIRECTIVE && argOf(prop as DirectiveNode) === "before")) as ElementNode | undefined;
      if (before) element.children = element.children.flatMap((node) => (node === before ? before.children : [node]));
      element.tag = this.info.tag;
    }
    if (elements.length === 1 && element.tag === "ChartFrame") {
      this.base = this.module.use("./chart-parts", "ChartCard");
      const table = element.props.find((prop) => isBind(prop, "table")) as DirectiveNode;
      const slot = element.props.find((prop) => prop.name === "data-slot") as AttributeNode;
      this.host.push(["data-slot", slot.value!.content]);
      this.module.use("@angular/core", "computed");
      this.module.use("./chart-parts", "chartStart");
      this.module.use("./chart-parts", "chartEnd");
      const before = { mode: this.writer.mode, target: this.writer.target, file: this.writer.file };
      const file = ts.createSourceFile("x.ts", `(${expOf(table)})`, ts.ScriptTarget.Latest, true);
      Object.assign(this.writer, { mode: "template", target: "class", file });
      const text = this.writer.print((file.statements[0] as ts.ExpressionStatement).expression);
      Object.assign(this.writer, before);
      this.extra.push(`protected readonly table = computed(() => ${text});`);
      this.used.add(this.module.use("@/lib/render", "Render"));
      this.wrap = ["chartStart", "chartEnd"];
      return { template: this.children(element.children), onlySlot: false };
    }
    const single = elements.length === 1 && /^[a-z]/.test(element.tag) && !["slot", "template", "component"].includes(element.tag) && !element.props.some((prop) => ["if", "for"].includes(prop.name) && (prop.type as number) === DIRECTIVE);
    if (!single) {
      this.module.mark(`the root of ${this.info.cls}: ${elements.map((one) => one.tag).join(", ")}`);
      return { template: this.children(root), onlySlot: false };
    }
    this.rootHost(element);
    const inner = element.children.filter((node) => (node.type as number) !== COMMENT);
    const slot = inner.length === 1 && (inner[0] as ElementNode).tag === "slot" && !(inner[0] as ElementNode).props.length && !(inner[0] as ElementNode).children.length;
    const text = this.children(element.children);
    return { template: text, onlySlot: slot || (!element.children.length && VOID_TAGS.has(element.tag)) };
  }

  /** Parts of the template that another file holds. */
  wrap?: [string, string];
  base = "";
  state?: { name: string; cls: string; host: ElementNode; trigger?: string; rest: TemplateChildNode[]; test?: DirectiveNode };
  hostDirectives: string[] = [];

  /** `<PopoverRoot><PopoverTrigger as-child><button>…` : the button is the host, the rest goes inside. */
  findState() {
    const { template } = sfc(this.path);
    if (template.length !== 1 || this.isBlock || CONTAINERS.has(this.info.cls)) return;
    const [root] = template;
    if (!STATES.has(root.tag)) return;
    const cls = REKA[root.tag]?.[0] ?? root.tag;
    if (cls === this.info.cls) return;
    const test = root.props.find((prop) => (prop.type as number) === DIRECTIVE && prop.name === "if") as DirectiveNode | undefined;
    let host = root;
    let trigger: string | undefined;
    let rest: TemplateChildNode[] = [];
    if (root.tag !== "CollapsibleRoot") {
      const kids = root.children.filter((node) => (node.type as number) === ELEMENT) as ElementNode[];
      const [first] = kids;
      rest = root.children.filter((node) => node !== first);
      host = first;
      if (/(Trigger|Anchor)$/.test(first.tag)) {
        trigger = REKA[first.tag]?.[0] ?? first.tag;
        const asChild = first.props.some((prop) => /^as-?child$/i.test((prop.type as number) === DIRECTIVE ? argOf(prop as DirectiveNode) : prop.name));
        if (asChild) host = first.children.find((node) => (node.type as number) === ELEMENT) as ElementNode;
      }
    }
    const name = lowerFirst(cls.replace(/Root$/, ""));
    this.state = { name, cls, host, trigger, rest, test };
    this.members.add(name);
    const open = root.props.find((prop) => (prop.type as number) === DIRECTIVE && argOf(prop as DirectiveNode) === "open") as DirectiveNode | undefined;
    const isProp = open && this.propNames().includes(expOf(open));
    if (open && /^\w+$/.test(expOf(open)) && (isProp || open.name === "model")) this.bindings.set(expOf(open), { kind: "signal", name: `${name}.open`, loose: false });
    this.hostDirectives.push(isProp || root.props.some((prop) => (prop.type as number) === DIRECTIVE && argOf(prop as DirectiveNode) === "default-open") || (cls === "CollapsibleRoot" && !open) ? `{ directive: ${cls}, inputs: ["open"], outputs: ["openChange"] }` : cls);
    for (const prop of root.props) {
      if (cls === "CollapsibleRoot") break;
      const arg = (prop.type as number) === DIRECTIVE ? argOf(prop as DirectiveNode) : prop.name;
      if (!["open", "update:open"].includes(arg) && prop !== test) this.module.mark(`${root.tag} ${prop.loc.source}`);
    }
    if (trigger) this.hostDirectives.push(trigger);
  }
  private propNames() {
    return membersOf(callNamed(this.file, "defineProps")?.typeArguments?.[0], this.file).map((prop) => prop.name);
  }
  private stateTemplate() {
    const { name, cls, host, trigger, rest, test } = this.state!;
    const place = (one: string) => {
      const from = Object.values(REKA).find((part) => part?.[0] === one)?.[1] ?? `ui/${kebab(name)}`;
      this.module.use(`./${from.slice(3)}`, one);
    };
    place(cls);
    if (trigger) place(trigger);
    this.module.use("@angular/core", "inject");
    this.fields.unshift(`protected readonly ${name} = inject(${cls});`);
    if (test) this.module.mark(`v-if="${expOf(test)}" on the root`);
    host.props = host.props.filter((prop) => {
      const arg = (prop.type as number) === DIRECTIVE ? argOf(prop as DirectiveNode) : prop.name;
      return !["default-open", ...(cls === "CollapsibleRoot" ? ["open", "update:open"] : [])].includes(arg);
    });
    this.rootHost(host);
    return { template: `${this.children(host.children)}${this.children(rest)}`, onlySlot: false };
  }

  /** Names that a template reads more than once and that can be empty: `@let`, so the checks in it count. */
  private decideLets(root: TemplateChildNode[]) {
    const counts = new Map<string, { uses: number; member: boolean; test: boolean }>();
    const count = (code: string, isTest: boolean) => {
      if (!code) return;
      const file = ts.createSourceFile("x.ts", `(${code})`, ts.ScriptTarget.Latest, true);
      const visit = (node: ts.Node) => {
        if (ts.isIdentifier(node) && !isName(node) && !isShadowed(node)) {
          const binding = this.bindings.get(node.text);
          if ((binding?.kind === "input" || binding?.kind === "signal") && binding.loose) {
            const one = counts.get(node.text) ?? { uses: 0, member: false, test: false };
            one.uses += 1;
            one.member ||= (ts.isPropertyAccessExpression(node.parent) && node.parent.expression === node && !node.parent.questionDotToken) || ts.isElementAccessExpression(node.parent) || ts.isCallExpression(node.parent);
            one.test ||= isTest || (ts.isPropertyAccessExpression(node.parent) && Boolean(node.parent.questionDotToken)) || ts.isConditionalExpression(node.parent) || ts.isBinaryExpression(node.parent) || ts.isPrefixUnaryExpression(node.parent);
            counts.set(node.text, one);
          }
        }
        ts.forEachChild(node, visit);
      };
      visit(file);
    };
    const walk = (nodes: TemplateChildNode[], isRoot: boolean) => {
      for (const node of nodes) {
        if ((node.type as number) === INTERPOLATION) count(((node as unknown as { content: { content: string } }).content).content, false);
        if ((node.type as number) !== ELEMENT) continue;
        const element = node as ElementNode;
        if (!isRoot || this.isBlock)
          for (const prop of element.props) if ((prop.type as number) === DIRECTIVE && !["on", "for", "slot"].includes(prop.name)) count(expOf(prop as DirectiveNode), prop.name === "if" || prop.name === "else-if");
        walk(element.children, false);
      }
    };
    walk(root, true);
    for (const [name, one] of counts) if (one.uses > 1 && one.member && one.test) this.lets.add(name);
  }
  letLines() {
    return [...this.lets].map((name) => `@let ${name} = this.${(this.bindings.get(name) as { name: string }).name}();`);
  }

  private rootHost(element: ElementNode) {
    const put = (name: string, value: string) => this.host.push([name, value]);
    for (const prop of element.props) {
      if ((prop.type as number) !== DIRECTIVE) {
        const { name, value } = prop as AttributeNode;
        if (name === "ref") continue;
        put(name, value?.content ?? "");
        continue;
      }
      const directive = prop as DirectiveNode;
      const arg = argOf(directive);
      const code = expOf(directive);
      if (directive.name === "on") {
        put(`(${this.eventName(arg, directive)})`, this.handler(code, directive.modifiers.map((one) => (typeof one === "string" ? one : one.content)), `on${pascal(arg.replace(/[:.]/g, "-"))}`, undefined, "host", true));
      } else if (directive.name === "bind" && !arg) {
        if (code !== "$attrs") put("data-todo", this.module.mark(`v-bind="${code}" on the root`));
      } else if (directive.name === "bind" && arg === "class") {
        this.module.use("@angular/core", "computed");
        const before = { mode: this.writer.mode, target: this.writer.target, file: this.writer.file };
        const file = ts.createSourceFile("x.ts", `(${code})`, ts.ScriptTarget.Latest, true);
        Object.assign(this.writer, { mode: "template", target: "class", file });
        const text = this.writer.print((file.statements[0] as ts.ExpressionStatement).expression);
        Object.assign(this.writer, before);
        const name = this.free("classes");
        this.extra.push(`protected readonly ${name} = computed(() => ${text.replace(/^\(([\s\S]*)\)$/, "$1")});`);
        put("[class]", `${name}()`);
      } else if (directive.name === "bind") {
        if (arg === "key") continue;
        let value = this.ex(code, "host");
        if (OVERRIDES.has(arg) && !this.props.some((one) => one.name === camel(arg)) && !this.info.inner) {
          this.module.use("@angular/core", "input");
          const own = this.free(camel(arg) === "id" ? "ownId" : camel(arg) === "role" ? "ownRole" : camel(arg) === "type" ? "ownType" : camel(arg));
          this.fields.push(`protected readonly ${own} = input<string>(undefined, { alias: "${arg}" });`);
          value = `${own}() ?? ${/[?&|]/.test(value) ? `(${value})` : value}`;
        }
        if (arg === "style") put("[style]", value);
        else put(...this.bound(arg, value));
      } else if (directive.name === "show") put("[style.display]", `${this.ex(code, "host")} ? null : 'none'`);
      else put("data-todo", this.module.mark(`v-${directive.name} on the root`));
    }
  }
  private eventName(arg: string, directive: DirectiveNode) {
    const keys = directive.modifiers.map((one) => (typeof one === "string" ? one : one.content)).filter((one) => !["prevent", "stop", "once", "capture", "passive", "self"].includes(one));
    if (directive.modifiers.some((one) => ["once", "capture", "self"].includes(typeof one === "string" ? one : one.content))) this.module.mark(`@${arg} with ${directive.modifiers.map((one) => (typeof one === "string" ? one : one.content)).join(".")}`);
    const name = arg.includes("-") ? camel(arg) : arg;
    return [name.toLowerCase() === name || !/^(key|mouse|pointer|drag|focus|touch|animation|transition)/.test(name) ? name : name.toLowerCase(), ...keys.map((key) => (key === "esc" ? "escape" : key))].join(".");
  }
  /** An attribute of the page. */
  private bound(name: string, value: string): [string, string] {
    if (/^-?\d+$/.test(value)) return [name, value];
    if (BOOLEAN.has(name)) return [`[attr.${name}]`, `${/[?&|=<>]/.test(value) ? `(${value})` : value} ? '' : null`];
    return [`[attr.${name}]`, value];
  }

  children(nodes: TemplateChildNode[]): string {
    let out = "";
    const isText = (node?: TemplateChildNode) => node && [TEXT, INTERPOLATION].includes(node.type as number);
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const type = node.type as number;
      // Room between two elements: Angular leaves it out, and the file reads better with it.
      if (!isText(node) && !isText(nodes[i - 1])) out += "\n";
      if (type === TEXT) {
        const { content } = node as unknown as { content: string };
        const text = content.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/[{}@]/g, (c) => `&#${c.charCodeAt(0)};`).replace(/\u00a0/g, "&nbsp;");
        out += content === " " ? (i > 0 && i < nodes.length - 1 ? "&ngsp;" : "") : text;
      } else if (type === COMMENT) out += `<!--${(node as unknown as { content: string }).content}-->`;
      else if (type === INTERPOLATION) out += `{{ ${this.ex((node as unknown as { content: { content: string } }).content.content).replace(/\s*\n\s*/g, " ")} }}`;
      else if (type === ELEMENT) {
        const element = node as ElementNode;
        const test = element.props.find((prop) => (prop.type as number) === DIRECTIVE && prop.name === "if") as DirectiveNode | undefined;
        if (!test) {
          out += this.loop(element);
          continue;
        }
        out += `@if (${this.ex(expOf(test))}) {${this.loop(element)}}`;
        for (;;) {
          let next = i + 1;
          while (nodes[next] && (((nodes[next].type as number) === TEXT && !(nodes[next] as unknown as { content: string }).content.trim()) || (nodes[next].type as number) === COMMENT)) next++;
          const other = nodes[next] as ElementNode | undefined;
          const branch = other && (other.type as number) === ELEMENT ? (other.props.find((prop) => (prop.type as number) === DIRECTIVE && (prop.name === "else-if" || prop.name === "else")) as DirectiveNode | undefined) : undefined;
          if (!branch) break;
          out += branch.name === "else" ? ` @else {${this.loop(other!)}}` : ` @else if (${this.ex(expOf(branch))}) {${this.loop(other!)}}`;
          i = next;
        }
      }
    }
    if (nodes.length && !isText(nodes[nodes.length - 1])) out += "\n";
    return out;
  }

  private loop(element: ElementNode): string {
    const each = element.props.find((prop) => (prop.type as number) === DIRECTIVE && prop.name === "for") as (DirectiveNode & { forParseResult?: Record<string, { content?: string; loc: { source: string } } | undefined> }) | undefined;
    const key = element.props.find((prop) => isBind(prop, "key")) as DirectiveNode | undefined;
    if (!each) {
      const text = this.element(element);
      return key ? `@for (${this.free("key")} of [${this.ex(expOf(key))}]; track $index) {${text}}`.replace(/@for \((\w+) of ([\s\S]*?); track \$index\)/, "@for ($1 of $2; track $1)") : text;
    }
    const { source, value, key: second } = each.forParseResult!;
    const code = (one: typeof value) => one?.loc.source ?? "";
    let list = this.ex((source as unknown as { content: string }).content ?? code(source));
    if (/^\d+$/.test(code(source)) || this.isCount(code(source))) list = `${this.expose(this.module.use("@/lib/reactive", "range"))}(${list})`;
    const pattern = ts.createSourceFile("x.ts", `(${code(value) || "item"}) => 0`, ts.ScriptTarget.Latest, true);
    const [parameter] = ((pattern.statements[0] as ts.ExpressionStatement).expression as ts.ArrowFunction).parameters;
    let item = "item";
    const lets: string[] = [];
    if (ts.isIdentifier(parameter.name)) item = parameter.name.text;
    else {
      while (this.locals.some((names) => names.has(item)) || this.bindings.has(item)) item = item === "item" ? "entry" : `${item}2`;
      parameter.name.elements.forEach((one, i) => {
        if (!ts.isBindingElement(one)) return;
        const local = one.name.getText(pattern);
        lets.push(`@let ${local} = ${item}${ts.isArrayBindingPattern(parameter.name) ? `[${i}]` : `.${one.propertyName?.getText(pattern) ?? local}`};`);
      });
    }
    const names = new Set([item, ...(ts.isIdentifier(parameter.name) ? [] : namesIn(parameter.name)), ...(second ? [code(second)] : [])]);
    this.locals.push(names);
    const hidden = [...names].filter((name) => this.bindings.has(name)).map((name) => [name, this.bindings.get(name)!] as const);
    for (const [name] of hidden) this.bindings.delete(name);
    const inner = (element.tag === "template" ? (element.children.find((one) => (one.type as number) === ELEMENT) as ElementNode | undefined)?.props.find((prop) => isBind(prop, "key")) : undefined) as DirectiveNode | undefined;
    let track = "$index";
    if (key || inner) {
      const { lets: kept } = this;
      this.lets = new Set();
      track = this.ex(expOf((key ?? inner)!));
      this.lets = kept;
    }
    if (second && new RegExp(`\\b${code(second)}\\b`).test(track)) track = track.replace(new RegExp(`\\b${code(second)}\\b`, "g"), "$index");
    for (const line of lets) {
      const [, name, path] = /@let (\w+) = (.*);/.exec(line)!;
      track = track.replace(new RegExp(`(?<![.\\w])${name}\\b`, "g"), path);
    }
    if (this.locals.slice(0, -1).some((set) => [...set].some((name) => new RegExp(`(?<![.\\w'])${name}\\b`).test(track)))) track = "$index";
    const text = this.element(element);
    for (const [name, binding] of hidden) this.bindings.set(name, binding);
    this.locals.pop();
    return `@for (${item} of ${list}; track ${track}${second ? `; let ${code(second)} = $index` : ""}) {${lets.join("\n")}${text}}`;
  }
  private isCount(code: string) {
    const binding = this.bindings.get(code);
    return Boolean(binding && this.props.some((prop) => this.propName(prop.name) === code && prop.type === "number"));
  }

  private element(element: ElementNode): string {
    const { tag } = element;
    if (tag === "template") {
      const slot = element.props.find((prop) => (prop.type as number) === DIRECTIVE && prop.name === "slot");
      return slot ? this.module.mark(`a slot out of place: ${element.loc.source.slice(0, 80)}`) : this.children(element.children);
    }
    if (tag === "slot") return this.slot(element);
    if (tag === "component") return this.dynamic(element);
    if (/^[A-Z]/.test(tag) || tag.includes("-")) return this.componentUse(element, pascal(tag));
    return this.write(tag, this.nativeAttributes(element), element.children);
  }
  private write(tag: string, attributes: string[], children: TemplateChildNode[] | string, front = "") {
    const open = `<${[tag, ...attributes].join(" ")}`;
    if (VOID_TAGS.has(tag)) return `${front}${open} />`;
    const inside = typeof children === "string" ? children : this.children(children);
    return `${open}>${front}${inside}</${tag}>`;
  }

  private nativeAttributes(element: ElementNode): string[] {
    const out: string[] = [];
    for (const prop of element.props) {
      if ((prop.type as number) !== DIRECTIVE) {
        const { name, value } = prop as AttributeNode;
        if (name === "ref") out.push(`#${camel(value!.content)}Ref`);
        else out.push(value === undefined ? name : `${name}="${value.content.replace(/"/g, "&quot;")}"`);
        continue;
      }
      out.push(...this.nativeDirective(prop as DirectiveNode, element));
    }
    return out;
  }
  private nativeDirective(prop: DirectiveNode, element: ElementNode): string[] {
    const arg = argOf(prop);
    const code = expOf(prop);
    const attribute = ([name, value]: [string, string]) => `${name}="${this.quote(value)}"`;
    switch (prop.name) {
      case "if": case "else-if": case "else": case "for": case "slot":
        return [];
      case "show":
        return [attribute(["[style.display]", `${this.ex(code)} ? null : 'none'`])];
      case "html":
        return [attribute(["[innerHTML]", this.ex(code)])];
      case "text":
        return [attribute(["[textContent]", this.ex(code)])];
      case "on": {
        const hint = `on${pascal(element.tag)}${pascal(arg.replace(/[:.]/g, "-"))}`;
        return [attribute([`(${this.eventName(arg, prop)})`, this.handler(code, prop.modifiers.map((one) => (typeof one === "string" ? one : one.content)), hint, undefined, "template", true)])];
      }
      case "model": {
        const signal = this.signalText(code);
        const type = (element.props.find((one) => one.name === "type") as AttributeNode | undefined)?.value?.content;
        if (type === "checkbox") return [attribute(["[checked]", this.ex(code)]), attribute(["(change)", `${signal}.set($any($event.target).checked)`])];
        return [attribute(["[value]", this.ex(code)]), attribute([element.tag === "select" ? "(change)" : "(input)", `${signal}.set($any($event.target).value)`])];
      }
      case "bind": {
        if (!arg) {
          if (code === "$attrs") {
            this.attrs = true;
            this.used.add(this.module.use("@/lib/attrs", "Attrs"));
            return ["[liteAttrs]=\"this\""];
          }
          return [`data-todo="${this.quote(this.module.mark(`v-bind="${code}"`))}"`];
        }
        if (arg === "key") return [];
        const value = this.ex(code);
        if (arg === "class") return [attribute(["[class]", value])];
        if (arg === "style") return [attribute(["[style]", value])];
        if ((arg === "value" && ["input", "textarea", "select", "progress"].includes(element.tag)) || arg === "checked" || arg === "indeterminate" || arg === "srcObject" || arg === "muted") return [attribute([`[${arg}]`, value])];
        return [attribute(this.bound(arg, value))];
      }
    }
    return [this.module.mark(`v-${prop.name}`)];
  }
  private signalText(code: string) {
    const binding = this.bindings.get(code);
    if (binding?.kind === "signal" || binding?.kind === "input") return `${this.lets.has(code) ? "this." : ""}${binding.name}`;
    if (binding?.kind === "member") return binding.path;
    this.module.mark(`v-model="${code}"`);
    return code;
  }

  private render(content: string, context?: string) {
    this.used.add(this.module.use("@/lib/render", "Render"));
    return `<ng-container *liteRender="${this.quote(content)}${context ? `; with: ${this.quote(context)}` : ""}; let text">{{ text }}</ng-container>`;
  }

  /** `<slot name="icon">` is an input called `icon`, with what is inside as the fallback. */
  private slot(element: ElementNode): string {
    const nameProp = element.props.find((prop) => prop.name === "name") as AttributeNode | undefined;
    const slot = nameProp?.value?.content ?? "default";
    const given = element.props.filter((prop) => (prop.type as number) === DIRECTIVE && prop.name === "bind" && argOf(prop as DirectiveNode)) as DirectiveNode[];
    const context = given.length ? `{ ${given.map((prop) => `${camel(argOf(prop))}: ${this.ex(expOf(prop))}`).join(", ")} }` : undefined;
    if (slot === "default") {
      if (context) {
        this.used.add(this.module.use("@angular/common", "NgTemplateOutlet"));
        this.module.use("@angular/core", "contentChild");
        this.module.use("@angular/core", "TemplateRef");
        const name = this.free("content");
        this.fields.push(`/** \`<ng-template ${given.map((prop) => `let-${camel(argOf(prop))}="${camel(argOf(prop))}"`).join(" ")}>\` inside. */\nprotected readonly ${name} = contentChild.required<TemplateRef<unknown>>(TemplateRef);`);
        return `<ng-container [ngTemplateOutlet]="${name}()" [ngTemplateOutletContext]="${this.quote(context)}" />`;
      }
      const fallback = this.children(element.children).trim();
      const outlet = "@@children@@";
      if (!fallback) return outlet;
      return `@if (${this.slotRead("default")}) {${outlet}} @else {${fallback}}`;
    }
    const name = this.info.slots.get(slot) ?? camel(slot);
    const read = this.slotRead(slot);
    // The fallback often shows the prop of the same name: the input holds both.
    const rest = element.children.filter((node) => {
      if ((node.type as number) === INTERPOLATION) return (node as unknown as { content: { content: string } }).content.content.trim() !== name;
      return !((node.type as number) === TEXT && !(node as unknown as { content: string }).content.trim());
    });
    const [first, ...others] = rest as ElementNode[];
    const test = first && (first.type as number) === ELEMENT ? (first.props.find((prop) => (prop.type as number) === DIRECTIVE && prop.name === "if") as DirectiveNode | undefined) : undefined;
    let fallback = rest;
    if (test && expOf(test) === name) {
      fallback = others;
      const next = others[0];
      if (next) next.props = next.props.map((prop) => ((prop.type as number) === DIRECTIVE && prop.name === "else-if" ? ({ ...prop, name: "if" } as DirectiveNode) : prop)).filter((prop) => !((prop.type as number) === DIRECTIVE && prop.name === "else"));
    }
    const text = this.children(fallback as TemplateChildNode[]).trim();
    return text ? `@if (${read}) {${this.render(read, context)}} @else {${text}}` : this.render(read, context);
  }

  private dynamic(element: ElementNode): string {
    const is = element.props.find((prop) => isBind(prop, "is")) as DirectiveNode | undefined;
    if (!is) return this.module.mark(element.loc.source);
    element.props = element.props.filter((prop) => prop !== is);
    this.used.add(this.module.use("@/lib/icon", "Icon"));
    const attributes = this.nativeAttributes(element).filter((one) => !one.startsWith("aria-hidden"));
    if (!/icon|\[|\./i.test(expOf(is))) this.module.mark(`<component :is="${expOf(is)}">`);
    return `<svg [liteIcon]="${this.quote(this.ex(expOf(is)))}"${attributes.length ? ` ${attributes.join(" ")}` : ""}></svg>`;
  }

  private componentUse(element: ElementNode, name: string): string {
    if (ICON.test(name)) {
      const icon = lowerFirst(name);
      this.module.use("@liteds/icons-angular", icon);
      this.expose(icon);
      this.used.add(this.module.use("@/lib/icon", "Icon"));
      const attributes = this.nativeAttributes(element).filter((one) => !one.startsWith("aria-hidden"));
      return `<svg [liteIcon]="${icon}"${attributes.length ? ` ${attributes.join(" ")}` : ""}></svg>`;
    }
    const from = this.imported.get(name) ?? { folder: this.module.folder, name: basename(this.path, ".vue") === name ? name : name };
    if (from.folder === "render-node") {
      const node = element.props.find((prop) => isBind(prop, "node")) as DirectiveNode | undefined;
      const code = this.ex(expOf(node!));
      return this.render(code);
    }
    if (from.folder === "reka" && REKA[from.name] === null) return this.children(element.children);
    const info = infoFor(from.folder, from.name);
    if (!info) return `${this.module.mark(`<${name}>`)}${this.write("div", [], element.children)}`;
    this.useComponent(from.folder, info);
    const asChild = element.props.some((prop) => /^as-?child$/i.test((prop.type as number) === DIRECTIVE ? argOf(prop as DirectiveNode) : prop.name));
    const { attributes, front, children } = this.callerAttributes(element, info);
    const own = info.kind === "element" ? [] : [info.selector];
    if (info.kind === "portal") {
      own.unshift("*litePortal");
      this.used.add(this.module.use("@/lib/overlay", "Portal"));
    }
    if (asChild) {
      const only = children.filter((node) => (node.type as number) === ELEMENT) as ElementNode[];
      if (only.length === 1) return this.element(only[0]).replace(/^(@@children@@)?<([\w-]+)/, (_, __, tag: string) => `<${[tag, ...own, ...attributes].join(" ")}`);
      this.module.mark(`as-child with ${only.length} children`);
    }
    const icon = attributes.find((one) => /^\[?leadingIcon/.test(one));
    if (info.cls === "Input" && icon) {
      const outside = attributes.filter((one) => one === icon || /^(\[?class\]?|\[?size\]?)=/.test(one));
      this.used.add(this.module.use("@/components/ui/input", "InputGroup"));
      return this.write("div", ["liteInputGroup", ...outside], `${this.write("input", [info.selector, ...attributes.filter((one) => one !== icon && !/^\[?class\]?=/.test(one))], [])}`, front);
    }
    if (ITEM_LISTS.has(info.cls)) {
      this.used.add(this.module.use("@/lib/render", "Item"));
      const text = this.children(children).replace(/^(\s*(?:@for \([\s\S]*?; track ([\w.$]+)[^{]*\) \{(?:@let [^;]*;\s*)*)?\s*)<([\w-]+)/, (_, lead: string, key: string | undefined, first: string) => `${lead}<${first} *liteItem="${key && key !== "$index" ? key : "''"}"`);
      return this.write(info.tag, [info.selector, ...attributes], text, front);
    }
    let { tag } = info;
    if (info.kind === "container") tag = "ng-container";
    if (this.isRowOf(info, "href", element) && tag === "button") tag = "a";
    const type = tag === "button" && info.kind !== "element" && !["Button", "IconButton"].includes(info.cls) ? [] : [];
    return this.write(tag, [...own, ...type, ...attributes], children, front);
  }
  private isRowOf(_info: Info, name: string, element: ElementNode) {
    return element.props.some((prop) => (prop.type as number) !== DIRECTIVE ? prop.name === name : argOf(prop as DirectiveNode) === name);
  }
  private useComponent(folder: string, info: Info) {
    this.used.add(info.cls);
    if (folder === this.module.folder && !this.isBlock) this.needs.add(info.cls);
    else if (folder === "blocks") {
      if (info.cls !== this.info.cls) this.module.use(`./${kebab(lowerFirst(info.cls))}`, info.cls);
    } else {
      if (folder === "reka") {
        const from = Object.values(REKA).find((part) => part?.[0] === info.cls)?.[1] ?? "ui/unknown";
        if (from !== `ui/${this.module.folder}`) this.module.use(from.startsWith("lib") ? `@/${from}` : `./${from.slice(3)}`, info.cls);
        return;
      }
      const where = folder;
      this.module.use(this.isBlock ? `@/components/ui/${where}` : `./${where}`, info.cls);
    }
  }

  private callerAttributes(element: ElementNode, info: Info) {
    const attributes: string[] = [];
    let front = "";
    const attribute = (name: string, value: string) => attributes.push(`${name}="${this.quote(value)}"`);
    let children = element.children;
    for (const prop of element.props) {
      if ((prop.type as number) !== DIRECTIVE) {
        const { name, value } = prop as AttributeNode;
        if (/^as-?child$/i.test(name)) continue;
        if (name === "ref") {
          attributes.push(`#${camel(value!.content)}Ref`);
          continue;
        }
        const input = info.inputs.get(camel(name)) ?? info.slots.get(name);
        if (input && value === undefined) attributes.push(input);
        else if (input && CONFUSING.has(input)) attribute(`[${input}]`, single(value!.content));
        else attributes.push(value === undefined ? name : `${input ?? name}="${value.content.replace(/"/g, "&quot;")}"`);
        continue;
      }
      const directive = prop as DirectiveNode;
      const arg = argOf(directive);
      const code = expOf(directive);
      const modifiers = directive.modifiers.map((one) => (typeof one === "string" ? one : one.content));
      if (directive.name === "on") {
        const event = arg.startsWith("update:") ? `update:${camel(arg.slice(7))}` : camel(arg);
        const output = info.outputs.get(event);
        const hint = `on${info.cls}${pascal(camel(event.replace("update:", "")))}`;
        const callback = output ? undefined : info.inputs.get(`on${pascal(event)}`);
        if (callback) {
          attribute(`[${callback}]`, /=>|;|=/.test(code) || /^[\w.]+$/.test(code) ? this.ex(code.trim().replace(/;$/, "")) : this.ex(`() => ${code}`));
          continue;
        }
        attribute(`(${output?.name ?? this.eventName(arg, directive)})`, this.handler(code, modifiers, hint, output?.fields, "template", !output));
      } else if (directive.name === "model") {
        const input = arg ? (info.inputs.get(camel(arg)) ?? camel(arg)) : (info.inputs.get("modelValue") ?? "value");
        attribute(`[(${input})]`, this.signalText(code));
      } else if (directive.name === "bind") {
        if (/^as-?child$/i.test(arg) || arg === "key") continue;
        if (!arg) {
          if (code === "$attrs") {
            this.attrs = true;
            this.used.add(this.module.use("@/lib/attrs", "Attrs"));
            attributes.push("[liteAttrs]=\"this\"");
          } else attributes.push(`data-todo="${this.quote(this.module.mark(`v-bind="${code}"`))}"`);
          continue;
        }
        const name = arg.startsWith("aria-") || arg.startsWith("data-") ? arg : camel(arg);
        const input = info.inputs.get(name) ?? info.slots.get(arg);
        const value = this.ex(code);
        if (name === "class") attribute("[class]", value);
        else if (name === "style") attribute("[style]", value);
        else if (input) attribute(`[${input}]`, value);
        else if (name.startsWith("aria-")) attribute(`[${name}]`, value);
        else if (/^on[A-Z]/.test(name)) attribute(`(${name.slice(2).toLowerCase()})`, this.handler(code, [], `on${info.cls}${name.slice(2)}`, undefined, "template", true));
        else attribute(...this.bound(name, value));
      } else if (["show", "html", "text"].includes(directive.name)) attributes.push(...this.nativeDirective(directive, element));
    }
    // `<template #title>` is a template with a name, handed over as an input.
    const slots = children.filter((node) => (node.type as number) === ELEMENT && (node as ElementNode).tag === "template" && (node as ElementNode).props.some((prop) => (prop.type as number) === DIRECTIVE && prop.name === "slot")) as ElementNode[];
    if (slots.length) {
      children = children.filter((node) => !slots.includes(node as ElementNode));
      for (const slot of slots) {
        const directive = slot.props.find((prop) => prop.name === "slot") as DirectiveNode;
        const name = argOf(directive) || "default";
        const params = expOf(directive);
        if (name === "default") {
          if (params) {
            const names = params.replace(/[{}\s]/g, "").split(",").filter(Boolean);
            this.locals.push(new Set(names));
            front += `<ng-template${names.map((one) => ` let-${one}="${one}"`).join("")}>${this.children(slot.children)}</ng-template>`;
            this.locals.pop();
          } else children = [...children, ...slot.children];
          continue;
        }
        const input = info.slots.get(name) ?? info.inputs.get(camel(name)) ?? camel(name);
        const names: [string, string][] = [];
        if (params) {
          const file = ts.createSourceFile("x.ts", `(${params}) => 0`, ts.ScriptTarget.Latest, true);
          const [parameter] = ((file.statements[0] as ts.ExpressionStatement).expression as ts.ArrowFunction).parameters;
          if (ts.isObjectBindingPattern(parameter.name)) for (const one of parameter.name.elements) names.push([one.name.getText(file), one.propertyName?.getText(file) ?? one.name.getText(file)]);
          else this.module.mark(`#${name}="${params}"`);
        }
        const kept = slot.children.filter((node) => !((node.type as number) === TEXT && !(node as unknown as { content: string }).content.trim()) && (node.type as number) !== COMMENT);
        const test = slot.props.find((prop) => (prop.type as number) === DIRECTIVE && prop.name === "if") as DirectiveNode | undefined;
        const when = (value: string) => (test ? `${this.ex(expOf(test))} ? ${value} : null` : value);
        if (!names.length && kept.length === 1 && (kept[0].type as number) === INTERPOLATION) {
          attribute(`[${input}]`, when(this.ex((kept[0] as unknown as { content: { content: string } }).content.content)));
          continue;
        }
        if (!names.length && kept.length === 1 && (kept[0] as ElementNode).tag === "slot" && !(kept[0] as ElementNode).children.length) {
          const inner = (kept[0] as ElementNode).props.find((prop) => prop.name === "name") as AttributeNode | undefined;
          if (inner?.value) {
            attribute(`[${input}]`, when(this.slotRead(inner.value.content)));
            continue;
          }
        }
        if (!names.length && kept.every((node) => (node.type as number) === TEXT)) {
          attribute(`[${input}]`, when(single(kept.map((node) => (node as unknown as { content: string }).content.trim()).join(" "))));
          continue;
        }
        const id = this.free(`${input}Content`);
        this.locals.push(new Set(names.map(([local]) => local)));
        const hidden = names.filter(([local]) => this.bindings.has(local)).map(([local]) => [local, this.bindings.get(local)!] as const);
        for (const [local] of hidden) this.bindings.delete(local);
        front += `<ng-template #${id}${names.map(([local, from]) => ` let-${local}="${from}"`).join("")}>${this.children(slot.children)}</ng-template>`;
        for (const [local, binding] of hidden) this.bindings.set(local, binding);
        this.locals.pop();
        attribute(`[${input}]`, when(id));
      }
    }
    return { attributes, front, children };
  }

  // ---------------------------------------------------------------- the class

  build(): string {
    this.findState();
    this.script();
    const { template: raw, onlySlot } = this.template();
    let template = raw;
    const { module, info } = this;
    for (const [path, name, as] of (this as unknown as { late?: [string, string, string][] }).late ?? []) module.use(path, name, as);
    const outlets = template.split("@@children@@").length - 1;
    const isDirective = onlySlot && !this.isBlock && !this.slotsAsTemplate;
    if (this.slotsAsTemplate || outlets > 1) {
      this.used.add(module.use("@angular/common", "NgTemplateOutlet"));
      template = `<ng-template #children><ng-content /></ng-template>${template.replaceAll("@@children@@", `<ng-container [ngTemplateOutlet]="children" />`)}`;
      if (!/ngTemplateOutlet/.test(template)) this.used.delete("NgTemplateOutlet");
    } else template = template.replace("@@children@@", "<ng-content />");
    template = `${this.letLines().join("\n")}${template}`;
    const literal = template.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");
    if (this.attrs) this.extra.unshift();
    const kind = module.use("@angular/core", isDirective ? "Directive" : "Component");
    const hostLines = [...(this.isBlock ? ([["class", "contents"]] as [string, string][]) : []), ...this.host].map(([name, value]) => `${/^[a-z]+$/.test(name) ? name : JSON.stringify(name)}: ${JSON.stringify(value.replace(/\s*\n\s*/g, " "))}`);
    const exposed = [...this.exposed].filter((name) => !this.members.has(name)).map((name) => `protected readonly ${name} = ${name};`);
    const selector = this.isBlock ? info.selector : `[${info.selector}]`;
    const parts = [
      `selector: "${selector}"`,
      ...(this.used.size && !isDirective ? [`imports: [${[...this.used].filter((name) => name !== info.cls).sort().join(", ")}]`] : []),
      ...(this.providers.length ? [`providers: [${this.providers.join(", ")}]`] : []),
      ...(hostLines.length ? [`host: { ${hostLines.join(", ")} }`] : []),
      ...(this.hostDirectives.length ? [`hostDirectives: [${this.hostDirectives.join(", ")}]`] : []),
      ...(isDirective ? [] : [this.wrap ? `template: ${this.wrap[0]} + \`\n${literal}\n\` + ${this.wrap[1]}` : `template: \`\n${literal}\n\``]),
    ];
    if (this.wrap) this.extra = this.extra.filter((line) => !/ userClass = /.test(line));
    const setup = this.setup.length ? [`constructor() {\n${this.attrs || this.base ? "super();\n" : ""}${this.setup.join("\n")}\n}`] : [];
    const base = this.attrs ? ` extends ${module.use("@/lib/attrs", "InnerAttrs")}` : this.base ? ` extends ${this.base}` : "";
    const body = [...this.fields, ...this.extra, ...exposed, ...setup].join("\n");
    const code = `${this.doc ? `${this.doc}\n` : ""}@${kind}({ ${parts.join(", ")} })\n${info.exported ? "export " : ""}class ${info.cls}${sfc(this.path).generic ? `<${sfc(this.path).generic}>` : ""}${base} {\n${body}\n}`;
    return [...this.outside, code].join("\n\n");
  }
}
function callNamedIn(node: ts.Node, name: string) {
  let found = false;
  const visit = (inner: ts.Node) => {
    if (ts.isCallExpression(inner) && inner.expression.getText() === name) found = true;
    if (!found) ts.forEachChild(inner, visit);
  };
  visit(node);
  return found;
}

// ------------------------------------------------------------------ files

/** The plain TypeScript next to the components: types, words, functions. */
function shared(path: string, into: Module, exportedOnly: (name: string) => boolean, bindings: Map<string, Binding>) {
  const file = program.getSourceFile(path)!;
  const writer = new Writer(into, new Map());
  writer.file = file;
  const out: string[] = [];
  for (const statement of file.statements) {
    if (ts.isImportDeclaration(statement)) {
      const from = (statement.moduleSpecifier as ts.StringLiteral).text;
      if (["vue", "@liteds/icons-vue", "reka-ui"].includes(from) || from.endsWith(".vue")) continue;
      const names = statement.importClause?.namedBindings;
      if (!names || !ts.isNamedImports(names)) continue;
      const target = from.startsWith("../") ? `./${from.slice(3)}` : from;
      if (from === "@/lib/external" || from === "@/lib/children" || from === "@/lib/slot-text") continue;
      if (from.startsWith("./") && into.folder !== "blocks") continue;
      for (const one of names.elements) into.use(target, `${one.isTypeOnly || statement.importClause?.isTypeOnly ? "type " : ""}${(one.propertyName ?? one.name).text}`, one.name.text);
      continue;
    }
    if (ts.isExportDeclaration(statement)) {
      if (!statement.moduleSpecifier || /\.vue"|reka-ui|"\.\//.test(statement.moduleSpecifier.getText(file))) continue;
      out.push(statement.getText(file).replace(/"\.\.\//, '"./'));
      continue;
    }
    const names = ts.isVariableStatement(statement) ? statement.declarationList.declarations.flatMap((one) => namesIn(one.name)) : "name" in statement && statement.name ? [(statement.name as ts.Identifier).text] : [];
    for (const name of names) bindings.set(name, { kind: "module", name });
    const lead = file.text.slice(statement.getFullStart(), statement.getStart(file)).trim();
    let text = writer.print(statement);
    // `export const Key: InjectionKey<T> = Symbol()`
    text = text.replace(/: InjectionToken<([\s\S]*?)> = Symbol\((.*?)\);$/, (_, type: string, label: string) => `= new InjectionToken<${type}>(${label || JSON.stringify(names[0])});`);
    if (names.length && !names.some(exportedOnly)) text = text.replace(/^export /, "");
    out.push(`${lead ? `${lead}\n` : ""}${text}`);
  }
  return out;
}

async function save(path: string, text: string) {
  let out = text;
  for (let i = 0; i < 2; i++) {
    try {
      out = await format(out, { parser: "typescript", printWidth: 140 });
    } catch (error) {
      console.log(`  not formatted: ${path.replace(ROOT, "")}: ${String(error).split("\n")[0]}`);
      break;
    }
  }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, out);
}

async function portUi(folder: string) {
  const from = join(VUE, "ui", folder);
  const files = readdirSync(from);
  const into = new Module(folder);
  const bindings = new Map<string, Binding>();
  const parts: string[] = [];
  const index = readFileSync(join(from, "index.ts"), "utf8");
  for (const file of [...files.filter((one) => one.endsWith(".ts") && one !== "index.ts"), "index.ts"]) parts.push(...shared(join(from, file), into, (name) => new RegExp(`\\b${name}\\b`).test(index), bindings));
  const built = new Map<string, { code: string; needs: Set<string> }>();
  for (const file of files.filter((one) => one.endsWith(".vue"))) {
    const component = new Component(join(from, file), into, bindings);
    const code = component.build();
    built.set(component.info.cls, { code, needs: component.needs });
  }
  const order: string[] = [];
  const visit = (name: string, path: string[]) => {
    if (order.includes(name) || path.includes(name)) return;
    for (const other of built.get(name)?.needs ?? []) visit(other, [...path, name]);
    if (built.has(name)) order.push(name);
  };
  for (const name of built.keys()) visit(name, []);
  const text = [into.header(), ...parts, ...order.map((name) => built.get(name)!.code)].join("\n\n");
  await save(join(OUT, "ui", `${folder}.ts`), text);
  return into.todo;
}

/** One file for each block, with its parts and its content in it, as in React. */
const pageOut = (kind: keyof typeof PAGES, name: string) =>
  join(OUT, { blocks: "blocks", examples: "../examples", demos: "../playground/demos" }[kind], `${name}.ts`);

async function portBlock(name: string, files: string[], kind: keyof typeof PAGES = "blocks") {
  const into = new Module("blocks");
  const bindings = new Map<string, Binding>();
  const parts: string[] = [];
  for (const file of files.filter((one) => one.endsWith(".ts"))) parts.push(...shared(join(PAGES[kind], file), into, () => false, bindings));
  for (const file of files.filter((one) => one.endsWith(".vue"))) {
    const component = new Component(join(PAGES[kind], file), into, bindings);
    parts.push(component.build());
  }
  for (const from of [...into.imports.keys()]) if (from.startsWith("./")) into.imports.delete(from);
  let text = `${into.header()}\n\n${parts.join("\n\n")}`.replaceAll("--reka-", "--radix-");
  if (kind === "examples") text = text.replace(/selector: "app-[\w-]+"/, 'selector: "app-example"').replace(/ +host: \{ class: "contents" \},\n/, "").replace(/export class \w+/, "export class Example");
  await save(pageOut(kind, name), text);
  return into.todo;
}

async function main() {
  const args = process.argv.slice(2);
  const overwrite = args.includes("--overwrite");
  const wanted = args.filter((arg) => !arg.startsWith("--"));
  const jobs: { name: string; out: string; run: () => Promise<string[]> }[] = [];
  for (const folder of readdirSync(join(VUE, "ui"))) jobs.push({ name: `ui/${folder}`, out: join(OUT, "ui", `${folder}.ts`), run: () => portUi(folder) });
  const files = readdirSync(join(VUE, "blocks"));
  const slug = (file: string) => kebab(lowerFirst(file.replace(/\.(vue|ts)$/, "")));
  for (const file of files.filter((one) => one.endsWith(".vue") && existsSync(join(ROOT, "src/components/blocks", `${slug(one)}.tsx`)))) {
    const name = slug(file);
    // The parts of a block carry its name: `AppShellNav`.
    const own = [`${name}.ts`, ...files.filter((one) => one !== file && one.endsWith(".vue") && slug(one).startsWith(`${name}-`) && !existsSync(join(ROOT, "src/components/blocks", `${slug(one)}.tsx`))), file].filter((one) => files.includes(one));
    jobs.push({ name: `blocks/${name}`, out: join(OUT, "blocks", `${name}.ts`), run: () => portBlock(name, own) });
  }
  for (const kind of ["examples", "demos"] as const)
    for (const file of wanted.some((one) => one.startsWith(kind)) ? readdirSync(PAGES[kind]) : []) {
      const name = slug(file);
      if (file.endsWith(".vue")) jobs.push({ name: `${kind}/${name}`, out: pageOut(kind, name), run: () => portBlock(name, [file], kind) });
    }
  let todo = 0;
  for (const job of jobs) {
    if (!wanted.some((one) => job.name === one || job.name.startsWith(`${one}/`))) continue;
    if (!overwrite && existsSync(job.out)) continue;
    try {
      const left = await job.run();
      todo += left.length;
      if (left.length) console.log(`${job.name}\n${left.map((one) => `  - ${one}`).join("\n")}`);
    } catch (error) {
      console.log(`${job.name} FAILED: ${(error as Error).stack?.split("\n").slice(0, 3).join(" | ")}`);
    }
  }
  console.log(`TODO(port): ${todo}`);
}
void main();
