import { isValidElement, type ReactNode } from "react";
import { CodeBlock } from "@/components/ui/code-block";
import { en as copy } from "@/content/en";

/** Fenced code in MDX (```tsx …```) as the Code Block component; the language names its header. */
export function DocCode({ children }: { children?: ReactNode }) {
  const code = isValidElement<{ className?: string; children?: ReactNode }>(children) ? children.props : null;
  const text = typeof code?.children === "string" ? code.children.replace(/\n$/, "") : "";
  const language = code?.className?.replace("language-", "") as keyof typeof copy.docs.code.languages | undefined;
  const title = language ? copy.docs.code.languages[language] : undefined;
  return <CodeBlock code={text} title={title} copyLabel={copy.docs.code.copy} copiedLabel={copy.docs.code.copied} className="mt-5" />;
}
