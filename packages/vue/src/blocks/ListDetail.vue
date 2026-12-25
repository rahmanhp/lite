<script setup lang="ts">
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/components/ui/link";
import { Sidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/cn";
import { content } from "./list-detail";
import ListDetailNav from "./ListDetailNav.vue";

/**
 * A list and its detail that follow the space they get. Compact (below 768px): one column, the list or the detail
 * with a link back. Medium (768px): the sidebar folds into icons and the list sits beside the detail. Expanded
 * (1024px): the full sidebar, the list and the detail.
 */

const { view = "list" } = defineProps<{
  view?: "list" | "detail";
}>();

const [open] = content.projects;
</script>

<template>
  <div class="w-full @container">
    <div class="flex min-h-120 bg-bg">
      <Sidebar collapsed class="hidden h-auto @md:flex @lg:hidden" :aria-label="content.nav">
        <ListDetailNav />
      </Sidebar>
      <Sidebar class="hidden h-auto @lg:flex" :aria-label="content.nav">
        <ListDetailNav />
      </Sidebar>
      <section
        :class="
          cn(
            'flex-col gap-1 p-4 @md:flex @md:w-75 @md:border-r @md:border-line @lg:w-90',
            view === 'list' ? 'flex flex-1 @md:flex-none' : 'hidden',
          )
        "
      >
        <div class="flex items-center justify-between gap-3 pb-2">
          <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
          <Button size="sm">{{ content.new }}</Button>
        </div>
        <ul class="flex flex-col gap-1">
          <li v-for="(project, i) in content.projects" :key="project.name">
            <a
              href="#"
              :aria-current="i === 0 ? 'true' : undefined"
              class="flex items-center gap-3 rounded-md px-3 py-2.5 transition-colors hover:bg-muted @max-md:aria-[current]:bg-transparent aria-[current]:bg-muted"
            >
              <span class="flex-1">
                <span class="block text-small font-medium">{{ project.name }}</span>
                <span class="block text-caption text-fg-muted">{{ project.due }}</span>
              </span>
              <Badge :variant="project.tone">{{ project.status }}</Badge>
            </a>
          </li>
        </ul>
      </section>
      <article :class="cn('flex-1 flex-col gap-4 p-6 @md:flex', view === 'detail' ? 'flex' : 'hidden')">
        <Link href="#" class="self-start text-small @md:hidden">← {{ content.back }}</Link>
        <div class="flex flex-wrap items-center gap-3">
          <h3 class="text-h3 font-semibold">{{ open.name }}</h3>
          <Badge :variant="open.tone">{{ open.status }}</Badge>
        </div>
        <p class="max-w-170 text-small text-fg-muted">{{ content.detail.text }}</p>
        <dl class="max-w-170 divide-y divide-line border-t border-line">
          <div v-for="[label, value] in content.detail.rows" :key="label" class="flex justify-between gap-4 py-2.5 text-small">
            <dt class="text-fg-muted">{{ label }}</dt>
            <dd>{{ value }}</dd>
          </div>
        </dl>
        <div class="flex gap-2">
          <Button size="sm">{{ content.detail.open }}</Button>
          <Button size="sm" variant="secondary">{{ content.detail.share }}</Button>
        </div>
      </article>
    </div>
  </div>
</template>
