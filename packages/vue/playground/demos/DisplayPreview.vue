<script setup lang="ts">
import { HomeStrokeIcon } from "@liteds/icons-vue";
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
import PreviewRow from "./PreviewRow.vue";
import PreviewSection from "./PreviewSection.vue";

const s = copy.sections;

const AVATAR_SIZES = [24, 32, 40, 56] as const;

/** Wave 2 (C8 Data display and layout): Card, Avatar, Separator, Kbd, Accordion, Collapsible, Aspect Ratio, Scroll Area, Resizable. */
</script>

<template>
  <PreviewSection id="card" :title="s.card.title">
    <div class="grid gap-6 md:grid-cols-2">
      <Card v-for="variant in ['outlined', 'elevated'] as const" :key="variant" :variant="variant" class="max-w-80">
        <CardHeader>
          <CardTitle>{{ s.card.plan }}</CardTitle>
          <CardDescription>{{ s.card.description }}</CardDescription>
        </CardHeader>
        <CardContent>
          <p class="text-h3">{{ s.card.price }}</p>
        </CardContent>
        <CardFooter>
          <Button size="sm">{{ s.card.action }}</Button>
        </CardFooter>
      </Card>
    </div>
  </PreviewSection>
  <PreviewSection id="avatar" :title="s.avatar.title">
    <PreviewRow :label="s.avatar.types.initials">
      <Avatar v-for="size in AVATAR_SIZES" :key="size" :size="size">
        <AvatarFallback>{{ s.avatar.initials }}</AvatarFallback>
      </Avatar>
    </PreviewRow>
    <PreviewRow :label="s.avatar.types.image">
      <Avatar v-for="size in AVATAR_SIZES" :key="size" :size="size">
        <AvatarImage src="/icon-maskable-512.png" :alt="s.avatar.name" />
        <AvatarFallback>{{ s.avatar.initials }}</AvatarFallback>
      </Avatar>
    </PreviewRow>
    <PreviewRow :label="s.avatar.types.icon">
      <Avatar v-for="size in AVATAR_SIZES" :key="size" :size="size">
        <AvatarFallback>
          <HomeStrokeIcon aria-hidden="true" />
        </AvatarFallback>
      </Avatar>
    </PreviewRow>
    <PreviewRow :label="s.avatar.types.group">
      <AvatarGroup>
        <Avatar>
          <AvatarFallback>{{ s.avatar.initials }}</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarImage src="/icon-maskable-512.png" :alt="s.avatar.name" />
          <AvatarFallback>{{ s.avatar.initials }}</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>
            <HomeStrokeIcon aria-hidden="true" />
          </AvatarFallback>
        </Avatar>
        <AvatarGroupCount :aria-label="s.avatar.moreLabel">{{ s.avatar.more }}</AvatarGroupCount>
      </AvatarGroup>
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="separator" :title="s.separator.title">
    <PreviewRow :label="s.separator.orientations.horizontal">
      <Separator class="w-80" />
    </PreviewRow>
    <PreviewRow :label="s.separator.orientations.vertical">
      <div class="flex h-6 items-center gap-3 text-small">
        <div v-for="(item, i) in s.separator.items" :key="item" class="flex h-full items-center gap-3">
          <Separator v-if="i > 0" orientation="vertical" />
          <span>{{ item }}</span>
        </div>
      </div>
    </PreviewRow>
    <PreviewRow :label="s.separator.orientations.label">
      <SeparatorLabel class="w-80">{{ s.separator.or }}</SeparatorLabel>
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="kbd" :title="s.kbd.title">
    <PreviewRow v-for="size in ['sm', 'md'] as const" :key="size" :label="copy.sizes[size]">
      <Kbd v-for="key in s.kbd.keys" :key="key" :size="size">{{ key }}</Kbd>
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="accordion" :title="s.accordion.title">
    <Accordion type="single" collapsible default-value="0" class="max-w-120">
      <AccordionItem v-for="(item, i) in s.accordion.items" :key="item.q" :value="String(i)">
        <AccordionTrigger>{{ item.q }}</AccordionTrigger>
        <AccordionContent>{{ item.a }}</AccordionContent>
      </AccordionItem>
    </Accordion>
  </PreviewSection>
  <PreviewSection id="collapsible" :title="s.collapsible.title">
    <Collapsible default-open class="max-w-90">
      <CollapsibleTrigger>{{ s.collapsible.show }}</CollapsibleTrigger>
      <CollapsibleContent class="flex flex-col gap-1 rounded-md bg-surface p-3 text-small text-fg-muted">
        <p v-for="line in s.collapsible.lines" :key="line">{{ line }}</p>
      </CollapsibleContent>
    </Collapsible>
  </PreviewSection>
  <PreviewSection id="aspect-ratio" :title="s.aspectRatio.title">
    <div class="flex flex-wrap items-start gap-6">
      <div v-for="(ratio, i) in [16 / 9, 4 / 3, 1] as const" :key="ratio" class="w-50">
        <AspectRatio :ratio="ratio">
          <div class="flex size-full items-center justify-center rounded-md bg-primary-subtle text-caption font-semibold text-link">
            {{ s.aspectRatio.ratios[i] }}
          </div>
        </AspectRatio>
      </div>
    </div>
  </PreviewSection>
  <PreviewSection id="scroll-area" :title="s.scrollArea.title">
    <div class="flex flex-wrap items-start gap-6">
      <ScrollArea class="h-50 w-60 rounded-md border border-line" :aria-label="s.scrollArea.label">
        <ul class="flex flex-col gap-3 p-4 text-small">
          <li v-for="release in s.scrollArea.releases" :key="release">{{ s.scrollArea.release }} {{ release }}</li>
        </ul>
      </ScrollArea>
      <ScrollArea class="w-80 max-w-full rounded-md border border-line">
        <div class="flex w-max gap-3 p-5">
          <div v-for="release in s.scrollArea.releases.slice(0, 6)" :key="release" class="h-14 w-24 shrink-0 rounded-md bg-muted"></div>
        </div>
      </ScrollArea>
    </div>
  </PreviewSection>
  <PreviewSection id="resizable" :title="s.resizable.title">
    <div class="grid gap-6 md:grid-cols-2">
      <div
        v-for="orientation in ['horizontal', 'vertical'] as const"
        :key="orientation"
        class="h-45 max-w-90 overflow-hidden rounded-md border border-line"
      >
        <ResizablePanelGroup :orientation="orientation">
          <ResizablePanel default-size="50" min-size="20">
            <div class="flex size-full items-center justify-center text-small text-fg-muted">{{ s.resizable.panes.one }}</div>
          </ResizablePanel>
          <ResizableHandle />
          <ResizablePanel default-size="50" min-size="20">
            <div class="flex size-full items-center justify-center text-small text-fg-muted">{{ s.resizable.panes.two }}</div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  </PreviewSection>
</template>
