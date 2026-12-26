import { ArrowClockwiseStrokeIcon, ArrowLeftStrokeIcon, ArrowRightStrokeIcon, ArrowsSquareOutStrokeIcon, LockStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Linking, TextInput } from "react-native";
import { useColors } from "@/lib/theme";
import { Page } from "@/lib/web-view";
import { Box, type BoxProps } from "./box";
import { Icon } from "./icon";
import { IconButton } from "./icon-button";
import { useInputText } from "./input";
import { Spinner } from "./spinner";
import { StatusMark } from "./status-mark";
import { Text } from "./text";

const LABELS = {
  preview: "Web preview",
  back: "Back",
  forward: "Forward",
  reload: "Reload",
  address: "Address",
  open: "Open in the browser",
  loading: "Loading the page",
  errorTitle: "The page did not load",
  errorText: "Check that it is running, then reload.",
};

export type WebPreviewProps = Omit<BoxProps, "children"> & {
  /** The page to show. */
  src?: string;
  /** Its HTML, instead of `src`. */
  html?: string;
  /** What the page is, for screen readers. */
  title: string;
  /** The text of the address bar. `src` when left out. */
  address?: string;
  /** Lets people type another address. Called on Go. */
  onAddressChange?: (address: string) => void;
  /** Back and Forward show up when one of them is set; one that is not set is off. */
  onBack?: () => void;
  onForward?: () => void;
  status?: "ready" | "loading" | "error";
  /** Shows a button that opens this address in the browser. */
  openHref?: string;
  labels?: Partial<typeof LABELS>;
};

/** A page inside the app, with an address bar. It needs `react-native-webview`, and fills its parent. */
export function WebPreview({ src, html, title, address, onAddressChange, onBack, onForward, status = "ready", openHref, labels, style, ...props }: WebPreviewProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const text = useInputText("sm", false);
  const [reloads, setReloads] = useState(0);
  const page = `${reloads}|${src ?? ""}|${html ?? ""}`;
  const [loaded, setLoaded] = useState<string>();
  const [failed, setFailed] = useState<string>();
  const shownAddress = address ?? src ?? "";
  const [draft, setDraft] = useState(shownAddress);
  const [lastAddress, setLastAddress] = useState(shownAddress);
  if (lastAddress !== shownAddress) {
    setLastAddress(shownAddress);
    setDraft(shownAddress);
  }
  const error = status === "error" || failed === page;
  const loading = !error && (status === "loading" || loaded !== page);
  return (
    <Box flex radius="card" border bg="bg" aria-label={l.preview} aria-busy={loading || undefined} style={[{ overflow: "hidden" }, style]} {...props}>
      <Box row align="center" gap={0.5} p={1.5} style={{ borderBottomWidth: 1, borderColor: colors.line }}>
        {(onBack || onForward) && (
          <>
            <IconButton size="sm" aria-label={l.back} disabled={!onBack} onPress={onBack}>
              <ArrowLeftStrokeIcon />
            </IconButton>
            <IconButton size="sm" aria-label={l.forward} disabled={!onForward} onPress={onForward}>
              <ArrowRightStrokeIcon />
            </IconButton>
          </>
        )}
        <IconButton size="sm" aria-label={loading ? l.loading : l.reload} onPress={() => setReloads(reloads + 1)}>
          {loading ? <Spinner size={18} color="fgMuted" /> : <ArrowClockwiseStrokeIcon />}
        </IconButton>
        <Box row flex align="center" gap={1.5} h={36} mx={1} px={3} radius="full" bg="muted">
          <Icon as={LockStrokeIcon} size={14} color="fgMuted" />
          <TextInput
            aria-label={l.address}
            value={draft}
            editable={Boolean(onAddressChange)}
            inputMode="url"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="go"
            selectTextOnFocus
            onChangeText={setDraft}
            onSubmitEditing={() => onAddressChange?.(draft.trim())}
            style={[text, { flex: 1, fontSize: 13, paddingVertical: 0 }]}
          />
        </Box>
        {openHref && (
          <IconButton size="sm" role="link" aria-label={l.open} onPress={() => void Linking.openURL(openHref)}>
            <ArrowsSquareOutStrokeIcon />
          </IconButton>
        )}
      </Box>
      {error ? (
        <Box flex align="center" justify="center" gap={1} p={6} bg="surface" role="alert">
          <StatusMark status="error" size={32} mb={2} />
          <Text variant="small" weight="medium">
            {l.errorTitle}
          </Text>
          <Text variant="small" color="fgMuted" align="center">
            {l.errorText}
          </Text>
        </Box>
      ) : (
        <Box flex bg="surface">
          <Page key={page} src={src} html={html} title={title} onLoad={() => setLoaded(page)} onError={() => setFailed(page)} />
        </Box>
      )}
    </Box>
  );
}
