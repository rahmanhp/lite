<script setup lang="ts">
import { CancelStrokeIcon, FileStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-vue";
import { shallowRef } from "vue";
import { Alert, AlertActions, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import { Link } from "@/components/ui/link";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  Toast,
  ToastAction,
  ToastBody,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast";
import { preview as copy } from "@/content/preview";
import PreviewRow from "./PreviewRow.vue";
import PreviewSection from "./PreviewSection.vue";

const s = copy.sections;

const TONES = ["info", "success", "warning", "danger"] as const;

const TOAST_TONES = ["default", "success", "danger"] as const;

type ToastTone = (typeof TOAST_TONES)[number];

/** Wave 2 (C4 Feedback): Alert, Badge, Progress, Spinner, Skeleton, Empty State, Toast. */

const toasts = shallowRef<{ id: number; tone: ToastTone }[]>([]);
const show = (tone: ToastTone) => (toasts.value = [...toasts.value, { id: Date.now(), tone }]);
const hide = (id: number) => (toasts.value = toasts.value.filter((t) => t.id !== id));
</script>

<template>
  <PreviewSection id="alert" :title="s.alert.title">
    <div class="grid max-w-120 gap-3">
      <Alert v-for="tone in TONES" :key="tone" :tone="tone">
        <template #action>
          <IconButton size="sm" :aria-label="s.alert.close" class="-my-1.5 -mr-2 size-8">
            <CancelStrokeIcon />
          </IconButton>
        </template>
        <AlertTitle>{{ s.alert.tones[tone].title }}</AlertTitle>
        <AlertDescription>{{ s.alert.tones[tone].description }}</AlertDescription>
        <AlertActions>
          <Link href="#alert" tone="muted" class="text-fg">{{ s.alert.action }}</Link>
        </AlertActions>
      </Alert>
    </div>
  </PreviewSection>
  <PreviewSection id="badge" :title="s.badge.title">
    <PreviewRow v-for="size in ['sm', 'md'] as const" :key="size" :label="copy.sizes[size]">
      <Badge
        v-for="variant in ['default', 'secondary', 'outline', 'success', 'warning', 'danger'] as const"
        :key="variant"
        :variant="variant"
        :size="size"
      >
        {{ s.badge.variants[variant] }}
      </Badge>
    </PreviewRow>
    <PreviewRow :label="s.badge.dot">
      <Badge v-for="variant in ['default', 'success', 'warning', 'danger'] as const" :key="variant" :variant="variant" dot>
        {{ s.badge.label }}
      </Badge>
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="progress" :title="s.progress.title">
    <div class="grid max-w-70 gap-5">
      <Progress v-for="value in [0, 25, 60, 100]" :key="value" :value="value" :label="s.progress.label" />
      <Progress :value="40" :aria-label="s.progress.noLabel" />
    </div>
  </PreviewSection>
  <PreviewSection id="spinner" :title="s.spinner.title">
    <PreviewRow :label="copy.sizes.md">
      <Spinner v-for="size in [16, 20, 24, 32] as const" :key="size" :size="size" :label="s.spinner.label" />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="skeleton" :title="s.skeleton.title">
    <div class="grid gap-8 md:grid-cols-3">
      <div class="flex max-w-70 flex-col gap-2">
        <Skeleton class="h-3 w-full" />
        <Skeleton class="h-3 w-[86%]" />
        <Skeleton class="h-3 w-[64%]" />
      </div>
      <div class="flex max-w-70 items-center gap-3">
        <Skeleton class="size-10 rounded-full" />
        <div class="flex flex-1 flex-col gap-2">
          <Skeleton class="h-3 w-40" />
          <Skeleton class="h-3 w-25" />
        </div>
      </div>
      <div class="flex max-w-70 flex-col gap-3">
        <Skeleton class="h-35 w-full rounded-lg" />
        <Skeleton class="h-3.5 w-50" />
        <Skeleton class="h-3 w-35" />
      </div>
    </div>
  </PreviewSection>
  <PreviewSection id="empty-state" :title="s.emptyState.title">
    <div class="grid gap-6 md:grid-cols-2">
      <EmptyState class="max-w-90">
        <EmptyStateIcon>
          <FileStrokeIcon />
        </EmptyStateIcon>
        <EmptyStateTitle>{{ s.emptyState.firstUse.title }}</EmptyStateTitle>
        <EmptyStateDescription>{{ s.emptyState.firstUse.description }}</EmptyStateDescription>
        <Button size="sm">{{ s.emptyState.firstUse.action }}</Button>
      </EmptyState>
      <EmptyState class="max-w-90">
        <EmptyStateIcon>
          <MagnifyingStrokeIcon />
        </EmptyStateIcon>
        <EmptyStateTitle>{{ s.emptyState.noResults.title }}</EmptyStateTitle>
        <EmptyStateDescription>{{ s.emptyState.noResults.description }}</EmptyStateDescription>
        <Button size="sm" variant="secondary">{{ s.emptyState.noResults.action }}</Button>
      </EmptyState>
    </div>
  </PreviewSection>
  <PreviewSection id="toast" :title="s.toast.title">
    <ToastProvider :label="s.toast.region">
      <PreviewRow :label="copy.states.default">
        <Button v-for="tone in TOAST_TONES" :key="tone" variant="secondary" size="sm" @click="show(tone)">{{ s.toast.show[tone] }}</Button>
      </PreviewRow>
      <Toast v-for="{ id, tone } in toasts" :key="id" :tone="tone" @update:open="!$event && hide(id)">
        <ToastBody>
          <ToastTitle>{{ s.toast.tones[tone].title }}</ToastTitle>
          <ToastDescription>{{ s.toast.tones[tone].description }}</ToastDescription>
        </ToastBody>
        <ToastAction :alt-text="s.toast.actionAlt">{{ s.toast.action }}</ToastAction>
        <ToastClose :aria-label="s.toast.close" />
      </Toast>
      <ToastViewport />
    </ToastProvider>
  </PreviewSection>
</template>
