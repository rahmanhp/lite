"use client";

import { type ReactNode, useEffect, useState } from "react";
import { CopyButton } from "@/components/ui/code-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FRAMEWORK_IDS, FRAMEWORKS, type Framework } from "@/lib/frameworks";
import { framework } from "./code-tabs";

type Loaded = { html: string; code: string };

const requests = new Map<string, Promise<Loaded>>();

/** Loads the code of a block once, however many parts of the page ask for it. */
function load(path: string) {
  const request =
    requests.get(path) ??
    fetch(path).then((response) => {
      if (!response.ok) throw new Error(response.statusText);
      return response.json() as Promise<Loaded>;
    });
  requests.set(path, request);
  // A failed request is not kept, so that the next pick tries again.
  request.catch(() => requests.delete(path));
  return request;
}

/** The code of a block in the picked framework: null while it loads. React is in the page, so it is never loaded. */
function useBlockCode(id: string) {
  const picked = framework.useValue();
  const path = picked === "react" ? null : `/code/${picked}/${id}.json`;
  const [state, setState] = useState<{ path: string; loaded: Loaded | null } | null>(null);
  useEffect(() => {
    if (!path) return;
    let left = false;
    load(path).then(
      (loaded) => !left && setState({ path, loaded }),
      () => !left && setState({ path, loaded: null }),
    );
    return () => {
      left = true;
    };
  }, [path]);
  const now = state?.path === path ? state : null;
  return { picked, loaded: now?.loaded ?? null, failed: now !== null && now.loaded === null };
}

/** Copies the block in the picked framework. */
export function BlockCopyButton({ id, code, label, copiedLabel }: { id: string; code: string; label: string; copiedLabel: string }) {
  const { picked, loaded } = useBlockCode(id);
  const text = picked === "react" ? code : loaded?.code;
  return <CopyButton text={text ?? ""} disabled={text === undefined} label={label} copiedLabel={copiedLabel} />;
}

type BlockCodeProps = {
  id: string;
  /** The React code with its build-time colors. The other frameworks load theirs when someone picks them. */
  children: ReactNode;
  labels: { frameworks: string; loading: string; failed: string };
};

/** The code of a block with a tab for each framework. The pick is remembered and every example follows it. */
export function BlockCode({ id, children, labels }: BlockCodeProps) {
  const { picked, loaded, failed } = useBlockCode(id);
  return (
    <Tabs value={picked} onValueChange={(value) => framework.set(value as Framework)}>
      <div className="flex h-10 items-center border-b border-line bg-surface">
        <TabsList aria-label={labels.frameworks} className="w-auto overflow-visible px-1 shadow-none">
          {FRAMEWORK_IDS.map((option) => (
            <TabsTrigger key={option} value={option} className="-mb-px text-caption">
              {FRAMEWORKS[option].name}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {FRAMEWORK_IDS.map((option) => (
        <TabsContent key={option} value={option} asChild>
          <pre className="max-h-120 overflow-auto bg-surface p-4 font-mono text-code text-fg focus-visible:-outline-offset-2">
            {option === "react" ? (
              <code>{children}</code>
            ) : loaded ? (
              // Made by this site at build time (src/app/code), from the code in this repository.
              <code dangerouslySetInnerHTML={{ __html: loaded.html }} />
            ) : (
              <span role="status" className="font-sans text-small text-fg-muted">
                {failed ? labels.failed : labels.loading}
              </span>
            )}
          </pre>
        </TabsContent>
      ))}
    </Tabs>
  );
}
