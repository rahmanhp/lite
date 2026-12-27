import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

/**
 * Reads the props of every React Native component from its source and writes them to packages/react-native/props.json, for
 * the docs: `npx tsx scripts/build-react-native-props.ts`. A unit test fails when the file is out of date.
 */
export type NativeProp = { name: string; type: string; default?: string; required?: true; description?: string };
export type NativeComponent = { name: string; props: NativeProp[]; /** The component or view whose props it takes too. */ extends?: string };

const SRC = join(__dirname, "../packages/react-native/src");
const FILE = join(__dirname, "../packages/react-native/props.json");
const oneLine = (text: string) => text.replace(/\s+/g, " ").replace(/^\| /, "").replace(/; \}/g, " }").trim();

type Types = Map<string, ts.TypeNode | ts.InterfaceDeclaration>;
type Module = { source: ts.SourceFile; types: Types; values: Map<string, ts.Expression> };
type Collected = { props: Map<string, NativeProp>; from: string[] };

function readModule(path: string): Module {
  const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const types: Types = new Map();
  const values = new Map<string, ts.Expression>();
  for (const node of source.statements) {
    if (ts.isTypeAliasDeclaration(node)) types.set(node.name.text, node.type);
    if (ts.isInterfaceDeclaration(node)) types.set(node.name.text, node);
    if (ts.isVariableStatement(node)) for (const d of node.declarationList.declarations) if (ts.isIdentifier(d.name) && d.initializer) values.set(d.name.text, d.initializer);
  }
  return { source, types, values };
}

/** `shared` holds the types and values of `src/lib`, which people don't see by name. Layout props are those of Box, so they stay out. */
function readComponents({ source, types: own, values }: Module, shared: Module) {
  const typeOf = (name: string) => own.get(name) ?? (name === "LayoutProps" ? undefined : shared.types.get(name));

  const bare = (node: ts.Expression): ts.Expression => (ts.isAsExpression(node) || ts.isSatisfiesExpression(node) ? bare(node.expression) : node);
  /** `keyof typeof SIZES` as the names people can pick, and `ButtonProps["variant"]` as the type of that prop. */
  function typeText(node: ts.TypeNode): string {
    if (ts.isParenthesizedTypeNode(node)) return ts.isTypeOperatorNode(node.type) ? typeText(node.type) : oneLine(node.getText());
    if (ts.isTypeOperatorNode(node) && node.operator === ts.SyntaxKind.KeyOfKeyword && ts.isTypeQueryNode(node.type)) {
      const name = node.type.exprName.getText();
      const value = values.get(name) ?? shared.values.get(name);
      const object = value && bare(value);
      if (object && ts.isObjectLiteralExpression(object)) return object.properties.map((p) => (p.name && (ts.isNumericLiteral(p.name) ? p.name.text : JSON.stringify((p.name as ts.Identifier).text)))).join(" | ");
    }
    if (ts.isUnionTypeNode(node)) return node.types.map(typeText).join(" | ");
    if (ts.isTypeReferenceNode(node) && !node.typeArguments) {
      const own = typeOf(node.typeName.getText());
      // A list of words says more than the name of its type.
      if (own && ts.isUnionTypeNode(own) && own.types.every((t) => ts.isLiteralTypeNode(t))) return typeText(own);
      if (own && ts.isTypeOperatorNode(own)) return typeText(own);
    }
    if (ts.isIndexedAccessTypeNode(node) && ts.isLiteralTypeNode(node.indexType) && ts.isStringLiteral(node.indexType.literal)) {
      const found: Collected = { props: new Map(), from: [] };
      collect(node.objectType, found);
      const prop = found.props.get(node.indexType.literal.text);
      if (prop) return prop.type;
    }
    // The words of a component have no name of their own to look up.
    return oneLine(node.getText()).replace(/\btypeof \w*LABELS\b/g, "Labels");
  }

  function collect(node: ts.TypeNode | ts.InterfaceDeclaration, into: Collected) {
    if (ts.isTypeLiteralNode(node) || ts.isInterfaceDeclaration(node)) {
      for (const member of node.members) {
        if ((!ts.isPropertySignature(member) && !ts.isMethodSignature(member)) || !member.name) continue;
        const name = (member.name as ts.Identifier).text;
        const doc = ts.getJSDocCommentsAndTags(member).map((d) => (ts.isJSDoc(d) ? (ts.getTextOfJSDocComment(d.comment) ?? "") : "")).join(" ").trim();
        const type = ts.isMethodSignature(member) ? `(${member.parameters.map((p) => p.getText()).join(", ")}) => ${member.type?.getText() ?? "void"}` : member.type ? typeText(member.type) : "unknown";
        // `never` closes one half of a pair of props, such as `icon` with `label`.
        if (type === "never") continue;
        const before = into.props.get(name);
        const required = !member.questionToken && (!before || before.required) ? { required: true as const } : {};
        into.props.set(name, { name, type: before && before.type !== type ? `${before.type} | ${type}` : type, ...required, ...(doc || before?.description ? { description: oneLine(doc || before!.description!) } : {}) });
      }
      if (ts.isInterfaceDeclaration(node)) for (const clause of node.heritageClauses ?? []) for (const t of clause.types) into.from.push(t.expression.getText());
      return;
    }
    if (ts.isIntersectionTypeNode(node)) return node.types.forEach((t) => collect(t, into));
    if (ts.isParenthesizedTypeNode(node)) return collect(node.type, into);
    if (ts.isUnionTypeNode(node)) {
      // Forms of the same props: one that not every form needs is optional.
      const forms = node.types.map((t) => {
        const form: Collected = { props: new Map(), from: [] };
        collect(t, form);
        return form;
      });
      for (const form of forms) {
        into.from.push(...form.from);
        for (const [name, prop] of form.props) {
          const others = forms.map((f) => f.props.get(name));
          const kinds = [...new Set(others.flatMap((p) => (p ? [p.type] : [])))];
          const { required, ...rest } = prop;
          into.props.set(name, { ...rest, type: kinds.join(" | "), ...(required && others.every((p) => p?.required) ? { required } : {}) });
        }
      }
      return;
    }
    if (!ts.isTypeReferenceNode(node)) return;
    const name = node.typeName.getText();
    const [first, second] = node.typeArguments ?? [];
    if (["Omit", "Pick", "Partial", "Readonly", "PropsWithChildren"].includes(name) && first) {
      const inner: Collected = { props: new Map(), from: [] };
      collect(first, inner);
      const keys = second ? [...second.getText().matchAll(/"([^"]+)"/g)].map((m) => m[1]) : [];
      const local = inner.props.size > 0;
      for (const [key, prop] of inner.props) {
        if ((name === "Omit" && keys.includes(key)) || (name === "Pick" && !keys.includes(key))) continue;
        const { required, ...rest } = prop;
        into.props.set(key, name === "Partial" ? rest : { ...rest, ...(required ? { required } : {}) });
      }
      if (name === "PropsWithChildren") into.props.set("children", { name: "children", type: "ReactNode" });
      if (name === "Pick" && !local) for (const key of keys) into.props.set(key, { name: key, type: `${first.getText()}["${key}"]` });
      else into.from.push(...inner.from);
      return;
    }
    const type = typeOf(name);
    if (type) collect(type, into);
    else if (name.endsWith("Props")) into.from.push(name);
  }

  const components: NativeComponent[] = [];
  const aliases: { name: string; of: string }[] = [];
  const add = (name: string, parameter: ts.ParameterDeclaration | undefined) => {
    const found: Collected = { props: new Map(), from: [] };
    if (parameter?.type) collect(parameter.type, found);
    if (parameter && ts.isObjectBindingPattern(parameter.name))
      for (const element of parameter.name.elements) {
        const key = (element.propertyName ?? element.name).getText();
        const prop = found.props.get(key);
        if (!prop || !element.initializer) continue;
        const start = bare(element.initializer);
        // A long or computed start value is not worth a cell.
        if (ts.isLiteralExpression(start) || ts.isPrefixUnaryExpression(start) || ["true", "false", "[]", "{}"].includes(start.getText())) prop.default = start.getText();
      }
    const parent = found.from.map((n) => (n === "LayoutProps" ? "Box" : n.replace(/Props$/, ""))).find((n) => n !== name && !n.startsWith("Native"));
    components.push({ name, props: [...found.props.values()], ...(parent ? { extends: parent } : {}) });
  };
  for (const node of source.statements) {
    if (!ts.canHaveModifiers(node) || !ts.getModifiers(node)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) continue;
    if (ts.isFunctionDeclaration(node) && node.name && /^[A-Z]/.test(node.name.text)) add(node.name.text, node.parameters[0]);
    if (ts.isVariableStatement(node))
      for (const d of node.declarationList.declarations)
        if (ts.isIdentifier(d.name) && /^[A-Z][a-z]/.test(d.name.text) && d.initializer) {
          if (ts.isArrowFunction(d.initializer)) add(d.name.text, d.initializer.parameters[0]);
          else if (ts.isIdentifier(d.initializer)) aliases.push({ name: d.name.text, of: d.initializer.text });
        }
  }
  return { components, aliases };
}

