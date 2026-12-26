import { ArrowDownStrokeIcon } from "@liteds/icons-react-native";
import { shadow } from "@liteds/tokens-react-native";
import { Children, isValidElement, useRef, useState, type ComponentRef, type ReactNode } from "react";
import { ScrollView, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";
import { Enter } from "@/lib/enter";
import { useStill } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { IconButton } from "./icon-button";
import { Message } from "./message";

const LABELS = { conversation: "Conversation", latest: "Jump to latest" };
const GAP = 16;

export type ConversationProps = BoxProps & {
  /** Shown when there are no messages: a question and Suggestions. */
  empty?: ReactNode;
  /** Follows new text while the end is in view. */
  follow?: boolean;
  /** Called near the first message, to load older ones above it. */
  onReachStart?: () => void;
  labels?: Partial<typeof LABELS>;
};

/**
 * The scrolling list of messages. It fills its parent, follows new text, and stops as soon as people scroll up. A new
 * question moves to the top, so the reply has room to grow under it. Older messages load above without a jump.
 */
export function Conversation({ empty, follow = true, onReachStart, labels, children, ...props }: ConversationProps) {
  const l = { ...LABELS, ...labels };
  const still = useStill();
  const view = useRef<ComponentRef<typeof ScrollView>>(null);
  const [atEnd, setAtEnd] = useState(true);
  const [height, setHeight] = useState(0);
  const [size, setSize] = useState({ list: 0, question: 0 });
  const messages = Children.toArray(children);
  const questions = messages.flatMap((child, i) => (isValidElement<{ from?: string }>(child) && child.type === Message && child.props.from === "user" ? [i] : []));
  const last = questions[questions.length - 1];
  const state = useRef({ following: true, top: 0, questions: questions.length, asked: false, loading: false });
  const s = state.current;
  if (questions.length > s.questions && !s.loading) {
    s.asked = true;
    s.following = true;
  }
  s.questions = questions.length;
  if (messages.length === 0) {
    return (
      <Box flex align="center" justify="center" gap={4} p={4} {...props}>
        {empty}
      </Box>
    );
  }
  // Empty room under a short reply, so that the end of the list is where the question sits at the top.
  const room = s.asked && last !== undefined ? Math.max(0, height - (size.list - size.question) - GAP) : 0;
  const onScroll = ({ nativeEvent: { contentOffset, contentSize, layoutMeasurement } }: NativeSyntheticEvent<NativeScrollEvent>) => {
    const top = contentOffset.y;
    const end = contentSize.height - top - layoutMeasurement.height < 32;
    // Only a move up stops following: a smooth scroll to the end passes here many times on its way.
    if (end) s.following = true;
    else if (top < s.top - 1) s.following = false;
    setAtEnd(end || s.following);
    if (top < 64 && top < s.top && onReachStart && !s.loading) {
      s.loading = true;
      onReachStart();
    } else if (top >= 64) s.loading = false;
    s.top = top;
  };
  return (
    <Box flex {...props}>
      <ScrollView
        ref={view}
        role="log"
        aria-label={l.conversation}
        onScroll={onScroll}
        scrollEventThrottle={32}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
        onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
        onContentSizeChange={() => {
          if (follow && s.following) view.current?.scrollToEnd({ animated: s.asked && !still });
        }}
      >
        {messages.map((message, i) => (
          <Box
            key={isValidElement(message) ? message.key : i}
            px={4}
            pt={i ? 5 : 4}
            onLayout={({ nativeEvent: { layout } }) =>
              setSize((now) => {
                const list = i === messages.length - 1 ? layout.y + layout.height : now.list;
                const question = i === last ? layout.y : now.question;
                return list === now.list && question === now.question ? now : { list, question };
              })
            }
          >
            {message}
          </Box>
        ))}
        <Box h={Math.max(16, room)} />
      </ScrollView>
      {!atEnd && (
        <Enter pop style={{ position: "absolute", bottom: 12, alignSelf: "center" }}>
          <IconButton
            size="sm"
            variant="secondary"
            radius="full"
            aria-label={l.latest}
            style={{ boxShadow: shadow.md }}
            onPress={() => {
              s.following = true;
              setAtEnd(true);
              view.current?.scrollToEnd({ animated: !still });
            }}
          >
            <ArrowDownStrokeIcon />
          </IconButton>
        </Enter>
      )}
    </Box>
  );
}
