import type { MDXComponents } from "mdx/types";
import { LinkStrokeIcon } from "@liteds/icons-react";
import NextLink from "next/link";
import type { ComponentProps } from "react";
import { BlockPreview } from "@/components/docs/block-preview";
import { Callout } from "@/components/docs/callout";
import { FigmaKits, LogoStats, ReleaseNotes } from "@/components/docs/resources";
import { CardGrid, DocCard } from "@/components/docs/cards";
import { ComponentGrid, ComponentTile, PlatformCard, PlatformTabs } from "@/components/docs/catalog";
import { DocCode } from "@/components/docs/code";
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
import { MenuDemo, ToastDemo } from "@/components/docs/live";
import { ElevationCard, Swatch, Swatches, TypeSample } from "@/components/docs/tokens";
import { SiteLogo } from "@/components/site-logo";
import { ContrastChecker } from "@/components/tools/contrast-checker";
import { PaletteGenerator } from "@/components/tools/palette-generator";
import { ThemeEditor } from "@/components/tools/theme-editor";
import { TokenConverter } from "@/components/tools/token-converter";
import { TypeScaleTool } from "@/components/tools/type-scale";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@/components/ui/empty-state";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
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

/** Typography of docs pages (Figma Application docs frames), applied to the Markdown in every MDX file. */
const components: MDXComponents = {
  h2: ({ children, className, ...props }) => {
    const text = textOf(children);
    const id = headingId(text);
    // The link sits beside the heading (not inside it), so the heading's accessible name stays just its text.
    return (
      <div className="group mt-12 flex items-center gap-2 border-t border-line pt-8 first:mt-0">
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
  code: ({ className, ...props }) => (
    <code className={cn("rounded-sm bg-muted px-1 py-0.5 font-mono text-code text-fg", className)} {...props} />
  ),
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
  ComponentGrid,
  ComponentTile,
  PlatformCard,
  PlatformTabs,
  BlockPreview,
  FigmaKits,
  LogoStats,
  ReleaseNotes,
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
  // Components shown in previews
  Alert,
  AlertTitle,
  AlertDescription,
  Badge,
  Button,
  Input,
  Switch,
  SiteLogo,
  Avatar,
  AvatarFallback,
  Checkbox,
  EmptyState,
  EmptyStateIcon,
  EmptyStateTitle,
  EmptyStateDescription,
  Field,
  FieldLabel,
  FieldControl,
  FieldMessage,
  IconButton,
  Progress,
  Skeleton,
  Spinner,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
