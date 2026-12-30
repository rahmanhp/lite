import type { MDXComponents } from "mdx/types";
import { LinkStrokeIcon } from "@liteds/icons-react";
import NextLink from "next/link";
import { type ComponentProps, Fragment, type ReactNode } from "react";
import { BlockPreview } from "@/components/docs/block-preview";
import { Callout } from "@/components/docs/callout";
import { FigmaKits, LogoStats, ReleaseNotes } from "@/components/docs/resources";
import { CardGrid, DocCard } from "@/components/docs/cards";
import { Categories, NativePreview, Sample } from "@/components/docs/catalog";
import { DocCode, frameworksOf } from "@/components/docs/code";
import { Do, DoDont, Dont, Preview } from "@/components/docs/demo";
import {
  Duration,
  Durations,
  IconGrid,
  IconSizes,
  Level,
  Levels,
  MaterialStage,
  RadiusScale,
  RadiusTile,
  SpaceRow,
  SpacingScale,
  Specimen,
  TypeRow,
  TypeScale,
} from "@/components/docs/foundations";
import { Step, Steps } from "@/components/docs/steps";
import { CalendarDemo, DataTableDemo, FileUploadDemo, MenuDemo, ToastDemo } from "@/components/docs/live";
import {
  AgentCardDemo,
  ArtifactPanelDemo,
  CheckpointDemo,
  DiffViewerDemo,
  ImageGenerationDemo,
  PlanDemo,
  QueueDemo,
  RunTimelineDemo,
  StackTraceDemo,
  SubagentTreeDemo,
  TaskListDemo,
  TerminalDemo,
  TestResultsDemo,
  TranscriptDemo,
  VoiceInputDemo,
  VoiceOrbDemo,
  WebPreviewDemo,
  WorkflowCanvasDemo,
} from "@/components/docs/live-agents";
import {
  ApprovalDemo,
  AttachmentDemo,
  BranchSwitcherDemo,
  ClarifyingQuestionDemo,
  ConversationDemo,
  ConversationListDemo,
  MessageActionsDemo,
  ModelPickerDemo,
  PromptInputDemo,
  ToolCallRetryDemo,
} from "@/components/docs/live-chat";
import { AmountKeypadDemo, EmojiPanelDemo, EmojiPickerDemo, FilterChipsDemo, InlineEditDemo, KeypadDemo, RichTextEditorDemo } from "@/components/docs/live-inputs";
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
import {
  ActivityFeedDemo,
  AudioPlayerDemo,
  CarouselDemo,
  CommentThreadDemo,
  ComparisonTableDemo,
  EditableGridDemo,
  EventCalendarDemo,
  FileManagerDemo,
  GanttDemo,
  ImageCompareDemo,
  JsonViewerDemo,
  KanbanDemo,
  KeyValueListDemo,
  LeaderboardDemo,
  LiveCursorsDemo,
  OrgChartDemo,
  PresenceBarDemo,
  ReactionBarDemo,
  RollingNumberDemo,
  SortableListDemo,
  SwipeDeckDemo,
  TimelineDemo,
  VersionHistoryDemo,
  VideoPlayerDemo,
} from "@/components/docs/live-data";
import {
  AnimatedBeamDemo,
  AnimatedListDemo,
  BentoGridDemo,
  BlurFadeDemo,
  BorderBeamDemo,
  ConfettiDemo,
  DeviceMockDemo,
  DotPatternDemo,
  GlobeDemo,
  GradientTextDemo,
  GridPatternDemo,
  MagneticButtonDemo,
  MarqueeDemo,
  OrbitingCirclesDemo,
  ParticlesDemo,
  ProgressiveBlurDemo,
  SpotlightCardDemo,
  TestimonialCardDemo,
  TextMorphDemo,
  TextRevealDemo,
  TextScrambleDemo,
  TextShimmerDemo,
  TiltCardDemo,
  TypewriterDemo,
} from "@/components/docs/live-effects";
import { ButtonPreview } from "@/components/docs/samples/button";
import { Check, CheckList, InstallBox, Instead, MorePages, StackTable, Tick, UseCard, UseCards } from "@/components/docs/sections";
import { DOC_ICONS, UI_COMPONENTS } from "@/components/docs/mdx-ui";
import { ElevationCard, Swatch, Swatches, TypeSample } from "@/components/docs/tokens";
import { FRAMEWORK_IDS, FRAMEWORKS } from "@/lib/frameworks";
import { SiteLogo } from "@/components/site-logo";
import { ContrastChecker } from "@/components/tools/contrast-checker";
import { PaletteGenerator } from "@/components/tools/palette-generator";
import { ThemeEditor } from "@/components/tools/theme-editor";
import { TokenConverter } from "@/components/tools/token-converter";
import { TypeScaleTool } from "@/components/tools/type-scale";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { codeHref } from "@/lib/code-links";
import { headingId, textOf } from "@/lib/docs";

