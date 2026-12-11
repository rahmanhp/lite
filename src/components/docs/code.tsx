import { isValidElement, type ReactNode } from "react";
import { CodeBlock } from "@/components/ui/code-block";
import { en as copy } from "@/content/en";
import { highlight, isCodeLanguage } from "@/lib/highlight";

/**
 * Fenced code in MDX (```tsx …```) as the Code Block component; the language names its header and, for the languages
 * in `CODE_LANGUAGES`, colors the code at build time.
 */
export async function DocCode({ children }: { children?: ReactNode }) {
  const code = isValidElement<{ className?: string; children?: ReactNode }>(children) ? children.props : null;
  const text = typeof code?.children === "string" ? code.children.replace(/\n$/, "") : "";
  const language = code?.className?.replace("language-", "");
  const title = language && language in copy.docs.code.languages ? copy.docs.code.languages[language as keyof typeof copy.docs.code.languages] : undefined;
  const colored = isCodeLanguage(language) ? await highlight(text, language) : undefined;
  return (
    <CodeBlock code={text} title={title} copyLabel={copy.docs.code.copy} copiedLabel={copy.docs.code.copied} className="mt-5">
      {colored}
    </CodeBlock>
  );
}
