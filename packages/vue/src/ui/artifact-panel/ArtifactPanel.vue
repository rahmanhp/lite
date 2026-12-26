<script setup lang="ts">
import {
  CancelStrokeIcon,
  CodeStrokeIcon,
  DownloadSimpleStrokeIcon,
  EyeStrokeIcon,
  FileTextStrokeIcon,
  FullscreenEnterStrokeIcon,
  FullscreenExitStrokeIcon,
} from "@liteds/icons-vue";
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "reka-ui";
import { computed, type HTMLAttributes, ref, useSlots } from "vue";
import { cn } from "@/lib/cn";
import { BranchSwitcher } from "../branch-switcher";
import { CopyButton } from "../code-block";
import { IconButton } from "../icon-button";
import { Spinner } from "../spinner";
import { LABELS } from "./artifact-panel";

/**
 * The place for work that is too big for a message: a page, a document, a drawing. A bar with the title, the version
 * and what you can do with it, then the work itself, as a preview or as code. It fills the height of its parent.
 */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "title"> {
  class?: HTMLAttributes["class"];
  title: string;
  /** The kind of work, such as "Document" or "Web page". */
  type?: string;
  icon?: string;
  /** The finished work, as people will see it. */
  preview?: string;
  /** Its source. With both, Preview and Code show up as two views. */
  code?: string;
  /** Highlighted code, shown instead of the plain `code`. */
  codeView?: string;
  /** `writing` shows a spinner next to the type while the work comes in. */
  status?: "ready" | "writing";
  /** The version on screen, from 0, and how many there are. */
  version?: number;
  versions?: number;
  "onUpdate:version"?: (version: number) => void;
  onDownload?: () => void;
  /** Shows Full screen when set. */
  expanded?: boolean;
  "onUpdate:expanded"?: (expanded: boolean) => void;
  /** Shows Close when set. */
  onClose?: () => void;
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  title,
  type,
  icon,
  preview,
  code,
  codeView,
  status = "ready",
  version = 0,
  versions = 1,
  "onUpdate:version": onVersionChange,
  onDownload,
  expanded = false,
  "onUpdate:expanded": onExpandedChange,
  onClose,
  labels,
} = defineProps<Props>();
const slots = useSlots();

const l = computed(() => ({ ...LABELS, ...labels }));
const view = ref<string>((preview || slots.preview) === undefined ? "code" : "preview");
const both = computed(() => (preview || slots.preview) !== undefined && code !== undefined);
const tab =
  "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-sm px-2 max-sm:px-1.5 text-caption font-medium text-fg-muted transition-colors hover:text-fg data-[state=active]:bg-bg data-[state=active]:text-fg data-[state=active]:shadow-sm focus-visible:outline-none [&_svg]:size-3.5";
</script>

<template>
  <TabsRoot v-model="view" as-child>
    <section
      data-slot="artifact-panel"
      :data-status="status"
      :aria-label="title"
      :class="cn('flex h-full min-h-0 w-full flex-col overflow-hidden rounded-xl border border-line bg-bg text-left', className)"
      v-bind="$attrs"
    >
      <header class="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line py-2 pr-2 pl-3 max-sm:gap-x-1 max-sm:pl-2">
        <span class="flex min-w-32 flex-1 items-center gap-2.5">
          <span
            aria-hidden="true"
            class="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-link [&_svg]:size-4"
          >
            <Spinner v-if="status === 'writing'" :size="16" class="[&_circle]:stroke-line-strong" /><template v-else
              ><slot name="icon"
                ><template v-if="icon">{{ icon }}</template
                ><FileTextStrokeIcon v-else /></slot
            ></template>
          </span>
          <span class="flex min-w-0 flex-col">
            <span class="truncate text-small font-medium text-fg">{{ title }}</span>
            <span role="status" class="truncate text-caption text-fg-muted">{{ status === "writing" ? l.writing : type }}</span>
          </span>
        </span>
        <span class="flex shrink-0 items-center sm:gap-1">
          <BranchSwitcher :index="version" :count="versions" @update:index="onVersionChange" />
          <CopyButton v-if="code !== undefined" :text="code" :label="l.copy" :copied-label="l.copied" />
          <IconButton v-if="onDownload" size="sm" :aria-label="l.download" @click="onDownload">
            <DownloadSimpleStrokeIcon />
          </IconButton>
          <IconButton v-if="onExpandedChange" size="sm" :aria-label="expanded ? l.collapse : l.expand" @click="onExpandedChange(!expanded)">
            <FullscreenExitStrokeIcon v-if="expanded" /><FullscreenEnterStrokeIcon v-else />
          </IconButton>
          <IconButton v-if="onClose" size="sm" :aria-label="l.close" @click="onClose">
            <CancelStrokeIcon />
          </IconButton>
        </span>
        <TabsList v-if="both" :aria-label="l.view" class="inline-flex rounded-md bg-muted p-0.5">
          <TabsTrigger value="preview" :class="tab"> <EyeStrokeIcon aria-hidden="true" class="max-sm:hidden" />{{ l.preview }}</TabsTrigger>
          <TabsTrigger value="code" :class="tab"> <CodeStrokeIcon aria-hidden="true" class="max-sm:hidden" />{{ l.code }}</TabsTrigger>
        </TabsList>
      </header>
      <template v-if="both">
        <TabsContent value="preview" class="min-h-0 flex-1 animate-fade-in overflow-auto focus-visible:-outline-offset-2">
          <slot name="preview">{{ preview }}</slot>
        </TabsContent>
        <TabsContent value="code" :tabindex="-1" class="min-h-0 flex-1 animate-fade-in">
          <!-- prettier-ignore -->
          <pre :tabindex="0" class="h-full overflow-auto p-4 font-mono text-code text-fg focus-visible:-outline-offset-2"><code><slot name="codeView"><template v-if="codeView">{{ codeView }}</template><template v-else>{{ code }}</template></slot></code></pre>
        </TabsContent>
      </template>
      <div v-else class="min-h-0 flex-1 overflow-auto">
        <slot name="preview"
          ><template v-if="preview">{{ preview }}</template>
          <template v-else>
            <!-- prettier-ignore -->
            <pre :tabindex="0" class="h-full overflow-auto p-4 font-mono text-code text-fg focus-visible:-outline-offset-2"><code><slot name="codeView"><template v-if="codeView">{{ codeView }}</template><template v-else>{{ code }}</template></slot></code></pre>
          </template>
        </slot>
      </div>
    </section>
  </TabsRoot>
</template>
