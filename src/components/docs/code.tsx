import { isValidElement, type ReactNode } from "react";
import { CodeBlock } from "@/components/ui/code-block";
import { en as copy } from "@/content/en";
import { highlight, isCodeLanguage } from "@/lib/highlight";
import { isInstallCommand, PACKAGE_MANAGERS, toPackageManager, type PackageManager } from "@/lib/package-manager";
import { InstallCommand, type InstallVariant } from "./install-command";

/**
 * Fenced code in MDX (```tsx …```) as the Code Block component; the language names its header and, for the languages
 * in `CODE_LANGUAGES`, colors the code at build time. A ```bash fence of only `npm install` / `npx` lines becomes an
 * install command with npm, pnpm, yarn and bun tabs.
 */
export async function DocCode({ children }: { children?: ReactNode }) {
  const code = isValidElement<{ className?: string; children?: ReactNode }>(children) ? children.props : null;
  const text = typeof code?.children === "string" ? code.children.replace(/\n$/, "") : "";
  const language = code?.className?.replace("language-", "");
  if (language === "bash" && isInstallCommand(text)) return <DocInstallCommand command={text} className="mt-5" />;
  const title = language && language in copy.docs.code.languages ? copy.docs.code.languages[language as keyof typeof copy.docs.code.languages] : undefined;
  const colored = isCodeLanguage(language) ? await highlight(text, language) : undefined;
  return (
    <CodeBlock code={text} title={title} copyLabel={copy.docs.code.copy} copiedLabel={copy.docs.code.copied} className="mt-5">
      {colored}
    </CodeBlock>
  );
}

/** An npm command shown for every package manager, each colored at build time. */
export async function DocInstallCommand({ command, className }: { command: string; className?: string }) {
  const entries = await Promise.all(
    PACKAGE_MANAGERS.map(async (pm) => {
      const code = toPackageManager(command, pm);
      return [pm, { code, colored: await highlight(code, "bash") }] as const;
    }),
  );
  const variants = Object.fromEntries(entries) as Record<PackageManager, InstallVariant>;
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