export function readNativeProps(): Record<string, NativeComponent[]> {
  const modules = (folder: string) =>
    readdirSync(join(SRC, folder)).filter((f) => /\.tsx?$/.test(f)).sort().map((f) => [f.replace(/\.tsx?$/, ""), readModule(join(SRC, folder, f))] as const);
  const [ui, lib] = [modules("ui"), modules("lib")];
  const shared = { ...lib[0][1], types: new Map(lib.flatMap(([, m]) => [...m.types])), values: new Map(lib.flatMap(([, m]) => [...m.values])) };
  const read = [...lib, ...ui].map(([file, module]) => ({ file, module, ...readComponents(module, shared) }));
  const known = new Map(read.flatMap(({ components }) => components.map((c) => [c.name, c])));
  /** `SheetTrigger` is `DialogTrigger` under another name, which can be another name itself. */
  const all = read.flatMap(({ aliases }) => aliases);
  const find = (name: string): NativeComponent | undefined => {
    const alias = all.find((a) => a.name === name);
    return known.get(name) ?? (alias && find(alias.of));
  };
  return Object.fromEntries(
    read.slice(lib.length).map(({ file, components, aliases }) => [
      file,
      [...aliases.flatMap(({ name, of }) => {
        const target = find(of);
        return target ? [{ ...target, name }] : [];
      }), ...components],
    ]),
  );
}

export const nativePropsFile = () => `${JSON.stringify(readNativeProps(), null, 1)}\n`;

if (require.main === module) writeFileSync(FILE, nativePropsFile());
