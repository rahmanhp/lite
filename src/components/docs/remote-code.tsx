"use client";

import { useEffect, useState } from "react";
import { CodeBlock } from "@/components/ui/code-block";
import { en as copy } from "@/content/en";
import { type Loaded, load } from "./block-code";

const t = copy.docs.code;

/** Code that the page loads once it is open, so that the page itself stays small (`src/app/code`). */
export function RemoteCode({ path, title }: { path: string; title: string }) {
  const [state, setState] = useState<Loaded | "failed" | null>(null);
  useEffect(() => {
    let left = false;
    load(path).then(
      (loaded) => !left && setState(loaded),
      () => !left && setState("failed"),
    );
    return () => {
      left = true;
    };
  }, [path]);
  if (state === null || state === "failed") {
    return (
      <div role="status" className="mt-5 flex min-h-40 items-center justify-center rounded-md border border-line bg-surface p-4 text-small text-fg-muted">
        {state ? t.failed : t.loading}
      </div>
    );
  }
  return (
    <CodeBlock code={state.code} title={title} copyLabel={t.copy} copiedLabel={t.copied} className="mt-5 [&_pre]:max-h-160 [&_pre]:overflow-auto">
      {/* Made by this site at build time (src/app/code), from the code in this repository. */}
      <span dangerouslySetInnerHTML={{ __html: state.html }} />
    </CodeBlock>
  );
}
