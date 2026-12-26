import { Component, signal } from "@angular/core";
import { cancelStrokeIcon, fileStrokeIcon, magnifyingStrokeIcon } from "@liteds/icons-angular";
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
import { Icon } from "@/lib/icon";
import { PreviewRow } from "./preview-row";
import { PreviewSection } from "./preview-section";
import { ToastRoot } from "@/components/ui/toast";
import { Portal } from "@/lib/overlay";

const s = copy.sections;

const TONES = ["info", "success", "warning", "danger"] as const;

const TOAST_TONES = ["default", "success", "danger"] as const;

type ToastTone = (typeof TOAST_TONES)[number];

/** Wave 2 (C4 Feedback): Alert, Badge, Progress, Spinner, Skeleton, Empty State, Toast. */
@Component({
  selector: "app-feedback-preview",
  imports: [
    Alert,
    AlertActions,
    AlertDescription,
    AlertTitle,
    Badge,
    Button,
    EmptyState,
    EmptyStateDescription,
    EmptyStateIcon,
    EmptyStateTitle,
    Icon,
    IconButton,
    Link,
    Portal,
    PreviewRow,
    PreviewSection,
    Progress,
    Skeleton,
    Spinner,
    Toast,
    ToastAction,
    ToastBody,
    ToastClose,
    ToastDescription,
    ToastProvider,
    ToastRoot,
    ToastTitle,
    ToastViewport,
  ],
  host: { class: "contents" },
  template: `
    <app-preview-section id="alert" [title]="s.alert.title">
      <div class="grid max-w-120 gap-3">
        @for (tone of TONES; track tone) {
          <div liteAlert [tone]="tone" [action]="actionContent">
            <ng-template #actionContent>
              <button liteIconButton size="sm" [aria-label]="s.alert.close" class="-my-1.5 -mr-2 size-8">
                <svg [liteIcon]="cancelStrokeIcon"></svg>
              </button>
            </ng-template>
            <p liteAlertTitle>{{ s.alert.tones[tone].title }}</p>
            <div liteAlertDescription>{{ s.alert.tones[tone].description }}</div>
            <div liteAlertActions>
              <a liteLink href="#alert" tone="muted" class="text-fg">{{ s.alert.action }}</a>
            </div>
          </div>
        }
      </div>
    </app-preview-section>
    <app-preview-section id="badge" [title]="s.badge.title">
      @for (size of ["sm", "md"]; track size) {
        <app-preview-row [label]="copy.sizes[size]">
          @for (variant of ["default", "secondary", "outline", "success", "warning", "danger"]; track variant) {
            <span liteBadge [variant]="variant" [size]="size">{{ s.badge.variants[variant] }}</span>
          }
        </app-preview-row>
      }
      <app-preview-row [label]="s.badge.dot">
        @for (variant of ["default", "success", "warning", "danger"]; track variant) {
          <span liteBadge [variant]="variant" dot>{{ s.badge.label }}</span>
        }
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="progress" [title]="s.progress.title">
      <div class="grid max-w-70 gap-5">
        @for (value of [0, 25, 60, 100]; track value) {
          <div liteProgress [value]="value" [label]="s.progress.label"></div>
        }
        <div liteProgress [value]="40" [aria-label]="s.progress.noLabel"></div>
      </div>
    </app-preview-section>
    <app-preview-section id="spinner" [title]="s.spinner.title">
      <app-preview-row [label]="copy.sizes.md">
        @for (size of [16, 20, 24, 32]; track size) {
          <svg liteSpinner [size]="size" [label]="s.spinner.label"></svg>
        }
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="skeleton" [title]="s.skeleton.title">
      <div class="grid gap-8 md:grid-cols-3">
        <div class="flex max-w-70 flex-col gap-2">
          <div liteSkeleton class="h-3 w-full"></div>
          <div liteSkeleton class="h-3 w-[86%]"></div>
          <div liteSkeleton class="h-3 w-[64%]"></div>
        </div>
        <div class="flex max-w-70 items-center gap-3">
          <div liteSkeleton class="size-10 rounded-full"></div>
          <div class="flex flex-1 flex-col gap-2">
            <div liteSkeleton class="h-3 w-40"></div>
            <div liteSkeleton class="h-3 w-25"></div>
          </div>
        </div>
        <div class="flex max-w-70 flex-col gap-3">
          <div liteSkeleton class="h-35 w-full rounded-lg"></div>
          <div liteSkeleton class="h-3.5 w-50"></div>
          <div liteSkeleton class="h-3 w-35"></div>
        </div>
      </div>
    </app-preview-section>
    <app-preview-section id="empty-state" [title]="s.emptyState.title">
      <div class="grid gap-6 md:grid-cols-2">
        <div liteEmptyState class="max-w-90">
          <div liteEmptyStateIcon>
            <svg [liteIcon]="fileStrokeIcon"></svg>
          </div>
          <h3 liteEmptyStateTitle>{{ s.emptyState.firstUse.title }}</h3>
          <p liteEmptyStateDescription>{{ s.emptyState.firstUse.description }}</p>
          <button liteButton size="sm">{{ s.emptyState.firstUse.action }}</button>
        </div>
        <div liteEmptyState class="max-w-90">
          <div liteEmptyStateIcon>
            <svg [liteIcon]="magnifyingStrokeIcon"></svg>
          </div>
          <h3 liteEmptyStateTitle>{{ s.emptyState.noResults.title }}</h3>
          <p liteEmptyStateDescription>{{ s.emptyState.noResults.description }}</p>
          <button liteButton size="sm" variant="secondary">{{ s.emptyState.noResults.action }}</button>
        </div>
      </div>
    </app-preview-section>
    <app-preview-section id="toast" [title]="s.toast.title">
      <ng-container liteToastProvider [label]="s.toast.region">
        <app-preview-row [label]="copy.states.default">
          @for (tone of TOAST_TONES; track tone) {
            <button liteButton variant="secondary" size="sm" (click)="show(tone)">{{ s.toast.show[tone] }}</button>
          }
        </app-preview-row>
        @for (item of toasts(); track item.id) {
          @let id = item.id; @let tone = item.tone;
          <ng-container liteToastRoot (openChange)="!$event ? hide(id) : null"
            ><li *litePortal liteToast [tone]="tone">
              <div liteToastBody>
                <div liteToastTitle>{{ s.toast.tones[tone].title }}</div>
                <div liteToastDescription>{{ s.toast.tones[tone].description }}</div>
              </div>
              <button liteToastAction [altText]="s.toast.actionAlt">{{ s.toast.action }}</button>
              <button liteToastClose [aria-label]="s.toast.close"></button></li
          ></ng-container>
        }
        <div liteToastViewport></div>
      </ng-container>
    </app-preview-section>
  `,
})
export class FeedbackPreview {
  protected readonly toasts = signal<{ id: number; tone: ToastTone }[]>([]);
  protected show(tone: ToastTone) {
    this.toasts.set([...this.toasts(), { id: Date.now(), tone }]);
  }
  protected hide(id: number) {
    this.toasts.set(this.toasts().filter((t) => t.id !== id));
  }
  protected readonly s = s;
  protected readonly TONES = TONES;
  protected readonly cancelStrokeIcon = cancelStrokeIcon;
  protected readonly copy = copy;
  protected readonly fileStrokeIcon = fileStrokeIcon;
  protected readonly magnifyingStrokeIcon = magnifyingStrokeIcon;
  protected readonly TOAST_TONES = TOAST_TONES;
}
