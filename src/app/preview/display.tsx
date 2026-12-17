import { HomeStrokeIcon } from "@liteds/icons-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Kbd } from "@/components/ui/kbd";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator, SeparatorLabel } from "@/components/ui/separator";
import { preview as copy } from "@/content/preview";
import { PreviewRow, PreviewSection } from "./preview-ui";

const s = copy.sections;
const AVATAR_SIZES = [24, 32, 40, 56] as const;

/** Wave 2 (C8 Data display and layout): Card, Avatar, Separator, Kbd, Accordion, Collapsible, Aspect Ratio, Scroll Area, Resizable. */
export function DisplayPreview() {
  return (
    <>
      <PreviewSection id="card" title={s.card.title}>
        <div className="grid gap-6 md:grid-cols-2">
          {(["outlined", "elevated"] as const).map((variant) => (
            <Card key={variant} variant={variant} className="max-w-80">
              <CardHeader>
                <CardTitle>{s.card.plan}</CardTitle>
                <CardDescription>{s.card.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-h3">{s.card.price}</p>
              </CardContent>
              <CardFooter>
                <Button size="sm">{s.card.action}</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </PreviewSection>

      <PreviewSection id="avatar" title={s.avatar.title}>
        <PreviewRow label={s.avatar.types.initials}>
          {AVATAR_SIZES.map((size) => (
            <Avatar key={size} size={size}>
              <AvatarFallback>{s.avatar.initials}</AvatarFallback>
            </Avatar>
          ))}
        </PreviewRow>
        <PreviewRow label={s.avatar.types.image}>
          {AVATAR_SIZES.map((size) => (
            <Avatar key={size} size={size}>
              <AvatarImage src="/icon-maskable-512.png" alt={s.avatar.name} />
              <AvatarFallback>{s.avatar.initials}</AvatarFallback>
            </Avatar>
          ))}
        </PreviewRow>
        <PreviewRow label={s.avatar.types.icon}>
          {AVATAR_SIZES.map((size) => (
            <Avatar key={size} size={size}>
              <AvatarFallback>
                <HomeStrokeIcon aria-hidden="true" />
              </AvatarFallback>
            </Avatar>
          ))}
        </PreviewRow>
        <PreviewRow label={s.avatar.types.group}>
          <AvatarGroup>
            <Avatar>
              <AvatarFallback>{s.avatar.initials}</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarImage src="/icon-maskable-512.png" alt={s.avatar.name} />
              <AvatarFallback>{s.avatar.initials}</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarFallback>
                <HomeStrokeIcon aria-hidden="true" />
              </AvatarFallback>
            </Avatar>
            <AvatarGroupCount aria-label={s.avatar.moreLabel}>{s.avatar.more}</AvatarGroupCount>
          </AvatarGroup>
        </PreviewRow>
      </PreviewSection>

      <PreviewSection id="separator" title={s.separator.title}>
        <PreviewRow label={s.separator.orientations.horizontal}>
          <Separator className="w-80" />
        </PreviewRow>
        <PreviewRow label={s.separator.orientations.vertical}>
          <div className="flex h-6 items-center gap-3 text-small">
            {s.separator.items.map((item, i) => (
              <div key={item} className="flex h-full items-center gap-3">
                {i > 0 && <Separator orientation="vertical" />}
                <span>{item}</span>
              </div>
            ))}
          </div>
        </PreviewRow>
        <PreviewRow label={s.separator.orientations.label}>
          <SeparatorLabel className="w-80">{s.separator.or}</SeparatorLabel>
        </PreviewRow>
      </PreviewSection>

      <PreviewSection id="kbd" title={s.kbd.title}>
        {(["sm", "md"] as const).map((size) => (
          <PreviewRow key={size} label={copy.sizes[size]}>
            {s.kbd.keys.map((key) => (
              <Kbd key={key} size={size}>
                {key}
              </Kbd>
            ))}
          </PreviewRow>
        ))}
      </PreviewSection>

      <PreviewSection id="accordion" title={s.accordion.title}>
        <Accordion type="single" collapsible defaultValue="0" className="max-w-120">
          {s.accordion.items.map((item, i) => (
            <AccordionItem key={item.q} value={String(i)}>
              <AccordionTrigger>{item.q}</AccordionTrigger>
              <AccordionContent>{item.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </PreviewSection>

      <PreviewSection id="collapsible" title={s.collapsible.title}>
        <Collapsible defaultOpen className="max-w-90">
          <CollapsibleTrigger>{s.collapsible.show}</CollapsibleTrigger>
          <CollapsibleContent className="flex flex-col gap-1 rounded-md bg-surface p-3 text-small text-fg-muted">
            {s.collapsible.lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </CollapsibleContent>
        </Collapsible>
      </PreviewSection>

      <PreviewSection id="aspect-ratio" title={s.aspectRatio.title}>
        <div className="flex flex-wrap items-start gap-6">
          {([16 / 9, 4 / 3, 1] as const).map((ratio, i) => (
            <div key={ratio} className="w-50">
              <AspectRatio ratio={ratio}>
                <div className="flex size-full items-center justify-center rounded-md bg-primary-subtle text-caption font-semibold text-link">
                  {s.aspectRatio.ratios[i]}
                </div>
              </AspectRatio>
            </div>
          ))}
        </div>
      </PreviewSection>

      <PreviewSection id="scroll-area" title={s.scrollArea.title}>
        <div className="flex flex-wrap items-start gap-6">
          <ScrollArea className="h-50 w-60 rounded-md border border-line" aria-label={s.scrollArea.label}>
            <ul className="flex flex-col gap-3 p-4 text-small">
              {s.scrollArea.releases.map((release) => (
                <li key={release}>
                  {s.scrollArea.release} {release}
                </li>
              ))}
            </ul>
          </ScrollArea>
          <ScrollArea className="w-80 max-w-full rounded-md border border-line">
            <div className="flex w-max gap-3 p-5">
              {s.scrollArea.releases.slice(0, 6).map((release) => (
                <div key={release} className="h-14 w-24 shrink-0 rounded-md bg-muted" />
              ))}
            </div>
          </ScrollArea>
        </div>
      </PreviewSection>

      <PreviewSection id="resizable" title={s.resizable.title}>
        <div className="grid gap-6 md:grid-cols-2">
          {(["horizontal", "vertical"] as const).map((orientation) => (
            <div key={orientation} className="h-45 max-w-90 overflow-hidden rounded-md border border-line">
              <ResizablePanelGroup orientation={orientation}>
                <ResizablePanel defaultSize="50" minSize="20">
                  <div className="flex size-full items-center justify-center text-small text-fg-muted">
                    {s.resizable.panes.one}
                  </div>
                </ResizablePanel>
                <ResizableHandle />
                <ResizablePanel defaultSize="50" minSize="20">
                  <div className="flex size-full items-center justify-center text-small text-fg-muted">
                    {s.resizable.panes.two}
                  </div>
                </ResizablePanel>
              </ResizablePanelGroup>
            </div>
          ))}
        </div>
      </PreviewSection>
    </>
  );
}
