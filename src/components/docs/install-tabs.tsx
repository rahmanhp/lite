"use client";

import { CheckStrokeIcon, ChevronDownStrokeIcon } from "@liteds/icons-react";
import { CopyButton } from "@/components/ui/code-block";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { FRAMEWORK_NAMES, FRAMEWORKS, type Framework, WEB_FRAMEWORKS } from "@/lib/frameworks";
import { PACKAGE_MANAGERS, type PackageManager } from "@/lib/package-manager";
import { type CodeVariant, CodeTabsList, framework, packageManager } from "./code-tabs";

/**
 * Figma `Install`: a tab for each framework and a menu for npm, pnpm, yarn or bun. Both picks are remembered for every
 * page. The CLI reads the framework from the project, so only the package under the command is another one.
 */
export function InstallTabs({ variants, note }: { variants: Record<PackageManager, CodeVariant>; note?: string }) {
  const pick = framework.useValue();
  const picked = WEB_FRAMEWORKS.find((id) => id === pick) ?? WEB_FRAMEWORKS[0];
  const manager = packageManager.useValue();
  const t = copy.docs.code;
  return (
    <Tabs value={picked} onValueChange={(value) => framework.set(value as Framework)} className="overflow-hidden rounded-xl border border-line">
      <div className="flex h-11 items-center justify-between gap-2 border-b border-line pr-2">
        <CodeTabsList label={t.framework} options={WEB_FRAMEWORKS} names={FRAMEWORK_NAMES} picked={picked} />
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={`${copy.docs.install.manager}: ${t.packageManagers[manager]}`}
            className="flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-sm px-2 text-caption font-medium text-fg-muted transition-colors hover:bg-surface hover:text-fg"
          >
            {t.packageManagers[manager]}
            <ChevronDownStrokeIcon aria-hidden="true" className="size-3.5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {PACKAGE_MANAGERS.map((id) => (
              <DropdownMenuItem key={id} onSelect={() => packageManager.set(id)}>
                <span className="flex-1">{t.packageManagers[id]}</span>
                <CheckStrokeIcon aria-hidden="true" className={cn("size-4", id !== manager && "invisible")} />
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {WEB_FRAMEWORKS.map((id) => (
        <TabsContent key={id} value={id} className="pt-0">
          <div className="flex items-center justify-between gap-2 py-3 pr-3 pl-4">
            <pre tabIndex={0} className="min-w-0 overflow-x-auto font-mono text-code text-fg">
              <code>{variants[manager].colored ?? variants[manager].code}</code>
            </pre>
            <CopyButton text={variants[manager].code} label={t.copy} copiedLabel={t.copied} />
          </div>
          <p className="px-4 pb-3 text-caption text-fg-muted">
            {note ?? (
              <>
                {copy.docs.install.package} <span className="font-mono text-fg">{FRAMEWORKS[id].package}</span>
              </>
            )}
          </p>
        </TabsContent>
      ))}
    </Tabs>
  );
}
