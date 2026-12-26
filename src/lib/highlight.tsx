import type { ReactNode } from "react";
import { createCssVariablesTheme, createHighlighter, createJavaScriptRegexEngine, type Highlighter } from "shiki";

/** Languages the docs highlight; anything else stays plain text. */
export const CODE_LANGUAGES = ["bash", "tsx", "ts", "css", "json", "jsx", "swift", "kotlin", "xml", "csharp", "vue", "svelte", "astro", "angular-ts"] as const;
export type CodeLanguage = (typeof CODE_LANGUAGES)[number];

/** Token colors come from CSS variables (`--liteds-code-*` in globals.css), which point at Lite color tokens. */
const theme = createCssVariablesTheme({ name: "liteds", variablePrefix: "--liteds-code-", fontStyle: true });

let highlighter: Promise<Highlighter> | null = null;

export function isCodeLanguage(language: string | undefined): language is CodeLanguage {
  return CODE_LANGUAGES.includes(language as CodeLanguage);
}

async function tokensOf(code: string, language: CodeLanguage) {
  // The JavaScript regex engine needs no WebAssembly, so it runs the same in the build, Turbopack and tests.
  highlighter ??= createHighlighter({ themes: [theme], langs: [...CODE_LANGUAGES], engine: createJavaScriptRegexEngine() });
  return (await highlighter).codeToTokens(code, { lang: language, theme: "liteds" }).tokens;
}

const escape = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

/** The same colors as an HTML string, for code that the browser loads later. Server only, at build time. */
export async function highlightToHtml(code: string, language: CodeLanguage): Promise<string> {
  const tokens = await tokensOf(code, language);
  return tokens
    .map((line) =>
      line
        .map(({ color, content, fontStyle }) => `<span style="color:${escape(color ?? "inherit")}${fontStyle === 1 ? ";font-style:italic" : ""}">${escape(content)}</span>`)
        .join(""),
    )
    .join("\n");
}

/**
 * Server only, at build time: code as colored spans. Docs pages are static, so this runs once per build and the
 * browser gets plain HTML with no highlighter.
 */
export async function highlight(code: string, language: CodeLanguage): Promise<ReactNode> {
  const tokens = await tokensOf(code, language);
  return tokens.map((line, index) => (
    <span key={index}>
      {line.map((token, i) => (
        <span key={i} style={{ color: token.color, fontStyle: token.fontStyle === 1 ? "italic" : undefined }}>
          {token.content}
        </span>
      ))}
      {index < tokens.length - 1 && "\n"}
    </span>
  ));
}
