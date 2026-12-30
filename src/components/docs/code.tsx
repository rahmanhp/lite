import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { isValidElement, type ReactNode } from "react";
import { CodeBlock } from "@/components/ui/code-block";
import { en as copy } from "@/content/en";
import { FRAMEWORK_IDS, FRAMEWORK_NAMES, FRAMEWORKS, type Framework, WEB_FRAMEWORKS } from "@/lib/frameworks";
import { highlight, isCodeLanguage } from "@/lib/highlight";
import { isInstallCommand, PACKAGE_MANAGERS, toPackageManager, type PackageManager } from "@/lib/package-manager";
import { type CodeVariant, FrameworkCode, InstallCommand } from "./code-tabs";

/**
 * Fenced code in MDX (```tsx …```) as the Code Block component; the language names its header and, for the languages
 * in `CODE_LANGUAGES`, colors the code at build time. A ```bash fence of only `npm install` / `npx` lines becomes an
 * install command with npm, pnpm, yarn and bun tabs. A ```tsx fence on a page that has an example for other frameworks
 * (`packages/vue/examples/button.vue` for `components/web/button`) gets a tab for each of them.
 */
export async function DocCode({ children, page }: { children?: ReactNode; page?: string }) {
  const code = isValidElement<{ className?: string; children?: ReactNode }>(children) ? children.props : null;
  const text = typeof code?.children === "string" ? code.children.replace(/\n$/, "") : "";
  const language = code?.className?.replace("language-", "");
  if (language === "bash" && isInstallCommand(text)) return <DocInstallCommand command={text} className="mt-5" />;
  if (language === "tsx" && page) {
    const variants = await frameworkVariants(text, page);
    if (Object.keys(variants).length > 1) {
      const t = copy.docs.code;
      return <FrameworkCode variants={variants} label={t.framework} names={FRAMEWORK_NAMES} copyLabel={t.copy} copiedLabel={t.copied} className="mt-5" />;
    }
  }
  const title = language && language in copy.docs.code.languages ? copy.docs.code.languages[language as keyof typeof copy.docs.code.languages] : undefined;
  const colored = isCodeLanguage(language) ? await highlight(text, language) : undefined;
  return (
    <CodeBlock code={text} title={title} copyLabel={copy.docs.code.copy} copiedLabel={copy.docs.code.copied} className="mt-5">
      {colored}
    </CodeBlock>
  );
}

/** The file with the example of a framework for a page, when there is one. */
export function exampleOf(id: Framework, page: string) {
  const { examples, extension } = FRAMEWORKS[id];
  const file = examples && path.join(/*turbopackIgnore: true*/ process.cwd(), examples, `${path.basename(page)}.${extension}`);
  return file && existsSync(file) ? file : null;
}

/** The web frameworks that have the component of a page. React Native has pages of its own. */
export const frameworksOf = (page: string) => WEB_FRAMEWORKS.filter((id) => id === "react" || exampleOf(id, page));

/** The React code of a page and the same example in every framework that has one. */
async function frameworkVariants(react: string, page: string) {
  const variants: Partial<Record<Framework, CodeVariant>> = { react: { code: react, colored: await highlight(react, "tsx") } };
  // Develop compares all of them, React Native too; the page of a Web component has only the frameworks for the web.
  for (const id of page.startsWith("components/") ? WEB_FRAMEWORKS : FRAMEWORK_IDS) {
    const file = exampleOf(id, page);
    if (!file) continue;
    const code = (await readFile(file, "utf8")).replace(/\n$/, "");
    variants[id] = { code, colored: await highlight(code, FRAMEWORKS[id].language) };
  }
  return variants;
}

/** An npm command for every package manager, each colored at build time. */
export async function commandVariants(command: string) {
  const entries = await Promise.all(
    PACKAGE_MANAGERS.map(async (pm) => {
      const code = toPackageManager(command, pm);
      return [pm, { code, colored: await highlight(code, "bash") }] as const;
    }),
  );
  return Object.fromEntries(entries) as Record<PackageManager, CodeVariant>;
}

/** An npm command with a tab for every package manager. */
export async function DocInstallCommand({ command, className }: { command: string; className?: string }) {
  const variants = await commandVariants(command);
  const t = copy.docs.code;
  return (
    <InstallCommand
      variants={variants}
      label={t.packageManager}
      names={t.packageManagers}
      copyLabel={t.copy}
      copiedLabel={t.copied}
      className={className}
    />
  );
}
