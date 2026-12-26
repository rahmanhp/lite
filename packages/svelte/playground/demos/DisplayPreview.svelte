<script lang="ts">
  import PreviewRow from "./PreviewRow.svelte";
  import PreviewSection from "./PreviewSection.svelte";
  import { HomeStrokeIcon } from "@liteds/icons-svelte";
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

  const s = copy.sections;

  const AVATAR_SIZES = [24, 32, 40, 56] as const;

  /** Wave 2 (C8 Data display and layout): Card, Avatar, Separator, Kbd, Accordion, Collapsible, Aspect Ratio, Scroll Area, Resizable. */
</script>

<PreviewSection id="card" title={s.card.title}>
  <div class="grid gap-6 md:grid-cols-2">
    {#each ["outlined", "elevated"] as const as variant (variant)}
      <Card {variant} class="max-w-80">
        <CardHeader>
          <CardTitle>
            {s.card.plan}
          </CardTitle>
          <CardDescription>
            {s.card.description}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p class="text-h3">{s.card.price}</p>
        </CardContent>
        <CardFooter>
          <Button size="sm">
            {s.card.action}
          </Button>
        </CardFooter>
      </Card>
    {/each}
  </div>
</PreviewSection>
<PreviewSection id="avatar" title={s.avatar.title}>
  <PreviewRow label={s.avatar.types.initials}>
    {#each AVATAR_SIZES as size (size)}
      <Avatar {size}>
        <AvatarFallback>
          {s.avatar.initials}
        </AvatarFallback>
      </Avatar>
    {/each}
  </PreviewRow>
  <PreviewRow label={s.avatar.types.image}>
    {#each AVATAR_SIZES as size (size)}
      <Avatar {size}>
        <AvatarImage src="/icon-maskable-512.png" alt={s.avatar.name} />
        <AvatarFallback>
          {s.avatar.initials}
        </AvatarFallback>
      </Avatar>
    {/each}
  </PreviewRow>
  <PreviewRow label={s.avatar.types.icon}>
    {#each AVATAR_SIZES as size (size)}
      <Avatar {size}>
        <AvatarFallback>
          <HomeStrokeIcon aria-hidden="true" />
        </AvatarFallback>
      </Avatar>
    {/each}
  </PreviewRow>
  <PreviewRow label={s.avatar.types.group}>
    <AvatarGroup>
      <Avatar>
        <AvatarFallback>
          {s.avatar.initials}
        </AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage src="/icon-maskable-512.png" alt={s.avatar.name} />
        <AvatarFallback>
          {s.avatar.initials}
        </AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>
          <HomeStrokeIcon aria-hidden="true" />
        </AvatarFallback>
      </Avatar>
      <AvatarGroupCount aria-label={s.avatar.moreLabel}>
        {s.avatar.more}
      </AvatarGroupCount>
    </AvatarGroup>
  </PreviewRow>
</PreviewSection>
<PreviewSection id="separator" title={s.separator.title}>
  <PreviewRow label={s.separator.orientations.horizontal}>
    <Separator class="w-80" />
  </PreviewRow>
  <PreviewRow label={s.separator.orientations.vertical}>
    <div class="flex h-6 items-center gap-3 text-small">
      {#each s.separator.items as item, i (item)}
        <div class="flex h-full items-center gap-3">
          {#if i > 0}
            <Separator orientation="vertical" />
          {/if}
          <span>{item}</span>
        </div>
      {/each}
    </div>
  </PreviewRow>
  <PreviewRow label={s.separator.orientations.label}>
    <SeparatorLabel class="w-80">
      {s.separator.or}
    </SeparatorLabel>
  </PreviewRow>
</PreviewSection>
<PreviewSection id="kbd" title={s.kbd.title}>
  {#each ["sm", "md"] as const as size (size)}
    <PreviewRow label={copy.sizes[size]}>
      {#each s.kbd.keys as key (key)}
        <Kbd {size}>
          {key}
        </Kbd>
      {/each}
    </PreviewRow>
  {/each}
</PreviewSection>
<PreviewSection id="accordion" title={s.accordion.title}>
  <Accordion type="single" collapsible defaultValue="0" class="max-w-120">
    {#each s.accordion.items as item, i (item.q)}
      <AccordionItem value={String(i)}>
        <AccordionTrigger>
          {item.q}
        </AccordionTrigger>
        <AccordionContent>
          {item.a}
        </AccordionContent>
      </AccordionItem>
    {/each}
  </Accordion>
</PreviewSection>
<PreviewSection id="collapsible" title={s.collapsible.title}>
  <Collapsible open class="max-w-90">
    <CollapsibleTrigger>
      {s.collapsible.show}
    </CollapsibleTrigger>
    <CollapsibleContent class="flex flex-col gap-1 rounded-md bg-surface p-3 text-small text-fg-muted">
      {#each s.collapsible.lines as line (line)}
        <p>{line}</p>
      {/each}
    </CollapsibleContent>
  </Collapsible>
</PreviewSection>
<PreviewSection id="aspect-ratio" title={s.aspectRatio.title}>
  <div class="flex flex-wrap items-start gap-6">
    {#each [16 / 9, 4 / 3, 1] as const as ratio, i (ratio)}
      <div class="w-50">
        <AspectRatio {ratio}>
          <div class="flex size-full items-center justify-center rounded-md bg-primary-subtle text-caption font-semibold text-link">
            {s.aspectRatio.ratios[i]}
          </div>
        </AspectRatio>
      </div>
    {/each}
  </div>
</PreviewSection>
<PreviewSection id="scroll-area" title={s.scrollArea.title}>
  <div class="flex flex-wrap items-start gap-6">
    <ScrollArea class="h-50 w-60 rounded-md border border-line" aria-label={s.scrollArea.label}>
      <ul class="flex flex-col gap-3 p-4 text-small">
        {#each s.scrollArea.releases as release (release)}
          <li>{s.scrollArea.release} {release}</li>
        {/each}
      </ul>
    </ScrollArea>
    <ScrollArea class="w-80 max-w-full rounded-md border border-line">
      <div class="flex w-max gap-3 p-5">
        {#each s.scrollArea.releases.slice(0, 6) as release (release)}
          <div class="h-14 w-24 shrink-0 rounded-md bg-muted"></div>
        {/each}
      </div>
    </ScrollArea>
  </div>
</PreviewSection>
<PreviewSection id="resizable" title={s.resizable.title}>
  <div class="grid gap-6 md:grid-cols-2">
    {#each ["horizontal", "vertical"] as const as orientation (orientation)}
      <div class="h-45 max-w-90 overflow-hidden rounded-md border border-line">
        <ResizablePanelGroup {orientation}>
          <ResizablePanel defaultSize={50} minSize={20}>
            <div class="flex size-full items-center justify-center text-small text-fg-muted">
              {s.resizable.panes.one}
            </div>
          </ResizablePanel>
          <ResizableHandle />
          <ResizablePanel defaultSize={50} minSize={20}>
            <div class="flex size-full items-center justify-center text-small text-fg-muted">
              {s.resizable.panes.two}
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    {/each}
  </div>
</PreviewSection>
