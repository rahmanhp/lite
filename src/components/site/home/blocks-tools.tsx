import { CheckStrokeIcon, CodeStrokeIcon, ColorPaletteStrokeIcon, ContrastStrokeIcon, SparkleStrokeIcon, TextAaStrokeIcon } from "@liteds/icons-react";
import NextLink from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { docHref, sectionHref } from "@/lib/docs-nav";
import { ArrowLink, HomeSection, IconTile } from "./section";

const t = copy.home.blocksTools;

const TOOL_ICONS = {
  "palette-generator": ColorPaletteStrokeIcon,
  "contrast-checker": ContrastStrokeIcon,
  "type-scale": TextAaStrokeIcon,
  "token-converter": CodeStrokeIcon,
  "theme-editor": SparkleStrokeIcon,
} as const;

/** Figma `Section / Blocks and tools`: a pricing block as a sample, and the list of tools. */
export function BlocksAndTools() {
  return (
    <HomeSection id="blocks-tools" eyebrow={t.eyebrow} title={t.title} lead={t.lead}>
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="flex flex-col gap-6 rounded-xl border border-line bg-surface p-6 md:p-10">
          <div className="flex flex-col gap-3">
            <h3 className="text-h2 text-fg">{t.blocks.title}</h3>
            <p className="text-body text-fg-muted">{t.blocks.text}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {t.blocks.plans.map((plan, i) => (
              <div key={plan.name} className={cn("flex flex-col gap-4 rounded-lg bg-bg p-6", i === 1 ? "border-2 border-primary" : "border border-line")}>
                <div className="flex items-center justify-between">
                  <span className="text-h5 text-fg">{plan.name}</span>
                  {"badge" in plan && <Badge>{plan.badge}</Badge>}
                </div>
                <p className="flex items-baseline gap-1.5">
                  <span className="text-h1 text-fg">{plan.price}</span>
                  <span className="text-small text-fg-muted">{plan.period}</span>
                </p>
                <ul className="flex flex-col gap-2.5">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2.5 text-small text-fg">
                      <CheckStrokeIcon aria-hidden="true" className="size-4 text-success" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button variant={i === 1 ? "primary" : "secondary"} className="mt-2">
                  {plan.action}
                </Button>
              </div>
            ))}
          </div>
          <ArrowLink href={sectionHref("blocks")}>{t.blocks.link}</ArrowLink>
        </div>

        <div className="flex flex-col gap-6 rounded-xl border border-line bg-surface p-6 md:p-10">
          <div className="flex flex-col gap-3">
            <h3 className="text-h2 text-fg">{t.tools.title}</h3>
            <p className="text-body text-fg-muted">{t.tools.text}</p>
          </div>
          <ul className="flex flex-col gap-2">
            {t.tools.items.map((tool) => {
              const Icon = TOOL_ICONS[tool.id];
              const href = docHref(`tools/${tool.id}`);
              const body = (
                <>
                  <IconTile className="size-10 [&_svg]:size-4.5">
                    <Icon />
                  </IconTile>
                  <span className="flex flex-1 flex-col">
                    <span className="text-body font-medium text-fg">{tool.title}</span>
                    <span className="text-small text-fg-muted">{tool.text}</span>
                  </span>
                  {!href && (
                    <Badge variant="outline" className="font-normal">
                      {t.tools.soon}
                    </Badge>
                  )}
                </>
              );
              return (
                <li key={tool.id}>
                  {href ? (
                    <NextLink href={href} className="flex items-center gap-4 rounded-lg p-2 transition-colors hover:bg-muted">
                      {body}
                    </NextLink>
                  ) : (
                    <div className="flex items-center gap-4 p-2">{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
          <ArrowLink href={sectionHref("tools")}>{t.tools.link}</ArrowLink>
        </div>
      </div>
    </HomeSection>
  );
}
