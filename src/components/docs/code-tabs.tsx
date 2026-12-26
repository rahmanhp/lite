"use client";

import type { ReactNode } from "react";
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
          {/* The few short tabs always fit, so the list does not scroll; the header's border is the baseline, and the
              selected tab's underline sits 1px over it. */}
          <TabsList aria-label={label} className="w-auto overflow-visible px-1 shadow-none">
            {options.map((option) => (
              <TabsTrigger key={option} value={option} className="-mb-px text-caption">
                {names[option]}
              </TabsTrigger>
            ))}
          </TabsList>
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
