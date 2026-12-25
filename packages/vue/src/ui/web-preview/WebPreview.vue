<script setup lang="ts">
import {
  ArrowClockwiseStrokeIcon,
  ArrowLeftStrokeIcon,
  ArrowRightStrokeIcon,
  ArrowsSquareOutStrokeIcon,
  LockStrokeIcon,
} from "@liteds/icons-vue";
import { computed, type HTMLAttributes, onMounted, ref, watch } from "vue";
import { cn } from "@/lib/cn";
import { IconButton } from "../icon-button";
import { StatusMark } from "../status-mark";
import { DEVICES, LABELS, type WebPreviewDevice, WIDTH } from "./web-preview";

/**
 * A page the assistant built, running in a small browser: an address, reload, and a switch between the widths of a
 * desktop, a tablet and a phone. The page runs in a sandbox. It fills the height of its parent.
 */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "title"> {
  class?: HTMLAttributes["class"];
  /** The page to show. */
  src?: string;
  /** Its HTML, instead of `src`. */
  html?: string;
  /** What the page is, for screen readers. */
  title: string;
  /** The text of the address bar. `src` when left out. */
  address?: string;
  /** Lets people type another address. Called on Enter. */
  "onUpdate:address"?: (address: string) => void;
  /** Back and Forward show up when one of them is set; one that is not set is off. */
  onBack?: () => void;
  onForward?: () => void;
  status?: "ready" | "loading" | "error";
  device?: WebPreviewDevice;
  "onUpdate:device"?: (device: WebPreviewDevice) => void;
  /** Shows Open in a new tab. */
  openHref?: string;
  /** What the page may do. Without `allow-same-origin` it cannot reach your site. */
  sandbox?: string;
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  src,
  html,
  title,
  address,
  "onUpdate:address": onAddressChange,
  onBack,
  onForward,
  status = "ready",
  device = "desktop",
  "onUpdate:device": onDeviceChange,
  openHref,
  sandbox = "allow-scripts allow-forms",
  labels,
} = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const reloads = ref(0);
const page = computed(() => `${reloads.value}|${src ?? ""}|${html ?? ""}`);
const loaded = ref<string>();
const shownAddress = computed(() => address ?? src ?? "");
const draft = ref(shownAddress.value);
watch(shownAddress, (next) => (draft.value = next));
// Only in the browser: a page sent with the HTML could finish loading before Vue listens.
const mounted = ref(false);
onMounted(() => (mounted.value = true));
const loading = computed(() => status === "loading" || (status === "ready" && loaded.value !== page.value));

function onFormSubmit(event: SubmitEvent) {
  event.preventDefault();
  onAddressChange?.(draft.value.trim());
}

function onInputKeydown(event: KeyboardEvent) {
  if (event.key === "Escape") draft.value = shownAddress.value;
}
</script>

<template>
  <section
    data-slot="web-preview"
    :data-device="device"
    :aria-label="l.preview"
    :aria-busy="loading || undefined"
    :class="cn('flex h-full min-h-0 w-full flex-col overflow-hidden rounded-xl border border-line bg-bg text-left', className)"
  >
    <header class="flex items-center gap-1 border-b border-line p-1.5">
      <template v-if="onBack || onForward">
        <IconButton size="sm" :aria-label="l.back" :disabled="!onBack" @click="onBack">
          <component :is="ArrowLeftStrokeIcon" />
        </IconButton>
        <IconButton size="sm" :aria-label="l.forward" :disabled="!onForward" @click="onForward">
          <component :is="ArrowRightStrokeIcon" />
        </IconButton>
      </template>
      <IconButton size="sm" :aria-label="l.reload" @click="reloads = reloads + 1">
        <ArrowClockwiseStrokeIcon :class="cn(loading && 'animate-spin')" />
      </IconButton>
      <form
        @submit="onFormSubmit"
        class="mx-1 flex h-8 min-w-0 flex-1 items-center gap-1.5 rounded-full bg-muted px-3 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-ring"
      >
        <LockStrokeIcon aria-hidden="true" class="size-3.5 shrink-0 text-fg-muted" />
        <input
          v-model="draft"
          type="text"
          inputmode="url"
          autocapitalize="none"
          :spellcheck="false"
          :aria-label="l.address"
          :readonly="!onAddressChange"
          @keydown="onInputKeydown"
          class="w-full min-w-0 truncate bg-transparent text-caption text-fg outline-none"
        />
      </form>
      <span v-if="onDeviceChange" role="group" :aria-label="l.size" class="hidden items-center sm:flex">
        <IconButton
          v-for="[name, Icon] in DEVICES"
          :key="name"
          size="sm"
          :aria-label="l[name]"
          :aria-pressed="device === name"
          @click="onDeviceChange(name)"
          class="text-fg-muted aria-pressed:bg-muted aria-pressed:text-fg"
        >
          <component :is="Icon" />
        </IconButton>
      </span>
      <IconButton v-if="openHref" size="sm" as-child :aria-label="l.open">
        <a :href="openHref" target="_blank" rel="noopener">
          <ArrowsSquareOutStrokeIcon />
        </a>
      </IconButton>
    </header>
    <div class="relative flex min-h-0 flex-1 justify-center overflow-hidden bg-surface">
      <span aria-hidden="true" :class="cn('absolute inset-x-0 top-0 z-10 h-0.5 overflow-hidden', !loading && 'hidden')">
        <span class="block h-full w-2/5 animate-loading-bar bg-primary"></span>
      </span>
      <div v-if="status === 'error'" role="alert" class="m-auto flex max-w-70 flex-col items-center gap-1 p-6 text-center">
        <StatusMark status="error" class="mb-2 size-8 [&_svg]:size-4" />
        <p class="text-small font-medium text-fg">{{ l.errorTitle }}</p>
        <p class="text-small text-fg-muted">{{ l.errorText }}</p>
      </div>
      <iframe
        v-else-if="status === 'ready' && mounted"
        :key="reloads"
        :title="title"
        :src="html === undefined ? src : undefined"
        :srcdoc="html"
        :sandbox="sandbox"
        @load="loaded = page"
        :style="{ maxWidth: WIDTH[device] }"
        :class="
          cn(
            'h-full w-full bg-(--liteds-white) transition-[max-width,opacity] duration-(--duration-spring-gentle) ease-spring-gentle',
            device !== 'desktop' && 'border-x border-line',
            loaded !== page && 'opacity-0',
          )
        "
      ></iframe>
    </div>
    <span role="status" class="sr-only">{{ loading ? l.loading : "" }}</span>
  </section>
</template>
