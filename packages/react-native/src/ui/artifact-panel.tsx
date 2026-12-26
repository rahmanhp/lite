import { CancelStrokeIcon, DownloadSimpleStrokeIcon, FileTextStrokeIcon, FullscreenEnterStrokeIcon, FullscreenExitStrokeIcon } from "@liteds/icons-react-native";
import { useState, type ReactNode } from "react";
import { ScrollView } from "react-native";
import { useAnnounce } from "@/lib/announce";
import { useColors } from "@/lib/theme";
import { Tile } from "@/lib/tile";
import { Box, type BoxProps } from "./box";
import { BranchSwitcher } from "./branch-switcher";
import { CopyButton } from "./code-block";
import { IconButton } from "./icon-button";
import { Spinner } from "./spinner";
import { Tabs, TabsList, TabsTrigger } from "./tabs";
import { Text } from "./text";

const LABELS = {
  preview: "Preview",
  code: "Code",
  view: "View",
  copy: "Copy",
  copied: "Copied",
  download: "Download",
  expand: "Full screen",
  collapse: "Exit full screen",
  close: "Close",
  writing: "Writing",
};

export type ArtifactPanelProps = Omit<BoxProps, "children"> & {
  title: string;
  /** The kind of work, such as "Document" or "Web page". */
  type?: string;
  icon?: ReactNode;
  /** The finished work, as people will see it. */
  preview?: ReactNode;
  /** Its source. With both, Preview and Code show up as two views. */
  code?: string;
  /** Highlighted code, shown instead of the plain `code`. */
  codeView?: ReactNode;
  /** `writing` shows a spinner next to the type while the work comes in. */
  status?: "ready" | "writing";
  /** The version on screen, from 0, and how many there are. */
  version?: number;
  versions?: number;
  onVersionChange?: (version: number) => void;
  /** Shows Download when set: save or share the file. */
  onDownload?: () => void;
  /** Shows Full screen when set. */
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** Shows Close when set. */
  onClose?: () => void;
  labels?: Partial<typeof LABELS>;
};

/** What the assistant made, in its own panel: the result, its source and its versions. It fills its parent. */
export function ArtifactPanel({ title, type, icon, preview, code, codeView, status = "ready", version = 0, versions = 1, onVersionChange, onDownload, expanded = false, onExpandedChange, onClose, labels, style, ...props }: ArtifactPanelProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const [view, setView] = useState(preview === undefined ? "code" : "preview");
  const both = preview !== undefined && code !== undefined;
  const writing = status === "writing";
  useAnnounce(writing ? l.writing : type);
  return (
    <Box flex radius="card" border bg="bg" aria-label={title} style={[{ overflow: "hidden" }, style]} {...props}>
      <Box gap={2} py={2} pl={3} pr={1} style={{ borderBottomWidth: 1, borderColor: colors.line }}>
        <Box row align="center" gap={2.5}>
          <Tile bg="primarySubtle" color="link" iconSize={18}>
            {writing ? <Spinner size={18} /> : (icon ?? <FileTextStrokeIcon />)}
          </Tile>
          <Box flex>
            <Text variant="small" weight="medium" truncate>
              {title}
            </Text>
            {(writing || type) && (
              <Text variant="caption" color="fgMuted" truncate>
                {writing ? l.writing : type}
              </Text>
            )}
          </Box>
          {onExpandedChange && (
            <IconButton size="sm" color="fgMuted" aria-label={expanded ? l.collapse : l.expand} onPress={() => onExpandedChange(!expanded)}>
              {expanded ? <FullscreenExitStrokeIcon /> : <FullscreenEnterStrokeIcon />}
            </IconButton>
          )}
          {onClose && (
            <IconButton size="sm" color="fgMuted" aria-label={l.close} onPress={onClose}>
              <CancelStrokeIcon />
            </IconButton>
          )}
        </Box>
        {(both || versions > 1 || code !== undefined || onDownload) && (
          <Box row align="center" justify="between" gap={2}>
            {both ? (
              <Tabs value={view} onValueChange={setView} w={190}>
                <TabsList variant="pill" aria-label={l.view}>
                  <TabsTrigger value="preview">
                    {l.preview}
                  </TabsTrigger>
                  <TabsTrigger value="code">
                    {l.code}
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            ) : (
              <Box />
            )}
            <Box row align="center">
              <BranchSwitcher index={version} count={versions} onIndexChange={onVersionChange} />
              {code !== undefined && <CopyButton text={code} label={l.copy} copiedLabel={l.copied} />}
              {onDownload && (
                <IconButton size="sm" color="fgMuted" aria-label={l.download} onPress={onDownload}>
                  <DownloadSimpleStrokeIcon />
                </IconButton>
              )}
            </Box>
          </Box>
        )}
      </Box>
      {view === "preview" && preview !== undefined ? (
        <ScrollView style={{ flex: 1 }}>{preview}</ScrollView>
      ) : (
        <ScrollView style={{ flex: 1 }}>
          <ScrollView horizontal contentContainerStyle={{ padding: 16 }}>
            <Text variant="code" selectable>
              {codeView ?? code}
            </Text>
          </ScrollView>
        </ScrollView>
      )}
    </Box>
  );
}
