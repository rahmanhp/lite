<script lang="ts">
  import PreviewRow from "./PreviewRow.svelte";
  import PreviewSection from "./PreviewSection.svelte";
  import { CancelStrokeIcon, FileStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-svelte";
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

  const s = copy.sections;

  const TONES = ["info", "success", "warning", "danger"] as const;

  const TOAST_TONES = ["default", "success", "danger"] as const;

  type ToastTone = (typeof TOAST_TONES)[number];

  /** Wave 2 (C4 Feedback): Alert, Badge, Progress, Spinner, Skeleton, Empty State, Toast. */

  let toasts = $state.raw<{ id: number; tone: ToastTone }[]>([]);
  const show = (tone: ToastTone) => (toasts = [...toasts, { id: Date.now(), tone }]);
  const hide = (id: number) => (toasts = toasts.filter((t) => t.id !== id));
</script>

<PreviewSection id="alert" title={s.alert.title}>
  <div class="grid max-w-120 gap-3">
    {#each TONES as tone (tone)}
      <Alert {tone}>
        {#snippet action()}
          <IconButton size="sm" aria-label={s.alert.close} class="-my-1.5 -mr-2 size-8">
            <CancelStrokeIcon />
          </IconButton>
        {/snippet}
        <AlertTitle>
          {s.alert.tones[tone].title}
        </AlertTitle>
        <AlertDescription>
          {s.alert.tones[tone].description}
        </AlertDescription>
        <AlertActions>
          <Link href="#alert" tone="muted" class="text-fg">
            {s.alert.action}
          </Link>
        </AlertActions>
      </Alert>
    {/each}
  </div>
</PreviewSection>
<PreviewSection id="badge" title={s.badge.title}>
  {#each ["sm", "md"] as const as size (size)}
    <PreviewRow label={copy.sizes[size]}>
      {#each ["default", "secondary", "outline", "success", "warning", "danger"] as const as variant (variant)}
        <Badge {variant} {size}>
          {s.badge.variants[variant]}
        </Badge>
      {/each}
    </PreviewRow>
  {/each}
  <PreviewRow label={s.badge.dot}>
    {#each ["default", "success", "warning", "danger"] as const as variant (variant)}
      <Badge {variant} dot>
        {s.badge.label}
      </Badge>
    {/each}
  </PreviewRow>
</PreviewSection>
<PreviewSection id="progress" title={s.progress.title}>
  <div class="grid max-w-70 gap-5">
    {#each [0, 25, 60, 100] as value (value)}
      <Progress {value} label={s.progress.label} />
    {/each}
    <Progress value={40} aria-label={s.progress.noLabel} />
  </div>
</PreviewSection>
<PreviewSection id="spinner" title={s.spinner.title}>
  <PreviewRow label={copy.sizes.md}>
    {#each [16, 20, 24, 32] as const as size (size)}
      <Spinner {size} label={s.spinner.label} />
    {/each}
  </PreviewRow>
</PreviewSection>
<PreviewSection id="skeleton" title={s.skeleton.title}>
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
<PreviewSection id="empty-state" title={s.emptyState.title}>
  <div class="grid gap-6 md:grid-cols-2">
    <EmptyState class="max-w-90">
      <EmptyStateIcon>
        <FileStrokeIcon />
      </EmptyStateIcon>
      <EmptyStateTitle>
        {s.emptyState.firstUse.title}
      </EmptyStateTitle>
      <EmptyStateDescription>
        {s.emptyState.firstUse.description}
      </EmptyStateDescription>
      <Button size="sm">
        {s.emptyState.firstUse.action}
      </Button>
    </EmptyState>
    <EmptyState class="max-w-90">
      <EmptyStateIcon>
        <MagnifyingStrokeIcon />
      </EmptyStateIcon>
      <EmptyStateTitle>
        {s.emptyState.noResults.title}
      </EmptyStateTitle>
      <EmptyStateDescription>
        {s.emptyState.noResults.description}
      </EmptyStateDescription>
      <Button size="sm" variant="secondary">
        {s.emptyState.noResults.action}
      </Button>
    </EmptyState>
  </div>
</PreviewSection>
<PreviewSection id="toast" title={s.toast.title}>
  <ToastProvider label={s.toast.region}>
    <PreviewRow label={copy.states.default}>
      {#each TOAST_TONES as tone (tone)}
        <Button variant="secondary" size="sm" onclick={() => show(tone)}>
          {s.toast.show[tone]}
        </Button>
      {/each}
    </PreviewRow>
    {#each toasts as { id, tone } (id)}
      <Toast {tone} onOpenChange={(open) => !open && hide(id)}>
        <ToastBody>
          <ToastTitle>
            {s.toast.tones[tone].title}
          </ToastTitle>
          <ToastDescription>
            {s.toast.tones[tone].description}
          </ToastDescription>
        </ToastBody>
        <ToastAction altText={s.toast.actionAlt}>
          {s.toast.action}
        </ToastAction>
        <ToastClose aria-label={s.toast.close} />
      </Toast>
    {/each}
    <ToastViewport />
  </ToastProvider>
</PreviewSection>
