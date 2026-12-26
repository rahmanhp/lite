import {
  CodeStrokeIcon,
  LinkSimpleStrokeIcon,
  ListBulletStrokeIcon,
  ListNumbersStrokeIcon,
  QuotesLeftStrokeIcon,
  RedoStrokeIcon,
  TextBoldStrokeIcon,
  TextH2StrokeIcon,
  TextH3StrokeIcon,
  TextItalicStrokeIcon,
  TextStrikeStrokeIcon,
  TextUnderlineStrokeIcon,
  UndoStrokeIcon,
  type LiteIcon,
} from "@liteds/icons-react-native";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Platform, ScrollView, TextInput, type TextStyle } from "react-native";
import { CenterPanel } from "@/lib/overlay";
import { blocksOf, edited, fromHtml, kindAt, markersOf, marksAt, replace, restyled, safeLink, shownText, toHtml, toShown, toText, turned, type BlockKind, type Draft, type Mark, type Marks } from "@/lib/rich-text";
import { fontOf, TYPE, useLiteTheme, type Theme } from "@/lib/theme";
import { Box } from "./box";
import { Button } from "./button";
import { useFieldControl } from "./field";
import { Icon } from "./icon";
import { Input } from "./input";
import { Pressable } from "./pressable";
import { Text } from "./text";

const LABELS = {
  toolbar: "Formatting",
  bold: "Bold",
  italic: "Italic",
  underline: "Underline",
  strike: "Strikethrough",
  heading2: "Heading",
  heading3: "Subheading",
  bulletList: "Bulleted list",
  orderedList: "Numbered list",
  blockquote: "Quote",
  code: "Code",
  link: "Link",
  address: "Web address",
  apply: "Apply",
  removeLink: "Remove",
  undo: "Undo",
  redo: "Redo",
};

export type RichTextEditorProps = {
  /** HTML, the same as the editors of Lite on the web, iOS, Android and Windows write. Empty text gives an empty string. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (html: string) => void;
  placeholder?: string;
  disabled?: boolean;
  /** The height of the text area at least, in dp. */
  minHeight?: number;
  "aria-label"?: string;
  labels?: Partial<typeof LABELS>;
};

const MARKS: [Mark, LiteIcon][] = [
  ["bold", TextBoldStrokeIcon],
  ["italic", TextItalicStrokeIcon],
  ["underline", TextUnderlineStrokeIcon],
  ["strike", TextStrikeStrokeIcon],
  ["code", CodeStrokeIcon],
];
const KINDS: [Exclude<BlockKind, "paragraph">, LiteIcon][] = [
  ["heading2", TextH2StrokeIcon],
  ["heading3", TextH3StrokeIcon],
  ["bulletList", ListBulletStrokeIcon],
  ["orderedList", ListNumbersStrokeIcon],
  ["blockquote", QuotesLeftStrokeIcon],
];

/** The draft as styled text, for the field and for RichText. */
function styled(draft: Draft, { colors, fonts }: Theme): ReactNode[] {
  const markers = markersOf(draft);
  const blocks = blocksOf(draft);
  return blocks.flatMap(({ kind, runs }, i) => {
    const heading = kind === "heading2" || kind === "heading3";
    const line: TextStyle = heading ? { fontSize: TYPE[kind === "heading2" ? "h3" : "h4"].fontSize, ...fontOf(fonts, "semibold") } : { ...fontOf(fonts, "regular"), ...(kind === "blockquote" && { color: colors.fgMuted }) };
    const look = ({ bold, italic, underline, strike, code, link }: Marks): TextStyle => ({
      ...line,
      ...((bold || code) && fontOf(fonts, bold ? (heading ? "bold" : "semibold") : "regular", code)),
      ...(italic && { fontStyle: "italic" }),
      ...((underline || strike || link) && { textDecorationLine: strike ? (underline || link ? "underline line-through" : "line-through") : "underline" }),
      ...(code && { backgroundColor: colors.muted }),
      ...(link && { color: colors.link }),
    });
    return [
      markers[i] ? (
        <Text key={`${i}m`} style={{ ...line, color: colors.fgMuted }}>
          {markers[i]}
        </Text>
      ) : null,
      ...runs.map((run, k) => (
        <Text key={`${i}-${k}`} style={look(run.marks)}>
          {run.text}
        </Text>
      )),
      i < blocks.length - 1 ? "\n" : null,
    ];
  });
}

