import type { Metadata } from "next";
import NextLink from "next/link";
import { notFound } from "next/navigation";
import { SiteLogo } from "@/components/site-logo";
import { preview as copy } from "@/content/preview";
import { ActionsPreview } from "./actions";
import { AgentsPreview } from "./agents";
import { ChartsPreview } from "./charts";
import { ChatPreview } from "./chat";
import { DataPreview } from "./data";
import { DisplayPreview } from "./display";
import { DocsNavPreview } from "./docs-nav";
import { FeedbackPreview } from "./feedback";
import { FormsPreview } from "./forms";
import { InputsPreview } from "./inputs";
import { NewDataPreview } from "./new-data";
import { NewInputsPreview } from "./new-inputs";
import { EffectsPreview } from "./effects";
import { NewNavigationPreview } from "./new-navigation";
import { NavigationPreview } from "./navigation";
import { OverlaysPreview } from "./overlays";

/** Internal: never indexed, and a 404 on production (Vercel sets VERCEL_ENV at build time). */
export const metadata: Metadata = {
  title: copy.title,
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

const SECTIONS = [
  ["button", copy.sections.button.title],
  ["icon-button", copy.sections.iconButton.title],
  ["link", copy.sections.link.title],
  ["toggle", copy.sections.toggle.title],
  ["toggle-group", copy.sections.toggleGroup.title],
  ["button-group", copy.sections.buttonGroup.title],
  ["label", copy.sections.label.title],
  ["field", copy.sections.field.title],
  ["input", copy.sections.input.title],
  ["textarea", copy.sections.textarea.title],
  ["checkbox", copy.sections.checkbox.title],
  ["radio-group", copy.sections.radioGroup.title],
  ["switch", copy.sections.switch.title],
  ["select", copy.sections.select.title],
  ["combobox", copy.sections.combobox.title],
  ["slider", copy.sections.slider.title],
  ["input-otp", copy.sections.inputOtp.title],
  ["calendar", copy.sections.calendar.title],
  ["date-picker", copy.sections.datePicker.title],
  ["file-upload", copy.sections.fileUpload.title],
  ["alert", copy.sections.alert.title],
  ["badge", copy.sections.badge.title],
  ["progress", copy.sections.progress.title],
  ["spinner", copy.sections.spinner.title],
  ["skeleton", copy.sections.skeleton.title],
  ["empty-state", copy.sections.emptyState.title],
  ["toast", copy.sections.toast.title],
  ["dialog", copy.sections.dialog.title],
  ["alert-dialog", copy.sections.alertDialog.title],
  ["sheet", copy.sections.sheet.title],
  ["popover", copy.sections.popover.title],
  ["tooltip", copy.sections.tooltip.title],
  ["hover-card", copy.sections.hoverCard.title],
  ["dropdown-menu", copy.sections.dropdownMenu.title],
  ["context-menu", copy.sections.contextMenu.title],
  ["command", copy.sections.command.title],
  ["tabs", copy.sections.tabs.title],
  ["breadcrumb", copy.sections.breadcrumb.title],
  ["pagination", copy.sections.pagination.title],
  ["navigation-menu", copy.sections.navigationMenu.title],
  ["stepper", copy.sections.stepper.title],
  ["sidebar", copy.sections.sidebar.title],
  ["page-nav", copy.sections.pageNav.title],
  ["nav-drawer", copy.sections.navDrawer.title],
  ["card", copy.sections.card.title],
  ["avatar", copy.sections.avatar.title],
  ["separator", copy.sections.separator.title],
  ["kbd", copy.sections.kbd.title],
  ["accordion", copy.sections.accordion.title],
  ["collapsible", copy.sections.collapsible.title],
  ["aspect-ratio", copy.sections.aspectRatio.title],
  ["scroll-area", copy.sections.scrollArea.title],
  ["resizable", copy.sections.resizable.title],
  ["table", copy.sections.table.title],
  ["data-table", copy.sections.dataTable.title],
  ["code-block", copy.sections.codeBlock.title],
  ["chart", copy.sections.chart.title],
  ["prompt-input", copy.sections.promptInput.title],
  ["message", copy.sections.message.title],
  ["conversation", copy.sections.conversation.title],
  ["conversation-list", copy.sections.conversationList.title],
  ["message-actions", copy.sections.messageActions.title],
  ["branch-switcher", copy.sections.branchSwitcher.title],
  ["typing-indicator", copy.sections.typingIndicator.title],
  ["suggestions", copy.sections.suggestions.title],
  ["reasoning", copy.sections.reasoning.title],
  ["tool-call", copy.sections.toolCall.title],
  ["approval", copy.sections.approval.title],
  ["clarifying-question", copy.sections.clarifyingQuestion.title],
  ["sources", copy.sections.sources.title],
  ["attachment", copy.sections.attachment.title],
  ["model-picker", copy.sections.modelPicker.title],
  ["context-meter", copy.sections.contextMeter.title],
  ["plan", copy.sections.plan.title],
  ["task-list", copy.sections.taskList.title],
  ["checkpoint", copy.sections.checkpoint.title],
  ["queue", copy.sections.queue.title],
  ["agent-card", copy.sections.agentCard.title],
  ["subagent-tree", copy.sections.subagentTree.title],
  ["run-timeline", copy.sections.runTimeline.title],
  ["artifact-panel", copy.sections.artifactPanel.title],
  ["diff-viewer", copy.sections.diffViewer.title],
  ["terminal", copy.sections.terminal.title],
  ["stack-trace", copy.sections.stackTrace.title],
  ["test-results", copy.sections.testResults.title],
  ["web-preview", copy.sections.webPreview.title],
  ["voice-input", copy.sections.voiceInput.title],
  ["voice-orb", copy.sections.voiceOrb.title],
  ["transcript", copy.sections.transcript.title],
  ["image-generation", copy.sections.imageGeneration.title],
  ["workflow-canvas", copy.sections.workflowCanvas.title],
  ["number-input", copy.sections.numberInput.title],
  ["password-input", copy.sections.passwordInput.title],
  ["search-input", copy.sections.searchInput.title],
  ["tag-input", copy.sections.tagInput.title],
  ["phone-input", copy.sections.phoneInput.title],
  ["currency-input", copy.sections.currencyInput.title],
  ["mention-input", copy.sections.mentionInput.title],
  ["rich-text-editor", copy.sections.richTextEditor.title],
  ["time-picker", copy.sections.timePicker.title],
  ["color-picker", copy.sections.colorPicker.title],
  ["emoji-picker", copy.sections.emojiPicker.title],
  ["people-picker", copy.sections.peoplePicker.title],
  ["country-picker", copy.sections.countryPicker.title],
  ["rating", copy.sections.rating.title],
  ["inline-edit", copy.sections.inlineEdit.title],
  ["copy-field", copy.sections.copyField.title],
  ["signature-pad", copy.sections.signaturePad.title],
  ["keypad", copy.sections.keypad.title],
  ["checkbox-tree", copy.sections.checkboxTree.title],
  ["transfer-list", copy.sections.transferList.title],
  ["filter-chips", copy.sections.filterChips.title],
  ["poll", copy.sections.poll.title],
  ["split-button", copy.sections.splitButton.title],
  ["area-chart", copy.sections.areaChart.title],
  ["bar-chart", copy.sections.barChart.title],
  ["donut-chart", copy.sections.donutChart.title],
  ["sparkline", copy.sections.sparkline.title],
  ["radar-chart", copy.sections.radarChart.title],
  ["radial-chart", copy.sections.radialChart.title],
  ["scatter-chart", copy.sections.scatterChart.title],
  ["heatmap", copy.sections.heatmap.title],
  ["funnel-chart", copy.sections.funnelChart.title],
  ["gauge-chart", copy.sections.gaugeChart.title],
  ["treemap", copy.sections.treemap.title],
  ["waterfall-chart", copy.sections.waterfallChart.title],
  ["sankey-chart", copy.sections.sankeyChart.title],
  ["candlestick-chart", copy.sections.candlestickChart.title],
  ["bullet-chart", copy.sections.bulletChart.title],
  ["box-plot", copy.sections.boxPlot.title],
  ["speed-dial", copy.sections.speedDial.title],
  ["action-bar", copy.sections.actionBar.title],
  ["floating-toolbar", copy.sections.floatingToolbar.title],
  ["hold-to-confirm", copy.sections.holdToConfirm.title],
  ["swipe-to-confirm", copy.sections.swipeToConfirm.title],
  ["swipe-row", copy.sections.swipeRow.title],
  ["theme-toggle", copy.sections.themeToggle.title],
  ["filter-builder", copy.sections.filterBuilder.title],
  ["image-cropper", copy.sections.imageCropper.title],
  ["notification-center", copy.sections.notificationCenter.title],
  ["status-indicator", copy.sections.statusIndicator.title],
  ["usage-meter", copy.sections.usageMeter.title],
  ["countdown", copy.sections.countdown.title],
  ["lightbox", copy.sections.lightbox.title],
  ["morphing-dialog", copy.sections.morphingDialog.title],
  ["coachmark", copy.sections.coachmark.title],
  ["page-header", copy.sections.pageHeader.title],
  ["tree-view", copy.sections.treeView.title],
  ["bottom-tab-bar", copy.sections.bottomTabBar.title],
  ["dock", copy.sections.dock.title],
  ["scroll-progress", copy.sections.scrollProgress.title],
  ["timeline", copy.sections.timeline.title],
  ["carousel", copy.sections.carousel.title],
  ["sortable-list", copy.sections.sortableList.title],
  ["rolling-number", copy.sections.rollingNumber.title],
  ["image-compare", copy.sections.imageCompare.title],
  ["key-value-list", copy.sections.keyValueList.title],
  ["comparison-table", copy.sections.comparisonTable.title],
  ["json-viewer", copy.sections.jsonViewer.title],
  ["audio-player", copy.sections.audioPlayer.title],
  ["video-player", copy.sections.videoPlayer.title],
  ["event-calendar", copy.sections.eventCalendar.title],
  ["gantt", copy.sections.gantt.title],
  ["kanban", copy.sections.kanban.title],
  ["org-chart", copy.sections.orgChart.title],
  ["leaderboard", copy.sections.leaderboard.title],
  ["file-manager", copy.sections.fileManager.title],
  ["editable-grid", copy.sections.editableGrid.title],
  ["swipe-deck", copy.sections.swipeDeck.title],
  ["comment-thread", copy.sections.commentThread.title],
  ["activity-feed", copy.sections.activityFeed.title],
  ["reaction-bar", copy.sections.reactionBar.title],
  ["presence-bar", copy.sections.presenceBar.title],
  ["live-cursors", copy.sections.liveCursors.title],
  ["version-history", copy.sections.versionHistory.title],
  ["marquee", copy.sections.marquee.title],
  ["bento-grid", copy.sections.bentoGrid.title],
  ["text-reveal", copy.sections.textReveal.title],
  ["text-shimmer", copy.sections.textShimmer.title],
  ["text-scramble", copy.sections.textScramble.title],
  ["text-morph", copy.sections.textMorph.title],
  ["typewriter", copy.sections.typewriter.title],
  ["gradient-text", copy.sections.gradientText.title],
  ["blur-fade", copy.sections.blurFade.title],
  ["animated-list", copy.sections.animatedList.title],
  ["animated-beam", copy.sections.animatedBeam.title],
  ["border-beam", copy.sections.borderBeam.title],
  ["spotlight-card", copy.sections.spotlightCard.title],
  ["tilt-card", copy.sections.tiltCard.title],
  ["magnetic-button", copy.sections.magneticButton.title],
  ["ripple-button", copy.sections.rippleButton.title],
  ["shimmer-button", copy.sections.shimmerButton.title],
  ["dot-pattern", copy.sections.dotPattern.title],
  ["grid-pattern", copy.sections.gridPattern.title],
  ["particles", copy.sections.particles.title],
  ["confetti", copy.sections.confetti.title],
  ["globe", copy.sections.globe.title],
  ["device-mock", copy.sections.deviceMock.title],
  ["progressive-blur", copy.sections.progressiveBlur.title],
  ["testimonial-card", copy.sections.testimonialCard.title],
  ["orbiting-circles", copy.sections.orbitingCircles.title],
] as const;

export default function PreviewPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return (
    <div className="mx-auto flex w-full max-w-360 flex-col gap-10 px-5 py-8 sm:px-8 xl:px-20">
      <header>
        <NextLink href="/" className="inline-flex rounded-sm">
          <SiteLogo />
        </NextLink>
      </header>
      <div className="flex flex-col gap-3">
        <h1 className="text-h1-mobile md:text-h1">{copy.title}</h1>
        <p className="max-w-150 text-body text-fg-muted">{copy.lead}</p>
      </div>
      <nav aria-label={copy.nav}>
        <ul className="flex flex-wrap gap-x-4 gap-y-2 text-small">
          {SECTIONS.map(([id, title]) => (
            <li key={id}>
              <a href={`#${id}`} className="rounded-sm text-link hover:underline">
                {title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <main className="flex flex-col gap-10 pb-16">
        <ActionsPreview />
        <FormsPreview />
        <InputsPreview />
        <FeedbackPreview />
        <OverlaysPreview />
        <NavigationPreview />
        <DocsNavPreview />
        <DisplayPreview />
        <DataPreview />
        <ChatPreview />
        <AgentsPreview />
        <NewInputsPreview />
        <ChartsPreview />
        <NewNavigationPreview />
        <NewDataPreview />
        <EffectsPreview />
      </main>
    </div>
  );
}
