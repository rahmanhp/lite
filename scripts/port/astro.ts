/**
 * First draft of the `.astro` components and blocks that need no JavaScript, from their Preact files
 * (`packages/astro/src/ui/<name>/preact.tsx`, made by `preact.ts`). One file per component.
 *
 *   npx tsx scripts/port/astro.ts ui/badge blocks/Hero   # keeps files that exist (add --force to write over them)
 */
import ts from "typescript";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { ROOT } from "./react";

const PACKAGE = join(ROOT, "packages/astro");
const SRC = join(PACKAGE, "src");
const force = process.argv.includes("--force");
const wanted = process.argv.slice(2).filter((arg) => !arg.startsWith("--"));
const files = wanted.map((name) => join(SRC, name.startsWith("ui/") ? `${name}/preact.tsx` : `${name}.tsx`));

const config = ts.parseJsonConfigFileContent(ts.readConfigFile(join(PACKAGE, "tsconfig.json"), ts.sys.readFile).config, ts.sys, PACKAGE);
const program = ts.createProgram(files, { ...config.options, noEmit: true });
const checker = program.getTypeChecker();

const ATTRIBUTES: Record<string, string> = { className: "class", htmlFor: "for", dateTime: "datetime", srcSet: "srcset", autoComplete: "autocomplete", tabIndex: "tabindex", readOnly: "readonly", colSpan: "colspan", rowSpan: "rowspan", crossOrigin: "crossorigin", playsInline: "playsinline", inputMode: "inputmode", maxLength: "maxlength", minLength: "minlength", noValidate: "novalidate", spellCheck: "spellcheck", defaultValue: "value", defaultChecked: "checked", autoFocus: "autofocus" };
const attributeName = (name: string) => ATTRIBUTES[name] ?? (/^(stroke|fill|clip|stop|font|text|dominant|flood|color|marker|paint|vector|pointer)[A-Z]/.test(name) ? name.replace(/[A-Z]/g, (l) => `-${l.toLowerCase()}`) : name);

type Edit = { start: number; end: number; text: string };
const isJsx = (node: ts.Node): boolean => ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node) || ts.isJsxFragment(node) || (ts.isParenthesizedExpression(node) && isJsx(node.expression));
const hasJsx = (node: ts.Node): boolean => isJsx(node) || Boolean(ts.forEachChild(node, hasJsx));
const isContent = (type: ts.Type): boolean => (type.isUnion() ? type.types.some(isContent) : type.aliasSymbol?.name === "Html" || type.symbol?.name === "Html" || type.symbol?.name === "VNodeLike" || (checker.isArrayType(type) && checker.getTypeArguments(type as ts.TypeReference).some((t) => t.aliasSymbol?.name === "Content")));