/** Shows the HTML that RichTextEditor saves. */
export function RichText({ html }: { html: string }) {
  const theme = useLiteTheme();
  return <Text selectable>{styled(fromHtml(html), theme)}</Text>;
}

type Moment = { draft: Draft; from: number; to: number };

/**
 * Text with headings, lists, links and emphasis, saved as HTML. "- ", "1. ", "## " and "> " at the start of a line work
 * while people type. Clean the HTML on the server before you show it to others.
 */
export function RichTextEditor({ value, defaultValue = "", onValueChange, placeholder, disabled, minHeight = 140, labels, ...props }: RichTextEditorProps) {
  const l = { ...LABELS, ...labels };
  const theme = useLiteTheme();
  const { colors } = theme;
  const field = useFieldControl({ ...props, disabled });
  const [{ draft, from, to }, setNow] = useState<Moment>(() => ({ draft: fromHtml(value ?? defaultValue), from: 0, to: 0 }));
  const [typed, setTyped] = useState<Marks | null>(null);
  // Set only when the caret is not where the device puts it, such as after a line became a list.
  const [place, setPlace] = useState<{ start: number; end: number }>();
  const [focused, setFocused] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const past = useRef<Moment[]>([]);
  const future = useRef<Moment[]>([]);
  const html = useRef(toHtml(draft));

  // A value from outside, such as a cleared form. What was just typed here is already in the editor.
  useEffect(() => {
    if (value === undefined || value === html.current) return;
    const next = fromHtml(value);
    html.current = toHtml(next);
    past.current = [];
    future.current = [];
    setNow({ draft: next, from: 0, to: 0 });
  }, [value]);

  const show = (next: Moment) => {
    setNow(next);
    const now = toHtml(next.draft);
    if (now === html.current) return;
    html.current = now;
    onValueChange?.(now);
  };
  const change = (next: Moment) => {
    past.current = [...past.current.slice(-99), { draft, from, to }];
    future.current = [];
    show(next);
  };
  const put = (next: Moment) => setPlace({ start: toShown(next.draft, next.from), end: toShown(next.draft, next.to) });
  const travel = (back: boolean) => {
    const [source, target] = back ? [past, future] : [future, past];
    const next = source.current.pop();
    if (!next) return;
    target.current.push({ draft, from, to });
    show(next);
    put(next);
  };
  const marks = typed ?? marksAt(draft, from === to ? from : from + 1);
  const kind = kindAt(draft, from);
  const toggleMark = (mark: Mark) => {
    if (from === to) return setTyped({ ...marks, [mark]: !marks[mark] });
    const on = draft.marks.slice(from, to).every((now) => now[mark]);
    const next = { draft: restyled(draft, from, to, (now) => ({ ...now, [mark]: !on })), from, to };
    change(next);
    put(next);
  };
  const toggleKind = (next: BlockKind) => {
    const moment = { draft: turned(draft, from, to, next), from, to };
    change(moment);
    put(moment);
  };
  /** The whole link around the caret, or what is selected. */
  const linkRange = () => {
    if (from !== to || !marks.link) return [from, to] as const;
    let [start, end] = [from, from];
    while (start > 0 && draft.marks[start - 1]?.link === marks.link) start -= 1;
    while (end < draft.text.length && draft.marks[end]?.link === marks.link) end += 1;
    return [start, end] as const;
  };
  const setLink = (link: string | undefined) => {
    const [start, end] = linkRange();
    // Nothing selected: the address itself becomes the text.
    const next =
      start === end && link ? { draft: replace(draft, start, end, link.replace(/^(https?:\/\/|mailto:)/, ""), { ...marks, link }), from: start, to: start } : { draft: restyled(draft, start, end, (now) => ({ ...now, link })), from, to };
    change(next);
    setAddress(null);
  };

  const shown = shownText(draft);
  const tool = (name: string, icon: LiteIcon, press: () => void, on?: boolean, off = false) => (
    <Pressable key={name} align="center" justify="center" size={44} hitSlop={0} radius="md" bg={on ? "primarySubtle" : undefined} pressedBg="muted" aria-label={name} aria-selected={on} disabled={field.disabled || off} onPress={press}>
      <Icon as={icon} size={20} color={on ? "link" : "fg"} />
    </Pressable>
  );
  const rule = <Box w={1} h={20} bg="line" mx={1} />;
  const link = safeLink(address ?? "");
  return (
    <Box radius="control" border={focused ? "link" : "lineStrong"} bg={field.disabled ? "muted" : "bg"} style={{ overflow: "hidden" }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="always" style={{ flexGrow: 0 }}>
        <Box row align="center" px={1} role="toolbar" aria-label={l.toolbar}>
          {MARKS.map(([mark, icon]) => tool(l[mark], icon, () => toggleMark(mark), Boolean(marks[mark])))}
          {tool(l.link, LinkSimpleStrokeIcon, () => setAddress(marks.link ?? ""), Boolean(marks.link))}
          {rule}
          {KINDS.map(([name, icon]) => tool(l[name], icon, () => toggleKind(name), kind === name))}
          {rule}
          {tool(l.undo, UndoStrokeIcon, () => travel(true), undefined, past.current.length === 0)}
          {tool(l.redo, RedoStrokeIcon, () => travel(false), undefined, future.current.length === 0)}
        </Box>
      </ScrollView>
      <Box h={1} bg="line" />
      <TextInput
        multiline
        scrollEnabled={false}
        textAlignVertical="top"
        aria-label={field["aria-label"]}
        accessibilityHint={field.accessibilityHint}
        editable={!field.disabled}
        placeholder={kind === "paragraph" ? placeholder : undefined}
        placeholderTextColor={colors.fgSubtle}
        selectionColor={colors.link}
        selection={place}
        // Only devices draw text in parts in a field. The web shows it plain.
        {...(Platform.OS === "web" ? { value: shown } : { children: <Text>{styled(draft, theme)}</Text> })}
        onChangeText={(next) => {
          if (next === shown) return;
          const result = edited(draft, next, marks);
          const moment = { draft: result.draft, from: result.caret, to: result.caret };
          change(moment);
          if (shownText(result.draft) !== next) put(moment);
        }}
        onSelectionChange={({ nativeEvent: { selection } }) => {
          setPlace(undefined);
          const next = { from: toText(draft, selection.start), to: toText(draft, selection.end) };
          if (next.from === from && next.to === to) return;
          setTyped(null);
          setNow({ draft, ...next });
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{ minHeight, padding: 12, color: field.disabled ? colors.fgSubtle : colors.fg, fontSize: TYPE.body.fontSize, outlineStyle: "none" as "solid", ...fontOf(theme.fonts, "regular") }}
      />
      <CenterPanel open={address !== null} onClose={() => setAddress(null)} label={l.link} maxWidth={360}>
        <Text variant="h5">{l.link}</Text>
        <Input autoFocus aria-label={l.address} placeholder="https://" inputMode="url" autoCapitalize="none" autoCorrect={false} value={address ?? ""} onValueChange={setAddress} onSubmitEditing={() => link && setLink(link)} />
        <Box row justify="end" gap={2}>
          {marks.link && (
            <Button variant="secondary" onPress={() => setLink(undefined)}>
              {l.removeLink}
            </Button>
          )}
          <Button disabled={!link} onPress={() => link && setLink(link)}>
            {l.apply}
          </Button>
        </Box>
      </CenterPanel>
    </Box>
  );
}