/** A link that leaves the site opens in a new tab and says so to screen readers. */
function A({ href = "", children, className, ...props }: ComponentProps<"a">) {
  const classes = cn("rounded-sm text-link underline decoration-link/40 underline-offset-4 transition-colors hover:decoration-current", className);
  if (href.startsWith("http")) {
    return (
      <a href={href} target="_blank" rel="noopener" className={classes} {...props}>
        {children}
        <span className="sr-only"> {copy.footer.newTab}</span>
      </a>
    );
  }
  return (
    <NextLink href={href} className={classes}>
      {children}
    </NextLink>
  );
}

/**
 * Inline code. It wraps instead of widening the page or a table on small screens: it may break before a dot or after a
 * slash (`Widget.Material3.Button`, `@liteds/icons-react`), and anywhere when a part is still too long. A package or
 * export name links to its docs page (`codeHref`), except on that page itself (`currentHref`).
 */
export function InlineCode({ className, children, currentHref, ...props }: ComponentProps<"code"> & { currentHref?: string }) {
  const href = !className && typeof children === "string" ? codeHref(children, currentHref) : null;
  const code = (
    <code
      className={cn(
        "rounded-sm bg-muted box-decoration-clone px-1 py-0.5 font-mono text-code wrap-anywhere",
        href ? "text-link" : "text-fg",
        className,
      )}
      {...props}
    >
      {typeof children === "string" ? withBreaks(children) : children}
    </code>
  );
  return href ? <A href={href}>{code}</A> : code;
}

/** The package of each framework that has the component, in the line under the first example of its page. */
export function WebPackages({ page }: { page?: string }) {
  return (page ? frameworksOf(page) : FRAMEWORK_IDS).map((id, i) => (
    <Fragment key={id}>
      {i > 0 && " · "}
      {FRAMEWORKS[id].name}: <InlineCode>{FRAMEWORKS[id].package}</InlineCode>
    </Fragment>
  ));
}

/** Inline code text with a line-break chance (`<wbr>`) before each dot and after each slash. */
function withBreaks(text: string): ReactNode {
  const parts = text.split(/(?<=\/)|(?<=.)(?=\.)/);
  return parts.length < 2 ? text : parts.flatMap((part, i) => (i ? [<wbr key={i} />, part] : [part]));
}

