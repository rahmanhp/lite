"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { CopyButton } from "@/components/ui/code-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createChoice } from "@/lib/choice";
import { cn } from "@/lib/cn";
import { FRAMEWORK_IDS, FRAMEWORK_STORAGE_KEY, type Framework } from "@/lib/frameworks";
import { PACKAGE_MANAGER_STORAGE_KEY, PACKAGE_MANAGERS, type PackageManager } from "@/lib/package-manager";

const packageManager = createChoice(PACKAGE_MANAGER_STORAGE_KEY, PACKAGE_MANAGERS);
export const framework = createChoice(FRAMEWORK_STORAGE_KEY, FRAMEWORK_IDS);

export type CodeVariant = { code: string; colored?: ReactNode };

type CodeTabsProps<T extends string> = {
  /** The code for each option, with its build-time colors, in tab order. The first one shows for a pick that is not here. */
  variants: Partial<Record<T, CodeVariant>>;
  /** Names the tab list ("Package manager"). */
  label: string;
  names: Record<T, string>;
  copyLabel: string;
  copiedLabel: string;
  className?: string;
};

/**
 * The tabs in the header of a code example. The header's border is the baseline, and the selected tab's underline sits 1px
 * over it. On a small screen the list scrolls sideways, to the selected tab at first.
 */
export function CodeTabsList<T extends string>({ label, options, names, picked }: { label: string; options: readonly T[]; names: Record<T, string>; picked: T }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = ref.current;
    const tab = list?.querySelector<HTMLElement>('[data-state="active"]');
    if (!list || !tab) return;
    const [box, own] = [list.getBoundingClientRect(), tab.getBoundingClientRect()];
    if (own.right > box.right) list.scrollLeft += own.right - box.right;
    else if (own.left < box.left) list.scrollLeft -= box.left - own.left;
  }, [picked]);
  return (
    <TabsList ref={ref} aria-label={label} className="-mb-px w-auto min-w-0 self-end px-1 shadow-none [scrollbar-width:none]">
      {options.map((option) => (
        <TabsTrigger key={option} value={option} className="text-caption">
          {names[option]}
        </TabsTrigger>
      ))}
    </TabsList>
  );
}

/** A Code Block whose header holds a tab for each version of the code (like shadcn). */
function CodeTabs<T extends string>({
  slot,
  picked,
  onPick,
  variants,
  label,
  names,
  copyLabel,
  copiedLabel,
  className,
}: CodeTabsProps<T> & { slot: string; picked: T; onPick: (value: T) => void }) {
  const options = Object.keys(variants) as T[];
  const value = options.includes(picked) ? picked : options[0];
  return (
    <Tabs value={value} onValueChange={(next) => onPick(next as T)} asChild>
      <figure data-slot={slot} className={cn("relative w-full overflow-hidden rounded-md border border-line bg-surface", className)}>
        <figcaption className="flex h-10 items-center justify-between gap-2 border-b border-line pr-3">
          <CodeTabsList label={label} options={options} names={names} picked={value} />
          <CopyButton text={variants[value]!.code} label={copyLabel} copiedLabel={copiedLabel} />
        </figcaption>
        {options.map((option) => (
          <TabsContent key={option} value={option} asChild>
            <pre className="overflow-x-auto p-4 font-mono text-code text-fg focus-visible:-outline-offset-2">
              <code>{variants[option]!.colored ?? variants[option]!.code}</code>
            </pre>
          </TabsContent>
        ))}
      </figure>
    </Tabs>
  );
}

/** An install command with npm, pnpm, yarn and bun tabs. The pick is remembered and every install command follows it. */
export function InstallCommand(props: CodeTabsProps<PackageManager>) {
  return <CodeTabs slot="install-command" picked={packageManager.useValue()} onPick={packageManager.set} {...props} />;
}

/** The same example in every framework. The pick is remembered and every example and block follows it. */
export function FrameworkCode(props: CodeTabsProps<Framework>) {
  return <CodeTabs slot="framework-code" picked={framework.useValue()} onPick={framework.set} {...props} />;
}

/** Shows what belongs to the picked framework, such as its props, and `children` for every other one. */
export function ByFramework({ versions, children }: { versions: Partial<Record<Framework, ReactNode>>; children: ReactNode }) {
  return versions[framework.useValue()] ?? children;
}
