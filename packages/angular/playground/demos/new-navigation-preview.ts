import { Component } from "@angular/core";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { preview as copy } from "@/content/preview";
import { ActionBarDemo } from "./action-bar-demo";
import { BottomTabBarDemo } from "./bottom-tab-bar-demo";
import { CoachmarkDemo } from "./coachmark-demo";
import { CountdownDemo } from "./countdown-demo";
import { DockDemo } from "./dock-demo";
import { FilterBuilderDemo } from "./filter-builder-demo";
import { FloatingToolbarDemo } from "./floating-toolbar-demo";
import { HoldToConfirmDemo } from "./hold-to-confirm-demo";
import { ImageCropperDemo } from "./image-cropper-demo";
import { LightboxDemo } from "./lightbox-demo";
import { MorphingDialogDemo } from "./morphing-dialog-demo";
import { NotificationCenterDemo } from "./notification-center-demo";
import { PageHeaderDemo } from "./page-header-demo";
import { PreviewRow } from "./preview-row";
import { PreviewSection } from "./preview-section";
import { ScrollProgressDemo } from "./scroll-progress-demo";
import { SpeedDialDemo } from "./speed-dial-demo";
import { SwipeRowDemo } from "./swipe-row-demo";
import { SwipeToConfirmDemo } from "./swipe-to-confirm-demo";
import { ThemeToggleDemo } from "./theme-toggle-demo";
import { ThemeToggleStill } from "./theme-toggle-still";
import { TreeViewDemo } from "./tree-view-demo";
import { UsageMeterDemo } from "./usage-meter-demo";

const s = copy.sections;

const st = copy.inputStates;

@Component({
  selector: "app-new-navigation-preview",
  imports: [
    ActionBarDemo,
    BottomTabBarDemo,
    CoachmarkDemo,
    CountdownDemo,
    DockDemo,
    FilterBuilderDemo,
    FloatingToolbarDemo,
    HoldToConfirmDemo,
    ImageCropperDemo,
    LightboxDemo,
    MorphingDialogDemo,
    NotificationCenterDemo,
    PageHeaderDemo,
    PreviewRow,
    PreviewSection,
    ScrollProgressDemo,
    SpeedDialDemo,
    StatusIndicator,
    SwipeRowDemo,
    SwipeToConfirmDemo,
    ThemeToggleDemo,
    ThemeToggleStill,
    TreeViewDemo,
    UsageMeterDemo,
  ],
  host: { class: "contents" },
  template: `
    <app-preview-section id="speed-dial" [title]="s.speedDial.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-speed-dial-demo></app-speed-dial-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="action-bar" [title]="s.actionBar.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-action-bar-demo></app-action-bar-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="floating-toolbar" [title]="s.floatingToolbar.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-floating-toolbar-demo></app-floating-toolbar-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="hold-to-confirm" [title]="s.holdToConfirm.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-hold-to-confirm-demo></app-hold-to-confirm-demo>
        </div>
      </app-preview-row>
      <app-preview-row [label]="st.other">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-hold-to-confirm-demo tone="primary"></app-hold-to-confirm-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="swipe-to-confirm" [title]="s.swipeToConfirm.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-swipe-to-confirm-demo></app-swipe-to-confirm-demo>
        </div>
      </app-preview-row>
      <app-preview-row [label]="st.other">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-swipe-to-confirm-demo disabled></app-swipe-to-confirm-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="swipe-row" [title]="s.swipeRow.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-swipe-row-demo></app-swipe-row-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="theme-toggle" [title]="s.themeToggle.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-theme-toggle-demo></app-theme-toggle-demo>
        </div>
      </app-preview-row>
      <app-preview-row [label]="st.other">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-theme-toggle-still value="light"></app-theme-toggle-still>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="filter-builder" [title]="s.filterBuilder.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-filter-builder-demo></app-filter-builder-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="image-cropper" [title]="s.imageCropper.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-image-cropper-demo></app-image-cropper-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="notification-center" [title]="s.notificationCenter.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-notification-center-demo></app-notification-center-demo>
        </div>
      </app-preview-row>
      <app-preview-row [label]="st.other">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-notification-center-demo list></app-notification-center-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="status-indicator" [title]="s.statusIndicator.title">
      <app-preview-row [label]="st.default">
        @for (tone of ["success", "warning", "danger", "info", "neutral"]; track tone; let i = $index) {
          <span liteStatusIndicator [tone]="tone" [pulse]="i === 0">{{ tone }}</span>
        }
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="usage-meter" [title]="s.usageMeter.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-usage-meter-demo></app-usage-meter-demo>
        </div>
      </app-preview-row>
      <app-preview-row [label]="st.other">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-usage-meter-demo kind="parts"></app-usage-meter-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="countdown" [title]="s.countdown.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-countdown-demo></app-countdown-demo>
        </div>
      </app-preview-row>
      <app-preview-row [label]="st.other">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-countdown-demo code></app-countdown-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="lightbox" [title]="s.lightbox.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-lightbox-demo></app-lightbox-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="morphing-dialog" [title]="s.morphingDialog.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-morphing-dialog-demo></app-morphing-dialog-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="coachmark" [title]="s.coachmark.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-coachmark-demo></app-coachmark-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="page-header" [title]="s.pageHeader.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-page-header-demo></app-page-header-demo>
        </div>
      </app-preview-row>
      <app-preview-row [label]="st.other">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-page-header-demo simple></app-page-header-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="tree-view" [title]="s.treeView.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-tree-view-demo></app-tree-view-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="bottom-tab-bar" [title]="s.bottomTabBar.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-bottom-tab-bar-demo></app-bottom-tab-bar-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="dock" [title]="s.dock.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-dock-demo></app-dock-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="scroll-progress" [title]="s.scrollProgress.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-scroll-progress-demo></app-scroll-progress-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
  `,
})
export class NewNavigationPreview {
  protected readonly s = s;
  protected readonly st = st;
}