function convert(file: string) {
  const source = program.getSourceFile(file)!;
  const code = source.text;
  const folder = dirname(file);
  const kind = file.includes("/blocks/") ? "blocks" : "ui";
  const icons = new Map<string, string>();
  const imports = new Map<string, { from: string; name: string; type: boolean }>();
  const others: ts.Statement[] = [];
  const components: ts.FunctionDeclaration[] = [];
  for (const node of source.statements) {
    if (ts.isImportDeclaration(node)) {
      const from = (node.moduleSpecifier as ts.StringLiteral).text;
      const bindings = node.importClause?.namedBindings;
      if (bindings && ts.isNamedImports(bindings))
        for (const el of bindings.elements) imports.set(el.name.text, { from, name: (el.propertyName ?? el.name).text, type: Boolean(node.importClause?.isTypeOnly || el.isTypeOnly) });
    } else if (/^const \w+ = createIcon\(/.test(node.getText(source))) {
      const d = (node as ts.VariableStatement).declarationList.declarations[0];
      icons.set(d.name.getText(source), d.name.getText(source));
    } else if (ts.isFunctionDeclaration(node) && /^[A-Z]/.test(node.name?.text ?? "") && hasJsx(node)) components.push(node);
    else others.push(node);
  }
  // `export const Dialog = DialogPrimitive.Root;` becomes a component that passes everything on.
  for (const node of [...others]) {
    const made = /^export const (\w+) = (\w+)\.(\w+);$/.exec(node.getText(source));
    const from = made && imports.get(made[2]);
    if (!made || from?.from !== "@/lib/primitives") continue;
    others.splice(others.indexOf(node), 1);
    const doc = code.slice(node.getFullStart(), node.getStart(source)).trim();
    const what = from.name === made[2] ? made[2] : `${from.name} as ${made[2]}`;
    const target = join(folder, `${made[1]}.astro`);
    if (!existsSync(target) || force)
      writeFileSync(target, `---\nimport type { ComponentProps } from "astro/types";\nimport { ${what} } from "@/lib/parts";\n\n${doc ? `${doc}\n` : ""}type Props = ComponentProps<typeof ${made[2]}.${made[3]}>;\n---\n\n<${made[2]}.${made[3]} {...Astro.props}><slot /></${made[2]}.${made[3]}>\n`);
  }
  const own = new Set(components.map((c) => c.name!.text));

  for (const component of components) {
    const name = component.name!.text;
    const notes: string[] = [];
    const uses = new Set<string>();
    const helpers = new Set<string>();
    const statements = component.body!.statements;
    const last = statements.at(-1)!;
    if (!ts.isReturnStatement(last) || !last.expression) {
      console.log(`  ${name}: no single return`);
      continue;
    }
    // What the frontmatter reads from the props.
    const param = component.parameters[0];
    const bound = param && ts.isObjectBindingPattern(param.name) ? param.name.elements : undefined;
    const rest = bound ? bound.find((el) => el.dotDotDotToken)?.name.getText(source) : param?.name.getText(source);
    const takesChildren = bound?.some((el) => (el.propertyName ?? el.name).getText(source) === "children");
    const parts = new Set<string>();
    for (const el of bound ?? []) {
      const prop = (el.propertyName ?? el.name).getText(source);
      if (prop === "children" || el.dotDotDotToken) continue;
      if (isContent(checker.getTypeAtLocation(el.name))) parts.add(el.name.getText(source));
    }
    // JSX kept in a constant goes where it is used.
    const inline = new Map<string, ts.Expression>();
    const kept: ts.Statement[] = [];
    let provider: { context: string; value: string } | undefined;
    for (const st of statements.slice(0, -1)) {
      if (ts.isVariableStatement(st) && hasJsx(st) && st.declarationList.declarations.length === 1) {
        const d = st.declarationList.declarations[0];
        if (d.initializer && ts.isIdentifier(d.name) && !ts.isArrowFunction(d.initializer)) {
          inline.set(d.name.text, d.initializer);
          continue;
        }
      }
      if (hasJsx(st)) notes.push("JSX in a statement");
      kept.push(st);
    }

    const childUses: ts.Identifier[] = [];
    const count = (node: ts.Node) => {
      if (ts.isIdentifier(node) && node.text === "children" && takesChildren && !ts.isBindingElement(node.parent) && !(ts.isPropertyAccessExpression(node.parent) && node.parent.name === node)) childUses.push(node);
      ts.forEachChild(node, count);
    };
    [...statements].forEach(count);
    const plainChild = (id: ts.Identifier) => (ts.isJsxExpression(id.parent) && !ts.isJsxAttribute(id.parent.parent)) || (ts.isBinaryExpression(id.parent) && id.parent.left === id && id.parent.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken && ts.isJsxExpression(id.parent.parent));
    const simple = childUses.length === 1 && plainChild(childUses[0]);

    const render = (node: ts.Node): string => {
      const edits: Edit[] = [];
      const put = (n: ts.Node, text: string): void => void edits.push({ start: n.getStart(source), end: n.getEnd(), text });
      const leaf = (expr: ts.Expression): void => {
        if (ts.isParenthesizedExpression(expr)) return leaf(expr.expression);
        if (ts.isConditionalExpression(expr)) {
          visit(expr.condition);
          leaf(expr.whenTrue);
          return leaf(expr.whenFalse);
        }
        if (ts.isBinaryExpression(expr) && [ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken].includes(expr.operatorToken.kind)) {
          if (expr.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) visit(expr.left);
          else leaf(expr.left);
          return leaf(expr.right);
        }
        if (isJsx(expr) || ts.isStringLiteralLike(expr) || (ts.isIdentifier(expr) && (parts.has(expr.text) || inline.has(expr.text) || expr.text === "children"))) return visit(expr);
        if (isContent(checker.getTypeAtLocation(expr))) {
          helpers.add("show");
          return put(expr, `show(${render(expr)})`);
        }
        visit(expr);
      };
      const visit = (n: ts.Node): void => {
        if (n !== node && ts.isIdentifier(n) && inline.has(n.text) && !ts.isPropertyAssignment(n.parent) && !(ts.isPropertyAccessExpression(n.parent) && n.parent.name === n)) {
          const value = inline.get(n.text)!;
          return put(n, `(${render(ts.isParenthesizedExpression(value) ? value.expression : value)})`);
        }
        if (ts.isIdentifier(n)) uses.add(n.text);
        if (ts.isJsxExpression(n) && !ts.isJsxAttribute(n.parent) && n.expression) {
          const e = n.expression;
          if (simple && ts.isIdentifier(e) && e.text === "children") return put(n, "<slot />");
          if (simple && ts.isBinaryExpression(e) && e.left === childUses[0]) return put(n, `<slot>${isJsx(e.right) ? render(e.right) : `{${render(e.right)}}`}</slot>`);
          return leaf(e);
        }
        if (ts.isJsxOpeningLikeElement(n)) {
          const tag = n.tagName.getText(source);
          uses.add(tag);
          const isComponent = /^[A-Z]/.test(tag);
          const moved: string[] = [];
          for (const attribute of n.attributes.properties) {
            if (ts.isJsxSpreadAttribute(attribute)) {
              visit(attribute.expression);
              continue;
            }
            const key = attribute.name.getText(source);
            if (key === "key" || key === "ref") {
              const from = attribute.getFullStart();
              edits.push({ start: from, end: attribute.getEnd(), text: "" });
              continue;
            }
            const value = attribute.initializer;
            if (key === "dangerouslySetInnerHTML") {
              const inner = (value as ts.JsxExpression).expression as ts.ObjectLiteralExpression;
              put(attribute, `set:html={${render((inner.properties[0] as ts.PropertyAssignment).initializer)}}`);
              continue;
            }
            if (isComponent && value && ts.isJsxExpression(value) && value.expression && hasJsx(value.expression)) {
              edits.push({ start: attribute.getFullStart(), end: attribute.getEnd(), text: "" });
              const e = value.expression;
              const slotName = key;
              if (ts.isJsxSelfClosingElement(e)) moved.push(render(e).replace(/^<([\w.]+)/, `<$1 slot="${slotName}"`));
              else if (isJsx(e)) moved.push(`<Fragment slot="${slotName}">${render(e).replace(/^\(|\)$/g, "")}</Fragment>`);
              else moved.push(`<Fragment slot="${slotName}">{${render(e)}}</Fragment>`);
              continue;
            }
            if (!isComponent || key === "className") put(attribute.name, isComponent ? "class" : attributeName(key));
            if (key === "style" && value && ts.isJsxExpression(value) && value.expression && ts.isObjectLiteralExpression(ts.isAsExpression(value.expression) ? value.expression.expression : value.expression)) {
              const object = (ts.isAsExpression(value.expression) ? value.expression.expression : value.expression) as ts.ObjectLiteralExpression;
              const spreads = object.properties.filter(ts.isSpreadAssignment);
              const plain = object.properties.filter((p) => !ts.isSpreadAssignment(p));
              const numbers = plain.some((p) => ts.isPropertyAssignment(p) && /number/.test(checker.typeToString(checker.getTypeAtLocation(p.initializer))) || (ts.isPropertyAssignment(p) && ts.isNumericLiteral(p.initializer)));
              if (!spreads.length && !numbers) visit(value);
              else {
                helpers.add("css");
                const own = `{ ${plain.map((p) => render(p)).join(", ")} }`.replace("{  }", "{}");
                put(value, `{css(${[own, ...spreads.map((p) => render(p.expression))].join(", ")})}`);
              }
              continue;
            }
            if (value) visit(value);
          }
          // Children that came along with the props.
          const spreads = rest && !takesChildren && n.attributes.properties.some((a) => ts.isJsxSpreadAttribute(a) && a.expression.getText(source) === rest);
          const inside = (spreads && ts.isJsxSelfClosingElement(n) ? "<slot />" : "") + moved.join("");
          if (inside && ts.isJsxSelfClosingElement(n)) edits.push({ start: code.lastIndexOf("/>", n.getEnd()), end: n.getEnd(), text: `>${inside}</${tag}>` });
          else if (inside) edits.push({ start: n.getEnd(), end: n.getEnd(), text: inside });
          return;
        }
        ts.forEachChild(n, visit);
      };
      if (ts.isJsxExpression(node) || !isJsx(node)) visitRoot(node);
      else visit(ts.isParenthesizedExpression(node) ? node.expression : node);
      function visitRoot(n: ts.Node) {
        if (ts.isIdentifier(n)) return visit(n);
        ts.forEachChild(n, visit);
      }
      const base = node.getStart(source);
      let out = "";
      let at = base;
      for (const edit of edits.sort((a, b) => a.start - b.start || a.end - b.end)) {
        if (edit.start < at) continue;
        out += code.slice(at, edit.start) + edit.text;
        at = edit.end;
      }
      return out + code.slice(at, node.getEnd());
    };

    // <Context value={…}>…</Context> around everything: the slot is rendered inside `provide`.
    let root: ts.Expression = last.expression;
    while (ts.isParenthesizedExpression(root)) root = root.expression;
    if (ts.isJsxElement(root) && /Context(\.Provider)?$/.test(root.openingElement.tagName.getText(source))) {
      const attribute = root.openingElement.attributes.properties[0] as ts.JsxAttribute;
      provider = { context: root.openingElement.tagName.getText(source).replace(".Provider", ""), value: render((attribute.initializer as ts.JsxExpression).expression!) };
      root = root.children.find((c) => ts.isJsxElement(c) || ts.isJsxSelfClosingElement(c)) as ts.JsxElement;
    }
    while (ts.isJsxElement(root) && /\.Portal$/.test(root.openingElement.tagName.getText(source))) root = root.children.find((c) => ts.isJsxElement(c) || ts.isJsxSelfClosingElement(c)) as ts.JsxElement;
    let template = render(root);
    const front = kept.map((st) => {
      const lead = code.slice(st.getFullStart(), st.getStart(source)).trim();
      return (lead ? `${lead}\n` : "") + render(st);
    });
    if (provider) {
      uses.add(provider.context);
      front.push(`const content = await ${provider.context}.provide(${provider.value}, () => Astro.slots.render("default"));`);
      template = template.replace("<slot />", "<Fragment set:html={content} />");
    }
    const slotted: string[] = [];
    if (childUses.length && !simple) {
      helpers.add("slot");
      slotted.push("const children = await slot(Astro);");
    }
    for (const p of parts) {
      helpers.add("part");
      const el = bound!.find((e) => e.name.getText(source) === p)!;
      const prop = (el.propertyName ?? el.name).getText(source);
      const initial = el.initializer ? ` ?? ${render(el.initializer)}` : "";
      slotted.push(initial ? `const ${p} = (await part(Astro, "${prop}"))${initial};` : `const ${p} = await part(Astro, "${prop}");`);
    }

    // The types: `Props` holds what the type of the component held.
    let props = "";
    if (param?.type) {
      const visitType = (n: ts.Node): void => {
        if (ts.isIdentifier(n)) uses.add(n.text);
        ts.forEachChild(n, visitType);
      };
      let type: ts.Node = param.type;
      let generic = "";
      if (ts.isTypeReferenceNode(type)) {
        const alias = others.find((o): o is ts.TypeAliasDeclaration => ts.isTypeAliasDeclaration(o) && o.name.text === (type as ts.TypeReferenceNode).typeName.getText(source));
        if (alias) {
          type = alias.type;
          if (alias.typeParameters) generic = `<${alias.typeParameters.map((t) => t.getText(source)).join(", ")}>`;
          others.splice(others.indexOf(alias), 1, alias);
        }
      }
      visitType(type);
      props = `type Props${generic} = ${type.getText(source).replace(/\n\s*\/\*\*(?:(?!\*\/)[\s\S])*\*\/\s*\n\s*children\??:[^;]*;/g, "").replace(/\n\s*children\??:[^;]*;/g, "")};`;
    }
    // Statements of the file this component needs.
    const local: string[] = [];
    // Later statements can need earlier ones: go through them from the end.
    for (const other of [...others].reverse()) {
      const names = ts.isVariableStatement(other) ? other.declarationList.declarations.map((d) => d.name.getText(source)) : [(other as ts.FunctionDeclaration).name?.getText(source) ?? ""];
      const isProps = ts.isTypeAliasDeclaration(other) && param?.type && ts.isTypeReferenceNode(param.type) && param.type.typeName.getText(source) === other.name.text;
      if (isProps || !names.some((n) => uses.has(n))) continue;
      const lead = code.slice(other.getFullStart(), other.getStart(source)).trim();
      local.unshift((lead ? `${lead}\n` : "") + render(other).replace(/^export /, ""));
      const walk = (n: ts.Node): void => {
        if (ts.isIdentifier(n)) uses.add(n.text);
        ts.forEachChild(n, walk);
      };
      walk(other);
    }

    // Imports.
    const by = new Map<string, Set<string>>();
    const add = (from: string, what: string) => by.set(from, (by.get(from) ?? new Set()).add(what));
    const defaults: string[] = [];
    for (const used of uses) {
      if (used === name) continue;
      if (icons.has(used)) add("@liteds/icons-astro", used);
      else if (own.has(used)) defaults.push(`import ${used} from "./${used}.astro";`);
      const known = imports.get(used);
      if (!known) continue;
      if (["use", "useContext"].includes(used)) continue;
      if (known.from === "@/lib/primitives") {
        add("@/lib/parts", known.name === used ? used : `${known.name} as ${used}`);
        continue;
      }
      if (used === "createIcon" || (known.from === "@liteds/icons" && !template.includes(used) && !local.join().includes(used) && !front.join().includes(used))) continue;
      if (used === "ComponentProps") {
        if (/ComponentProps<"/.test(props)) add("astro/types", "type HTMLAttributes");
        if (/ComponentProps<typeof/.test(props)) add("astro/types", "type ComponentProps");
        continue;
      }
      if (used === "useId") {
        add("@/lib/render", "useId");
        continue;
      }
      const type = known.type ? "type " : "";
      const what = known.name === used ? used : `${known.name} as ${used}`;
      if (known.from.endsWith("/preact")) {
        if (/Props$/.test(used)) {
          add("astro/types", "type ComponentProps");
          props = props.replaceAll(used, `ComponentProps<typeof ${used.replace(/Props$/, "")}>`);
          defaults.push(`import ${used.replace(/Props$/, "")} from "${known.from.replace("preact", `${used.replace(/Props$/, "")}.astro`)}";`);
        } else if (known.from.startsWith("@/")) add(known.from.replace("/preact", ""), what);
        else defaults.push(`import ${used} from "${known.from.replace("preact", `${known.name}.astro`)}";`);
      } else add(known.from, type + what);
    }
    for (const helper of helpers) add("@/lib/render", helper);
    const typesOnly = (set: Set<string>) => [...set].every((w) => w.startsWith("type "));
    const lines = [...by].map(([from, set]) => {
      const list = [...set].sort((a, b) => a.replace("type ", "").localeCompare(b.replace("type ", "")));
      return typesOnly(set) ? `import type { ${list.map((w) => w.replace("type ", "")).join(", ")} } from "${from}";` : `import { ${list.join(", ")} } from "${from}";`;
    });
    const order = (line: string) => {
      const from = line.match(/from "([^"]+)"/)![1];
      return `${from.startsWith("@/") ? 1 : from.startsWith(".") ? 2 : 0}${from}`;
    };
    const importLines = [...new Set([...lines, ...defaults])].sort((a, b) => order(a).localeCompare(order(b)));

    const doc = code.slice(component.getFullStart(), component.getStart(source)).trim();
    let read = "";
    if (bound) {
      const names = bound
        .filter((el) => el.name.getText(source) !== "children" && !parts.has(el.name.getText(source)))
        .map((el) => (el.getText(source) === "className" ? "class: className" : render(el).replace(/^className\b/, "class: className")));
      // Parts are read by `part()`, but must not end up on the element.
      if (rest) for (const p of parts) names.splice(names.length - 1, 0, `${(bound.find((e) => e.name.getText(source) === p)!.propertyName ?? { getText: () => p }).getText(source)}: _${p}`);
      read = `const { ${names.join(", ")} } = Astro.props;`;
    } else if (rest) read = `const ${rest} = Astro.props;`;
    let out = [
      "---",
      ...importLines,
      "",
      ...local,
      ...(local.length ? [""] : []),
      ...(doc ? [doc] : []),
      props.replace(/\bComponentProps</g, (m, at: number, all: string) => (all.slice(at).startsWith("ComponentProps<typeof") ? m : "HTMLAttributes<")),
      "",
      read,
      ...slotted,
      ...front,
      "---",
      "",
      template,
      "",
    ].join("\n");
    // `asChild`: the element, or the one in the slot.
    const either = out.match(/\nconst Comp = asChild \? Slot\.Root : "(\w+)";/);
    if (either)
      out = out
        .replace(either[0], "")
        .replace(/import \{ Slot \} from "@\/lib\/primitives";/, 'import Element from "@/lib/Element.astro";')
        .replace("<Comp", `<Element\n as="${either[1]}" asChild={asChild}`)
        .replace("</Comp>", "</Element>");
    out = out.replace(/\buseId\(\)/g, "useId(Astro)").replace(/\b(?:use|useContext)\((\w+)\)/g, "$1.use()").replace(/\{\s*\{\}\s*\}/g, "");
    const target = join(folder, `${name}.astro`);
    if (existsSync(target) && !force) continue;
    writeFileSync(target, out);
    console.log(`${relative(SRC, target)}${notes.length ? `  ← ${[...new Set(notes)].join(", ")}` : ""}${/Slot\.Root/.test(out) ? "  ← asChild" : ""}`);
  }
  void kind;
}
files.filter((f) => existsSync(f)).forEach(convert);
void readFileSync;
