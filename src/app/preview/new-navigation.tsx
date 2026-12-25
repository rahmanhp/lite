import {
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
  ScrollProgressDemo,
  SpeedDialDemo,
  SwipeRowDemo,
  SwipeToConfirmDemo,
  ThemeToggleDemo,
  ThemeToggleStill,
  TreeViewDemo,
  UsageMeterDemo,
} from "@/components/docs/live-navigation";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { preview as copy } from "@/content/preview";
import { PreviewRow, PreviewSection } from "./preview-ui";

const s = copy.sections;
const st = copy.inputStates;

/** Navigation, overlays and feedback: the 21 components of the fourth wave of new components. */
export function NewNavigationPreview() {
  return (
    <>
      <PreviewSection id="speed-dial" title={s.speedDial.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <SpeedDialDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="action-bar" title={s.actionBar.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <ActionBarDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="floating-toolbar" title={s.floatingToolbar.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <FloatingToolbarDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="hold-to-confirm" title={s.holdToConfirm.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <HoldToConfirmDemo />
          </div>
        </PreviewRow>
        <PreviewRow label={st.other}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <HoldToConfirmDemo tone="primary" />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="swipe-to-confirm" title={s.swipeToConfirm.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <SwipeToConfirmDemo />
          </div>
        </PreviewRow>
        <PreviewRow label={st.other}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <SwipeToConfirmDemo disabled />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="swipe-row" title={s.swipeRow.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <SwipeRowDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="theme-toggle" title={s.themeToggle.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <ThemeToggleDemo />
          </div>
        </PreviewRow>
        <PreviewRow label={st.other}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <ThemeToggleStill value="light" />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="filter-builder" title={s.filterBuilder.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <FilterBuilderDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="image-cropper" title={s.imageCropper.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <ImageCropperDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="notification-center" title={s.notificationCenter.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <NotificationCenterDemo />
          </div>
        </PreviewRow>
        <PreviewRow label={st.other}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <NotificationCenterDemo list />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="status-indicator" title={s.statusIndicator.title}>
        <PreviewRow label={st.default}>
          {(["success", "warning", "danger", "info", "neutral"] as const).map((tone, i) => (
            <StatusIndicator key={tone} tone={tone} pulse={i === 0}>
              {tone}
            </StatusIndicator>
          ))}
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="usage-meter" title={s.usageMeter.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <UsageMeterDemo />
          </div>
        </PreviewRow>
        <PreviewRow label={st.other}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <UsageMeterDemo kind="parts" />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="countdown" title={s.countdown.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <CountdownDemo />
          </div>
        </PreviewRow>
        <PreviewRow label={st.other}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <CountdownDemo code />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="lightbox" title={s.lightbox.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <LightboxDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="morphing-dialog" title={s.morphingDialog.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <MorphingDialogDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="coachmark" title={s.coachmark.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <CoachmarkDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="page-header" title={s.pageHeader.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <PageHeaderDemo />
          </div>
        </PreviewRow>
        <PreviewRow label={st.other}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <PageHeaderDemo simple />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="tree-view" title={s.treeView.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <TreeViewDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="bottom-tab-bar" title={s.bottomTabBar.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <BottomTabBarDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="dock" title={s.dock.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <DockDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="scroll-progress" title={s.scrollProgress.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <ScrollProgressDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
    </>
  );
}
