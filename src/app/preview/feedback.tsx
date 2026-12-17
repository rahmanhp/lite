"use client";

import { CancelStrokeIcon, FileStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-react";
import { useState } from "react";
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
import { PreviewRow, PreviewSection } from "./preview-ui";

const s = copy.sections;
const TONES = ["info", "success", "warning", "danger"] as const;
const TOAST_TONES = ["default", "success", "danger"] as const;
type ToastTone = (typeof TOAST_TONES)[number];

/** Wave 2 (C4 Feedback): Alert, Badge, Progress, Spinner, Skeleton, Empty State, Toast. */
export function FeedbackPreview() {
  const [toasts, setToasts] = useState<{ id: number; tone: ToastTone }[]>([]);
  const show = (tone: ToastTone) => setToasts((list) => [...list, { id: Date.now(), tone }]);
  const hide = (id: number) => setToasts((list) => list.filter((t) => t.id !== id));

  return (
    <>
      <PreviewSection id="alert" title={s.alert.title}>
        <div className="grid max-w-120 gap-3">
          {TONES.map((tone) => (
            <Alert
              key={tone}
              tone={tone}
              action={
                <IconButton size="sm" aria-label={s.alert.close} className="-my-1.5 -mr-2 size-8">
                  <CancelStrokeIcon />
                </IconButton>
              }
            >
              <AlertTitle>{s.alert.tones[tone].title}</AlertTitle>
              <AlertDescription>{s.alert.tones[tone].description}</AlertDescription>
              <AlertActions>
                <Link href="#alert" tone="muted" className="text-fg">
                  {s.alert.action}
                </Link>
              </AlertActions>
            </Alert>
          ))}
        </div>
      </PreviewSection>

      <PreviewSection id="badge" title={s.badge.title}>
        {(["sm", "md"] as const).map((size) => (
          <PreviewRow key={size} label={copy.sizes[size]}>
            {(["default", "secondary", "outline", "success", "warning", "danger"] as const).map((variant) => (
              <Badge key={variant} variant={variant} size={size}>
                {s.badge.variants[variant]}
              </Badge>
            ))}
          </PreviewRow>
        ))}
        <PreviewRow label={s.badge.dot}>
          {(["default", "success", "warning", "danger"] as const).map((variant) => (
            <Badge key={variant} variant={variant} dot>
              {s.badge.label}
            </Badge>
          ))}
        </PreviewRow>
      </PreviewSection>

      <PreviewSection id="progress" title={s.progress.title}>
        <div className="grid max-w-70 gap-5">
          {[0, 25, 60, 100].map((value) => (
            <Progress key={value} value={value} label={s.progress.label} />
          ))}
          <Progress value={40} aria-label={s.progress.noLabel} />
        </div>
      </PreviewSection>

      <PreviewSection id="spinner" title={s.spinner.title}>
        <PreviewRow label={copy.sizes.md}>
          {([16, 20, 24, 32] as const).map((size) => (
            <Spinner key={size} size={size} label={s.spinner.label} />
          ))}
        </PreviewRow>
      </PreviewSection>

      <PreviewSection id="skeleton" title={s.skeleton.title}>
        <div className="grid gap-8 md:grid-cols-3">
          <div className="flex max-w-70 flex-col gap-2">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-[86%]" />
            <Skeleton className="h-3 w-[64%]" />
          </div>
          <div className="flex max-w-70 items-center gap-3">
            <Skeleton className="size-10 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-3 w-40" />
              <Skeleton className="h-3 w-25" />
            </div>
          </div>
          <div className="flex max-w-70 flex-col gap-3">
            <Skeleton className="h-35 w-full rounded-lg" />
            <Skeleton className="h-3.5 w-50" />
            <Skeleton className="h-3 w-35" />
          </div>
        </div>
      </PreviewSection>

      <PreviewSection id="empty-state" title={s.emptyState.title}>
        <div className="grid gap-6 md:grid-cols-2">
          <EmptyState className="max-w-90">
            <EmptyStateIcon>
              <FileStrokeIcon />
            </EmptyStateIcon>
            <EmptyStateTitle>{s.emptyState.firstUse.title}</EmptyStateTitle>
            <EmptyStateDescription>{s.emptyState.firstUse.description}</EmptyStateDescription>
            <Button size="sm">{s.emptyState.firstUse.action}</Button>
          </EmptyState>
          <EmptyState className="max-w-90">
            <EmptyStateIcon>
              <MagnifyingStrokeIcon />
            </EmptyStateIcon>
            <EmptyStateTitle>{s.emptyState.noResults.title}</EmptyStateTitle>
            <EmptyStateDescription>{s.emptyState.noResults.description}</EmptyStateDescription>
            <Button size="sm" variant="secondary">
              {s.emptyState.noResults.action}
            </Button>
          </EmptyState>
        </div>
      </PreviewSection>

      <PreviewSection id="toast" title={s.toast.title}>
        <ToastProvider label={s.toast.region}>
          <PreviewRow label={copy.states.default}>
            {TOAST_TONES.map((tone) => (
              <Button key={tone} variant="secondary" size="sm" onClick={() => show(tone)}>
                {s.toast.show[tone]}
              </Button>
            ))}
          </PreviewRow>
          {toasts.map(({ id, tone }) => (
            <Toast key={id} tone={tone} onOpenChange={(open) => !open && hide(id)}>
              <ToastBody>
                <ToastTitle>{s.toast.tones[tone].title}</ToastTitle>
                <ToastDescription>{s.toast.tones[tone].description}</ToastDescription>
              </ToastBody>
              <ToastAction altText={s.toast.actionAlt}>{s.toast.action}</ToastAction>
              <ToastClose aria-label={s.toast.close} />
            </Toast>
          ))}
          <ToastViewport />
        </ToastProvider>
      </PreviewSection>
    </>
  );
}