/** Typography of docs pages (Figma Application docs frames), applied to the Markdown in every MDX file. */
const components: MDXComponents = {
  h2: ({ children, className, ...props }) => {
    const text = textOf(children);
    const id = headingId(text);
    // The link sits beside the heading (not inside it), so the heading's accessible name stays just its text.
    return (
      <div data-heading="" className="group mt-12 flex items-center gap-2 border-t border-line pt-8 first:mt-0">
        <h2 id={id} className={cn("scroll-mt-24 text-h2 text-fg", className)} {...props}>
          {children}
        </h2>
        <a
          href={`#${id}`}
          aria-label={`${copy.docs.anchor}: ${text}`}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-sm text-fg-muted opacity-0 transition-opacity group-hover:opacity-100 pointer-coarse:opacity-100 hover:text-link focus-visible:opacity-100"
        >
          <LinkStrokeIcon aria-hidden="true" className="size-5" />
        </a>
      </div>
    );
  },
  h3: ({ className, ...props }) => <h3 className={cn("mt-6 text-h5 font-semibold text-fg", className)} {...props} />,
  p: ({ className, ...props }) => <p className={cn("mt-5 text-body text-fg-muted", className)} {...props} />,
  ul: ({ className, ...props }) => <ul className={cn("mt-5 flex flex-col gap-2.5", className)} {...props} />,
  ol: ({ className, ...props }) => (
    <ol className={cn("mt-5 flex list-decimal flex-col gap-2.5 pl-5 text-body text-fg marker:text-fg-muted", className)} {...props} />
  ),
  li: ({ className, ...props }) => (
    <li
      className={cn(
        "text-body text-fg [ul>&]:relative [ul>&]:pl-4.5 [ul>&]:before:absolute [ul>&]:before:top-[0.6em] [ul>&]:before:left-0 [ul>&]:before:size-1.5 [ul>&]:before:rounded-full [ul>&]:before:bg-primary",
        className,
      )}
      {...props}
    />
  ),
  a: A,
  strong: ({ className, ...props }) => <strong className={cn("font-semibold text-fg", className)} {...props} />,
  code: (props) => <InlineCode {...props} />,
  pre: DocCode,
  table: ({ className, ...props }) => (
    // Focusable so keyboard users can scroll a wide table sideways on small screens.
    <div tabIndex={0} className="mt-5 overflow-x-auto rounded-lg border border-line">
      <table className={cn("w-full border-collapse text-left text-small", className)} {...props} />
    </div>
  ),
  th: ({ className, ...props }) => (
    <th className={cn("bg-surface px-4 py-3 text-caption font-medium whitespace-nowrap text-fg-muted", className)} {...props} />
  ),
  td: ({ className, ...props }) => <td className={cn("border-t border-line px-4 py-3 text-fg-muted first:text-fg", className)} {...props} />,
  // Docs blocks (src/components/docs)
  CardGrid,
  DocCard,
  Categories,
  BlockPreview,
  WebPackages,
  FigmaKits,
  LogoStats,
  ReleaseNotes,
  // Component and block pages (src/components/docs/sections.tsx)
  ButtonPreview,
  InstallBox,
  UseCards,
  UseCard,
  CheckList,
  Check,
  Tick,
  Instead,
  StackTable,
  MorePages,
  // Tools (src/components/tools)
  PaletteGenerator,
  ContrastChecker,
  TypeScaleTool,
  TokenConverter,
  ThemeEditor,
  Callout,
  Steps,
  Step,
  Preview,
  DoDont,
  Do,
  Dont,
  Swatches,
  Swatch,
  TypeSample,
  ElevationCard,
  Specimen,
  TypeScale,
  TypeRow,
  SpacingScale,
  SpaceRow,
  RadiusScale,
  RadiusTile,
  Levels,
  Level,
  MaterialStage,
  Durations,
  Duration,
  IconGrid,
  IconSizes,
  MenuDemo,
  ToastDemo,
  CalendarDemo,
  NativePreview,
  Sample,
  DataTableDemo,
  FileUploadDemo,
  ApprovalDemo,
  AttachmentDemo,
  BranchSwitcherDemo,
  ClarifyingQuestionDemo,
  ConversationDemo,
  ConversationListDemo,
  MessageActionsDemo,
  ModelPickerDemo,
  PromptInputDemo,
  ToolCallRetryDemo,
  AgentCardDemo,
  ArtifactPanelDemo,
  CheckpointDemo,
  DiffViewerDemo,
  ImageGenerationDemo,
  PlanDemo,
  QueueDemo,
  RunTimelineDemo,
  StackTraceDemo,
  SubagentTreeDemo,
  TaskListDemo,
  TerminalDemo,
  TestResultsDemo,
  TranscriptDemo,
  VoiceInputDemo,
  VoiceOrbDemo,
  WebPreviewDemo,
  WorkflowCanvasDemo,
  AmountKeypadDemo,
  EmojiPanelDemo,
  EmojiPickerDemo,
  FilterChipsDemo,
  InlineEditDemo,
  KeypadDemo,
  RichTextEditorDemo,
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
  ActivityFeedDemo,
  AudioPlayerDemo,
  CarouselDemo,
  CommentThreadDemo,
  ComparisonTableDemo,
  EditableGridDemo,
  EventCalendarDemo,
  FileManagerDemo,
  GanttDemo,
  ImageCompareDemo,
  JsonViewerDemo,
  KanbanDemo,
  KeyValueListDemo,
  LeaderboardDemo,
  LiveCursorsDemo,
  OrgChartDemo,
  PresenceBarDemo,
  ReactionBarDemo,
  RollingNumberDemo,
  SortableListDemo,
  SwipeDeckDemo,
  TimelineDemo,
  VersionHistoryDemo,
  VideoPlayerDemo,
  AnimatedBeamDemo,
  AnimatedListDemo,
  BentoGridDemo,
  BlurFadeDemo,
  BorderBeamDemo,
  ConfettiDemo,
  DeviceMockDemo,
  DotPatternDemo,
  GlobeDemo,
  GradientTextDemo,
  GridPatternDemo,
  MagneticButtonDemo,
  MarqueeDemo,
  OrbitingCirclesDemo,
  ParticlesDemo,
  ProgressiveBlurDemo,
  SpotlightCardDemo,
  TestimonialCardDemo,
  TextMorphDemo,
  TextRevealDemo,
  TextScrambleDemo,
  TextShimmerDemo,
  TiltCardDemo,
  TypewriterDemo,
  SiteLogo,
  // Every Lite web component, for the live examples on the Components / Web pages.
  ...UI_COMPONENTS,
  ...DOC_ICONS,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
