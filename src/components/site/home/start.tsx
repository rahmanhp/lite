import { CodeIcon, ColorPaletteIcon, CubeIcon, LayoutIcon, StarIcon } from "lite-icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { docHref } from "@/lib/docs-nav";
import { ArrowLink, HomeSection, IconTile } from "./section";

const t = copy.home.start;

const CARD = "flex flex-col gap-4 rounded-xl border border-line bg-surface p-6 md:p-10";

/** Figma `Section / Start here`: Design and Develop side by side, each with a small picture of its workflow. */
export function StartHere() {
  return (
    <HomeSection id="start" eyebrow={t.eyebrow} title={t.title} lead={t.lead}>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className={CARD}>
          <IconTile>
            <ColorPaletteIcon />
          </IconTile>
          <h3 className="mt-2 text-h2 text-fg">{t.design.title}</h3>
          <p className="text-body text-fg-muted">{t.design.text}</p>
          <ArrowLink href={docHref("resources/figma-kits")}>{t.design.link}</ArrowLink>
          {/* A Figma layers panel beside the selected button; a picture only. */}
          <div inert aria-hidden="true" className="mt-6 grid overflow-hidden rounded-xl border border-line bg-bg sm:grid-cols-[1fr_1.2fr]">
            <div className="flex flex-col gap-1 p-6 text-caption text-fg-muted">
              <p className="mb-2 text-caption text-fg">{t.design.layers}</p>
              {t.design.tree.map((layer, i) => (
                <p key={layer} className={cn("flex items-center gap-2 rounded-sm px-1.5 py-1.5", i > 0 && "pl-6", layer === "Button" && "bg-primary-subtle text-fg")}>
                  {i === 0 ? <LayoutIcon className="size-3.5" /> : <CubeIcon className="size-3.5 text-link" />}
                  {layer}
                </p>
              ))}
            </div>
            <div className="m-0 flex flex-col items-center justify-center gap-3 bg-muted p-6 sm:m-6 sm:rounded-lg">
              <Button size="lg" tabIndex={-1} className="w-full max-w-32">
                {t.design.primary}
              </Button>
              <Button size="lg" variant="secondary" tabIndex={-1} className="w-full max-w-32">
                {t.design.secondary}
              </Button>
              <Badge variant="outline">{t.design.variant}</Badge>
            </div>
          </div>
        </div>

        <div className={CARD}>
          <IconTile>
            <CodeIcon />
          </IconTile>
          <h3 className="mt-2 text-h2 text-fg">{t.develop.title}</h3>
          <p className="text-body text-fg-muted">{t.develop.text}</p>
          <ArrowLink href={docHref("get-started/develop")}>{t.develop.link}</ArrowLink>
          <div className="mt-6 flex flex-col gap-4">
            <figure className="m-0 overflow-hidden rounded-lg border border-line bg-surface">
              <figcaption className="flex items-center justify-between border-b border-line px-3 py-2.5 text-caption text-fg-muted">
                {t.develop.terminal}
                <StarIcon aria-hidden="true" className="size-4 text-fg-muted" />
              </figcaption>
              <pre className="overflow-x-auto p-4 font-mono text-code text-fg">{t.develop.commands.join("\n")}</pre>
            </figure>
            <div className="flex items-center gap-4 overflow-hidden rounded-lg border border-line bg-bg p-6">
              <Button tabIndex={-1} aria-hidden="true" inert>
                {t.develop.save}
              </Button>
              <code className="min-w-0 font-mono text-code break-all text-fg-muted">{t.develop.code}</code>
            </div>
            <ul className="flex flex-wrap gap-2">
              {t.develop.tags.map((tag) => (
                <li key={tag}>
                  <Badge variant="secondary" size="md" className="font-normal">
                    {tag}
                  </Badge>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </HomeSection>
  );
}
