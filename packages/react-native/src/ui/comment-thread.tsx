import { CheckCircleSolidIcon, CheckCircleStrokeIcon, DotsThreeHorizontalStrokeIcon, PencilStrokeIcon, TrashStrokeIcon } from "@liteds/icons-react-native";
import { useState, type ReactNode } from "react";
import { fill } from "@/lib/fill";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Button } from "./button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu";
import { IconButton } from "./icon-button";
import { MentionInput } from "./mention-input";
import { PersonAvatar, type PickablePerson } from "./people-picker";
import { Pressable } from "./pressable";
import { ReactionBar, type Reaction } from "./reaction-bar";
import { Text } from "./text";

const LABELS = {
  thread: "Comments",
  reply: "Reply",
  placeholder: "Write a reply. Use @ to mention someone.",
  send: "Send",
  save: "Save",
  cancel: "Cancel",
  edit: "Edit",
  remove: "Delete",
  edited: "Edited",
  actions: "Actions for the comment of {name}",
  editField: "Edit your comment",
  resolve: "Resolve",
  reopen: "Open again",
  resolved: "Resolved",
  more: "Show {count} more replies",
  oneMore: "Show 1 more reply",
};

export type ThreadComment = {
  id: string;
  author: PickablePerson;
  text: string;
  /** As people read it: "2 hours ago". */
  time: string;
  edited?: boolean;
  /** Written by the person who looks: it can be edited and deleted. */
  mine?: boolean;
  reactions?: readonly Reaction[];
};
export type CommentThreadProps = Omit<BoxProps, "children"> & {
  /** The first comment and its replies, oldest first. */
  comments: readonly ThreadComment[];
  /** The person who writes, next to the reply field. */
  me?: PickablePerson;
  /** People to mention with @. */
  people?: readonly PickablePerson[];
  /** The part of the page the comment is about, quoted on top. */
  quote?: string;
  resolved?: boolean;
  /** Replies in the middle fold away when there are more than this. */
  maxReplies?: number;
  /** Without it, nobody can reply. `mentioned` has the ids of the people in the text. */
  onReply?: (text: string, mentioned: string[]) => void;
  onEdit?: (id: string, text: string) => void;
  onDelete?: (id: string) => void;
  onReact?: (id: string, reactions: Reaction[]) => void;
  onResolvedChange?: (resolved: boolean) => void;
  labels?: Partial<typeof LABELS>;
};

/** A talk about one thing on the page: the first comment, the replies, and a way to close it when it is settled. */
export function CommentThread({ comments, me, people = [], quote, resolved = false, maxReplies = 4, onReply, onEdit, onDelete, onReact, onResolvedChange, labels, ...props }: CommentThreadProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const [all, setAll] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [mentioned, setMentioned] = useState<string[]>([]);
  const everyone = [...people, ...comments.map((comment) => comment.author)].filter((person, i, list) => list.findIndex((other) => other.id === person.id) === i);
  const replies = comments.slice(1);
  const hidden = all || replies.length <= maxReplies ? 0 : replies.length - maxReplies + 1;
  const shown = [...comments.slice(0, 1), ...replies.slice(hidden)];
  const send = () => {
    if (!text.trim()) return;
    onReply?.(text.trim(), mentioned);
    setText("");
    setMentioned([]);
  };
  return (
    <Box radius="card" border role="region" aria-label={l.thread} {...props}>
      {(quote || onResolvedChange) && (
        <Box row align="center" gap={2} pl={4} pr={2} style={{ minHeight: 48, borderBottomWidth: 1, borderColor: colors.line }}>
          <Box flex py={2}>
            {quote && (
              <Text variant="small" color="fgMuted" numberOfLines={2} style={{ borderLeftWidth: 2, borderColor: colors.warning, paddingLeft: 8 }}>
                {quote}
              </Text>
            )}
          </Box>
          {onResolvedChange && (
            <Button size="sm" variant="ghost" onPress={() => onResolvedChange(!resolved)}>
              {resolved ? <CheckCircleSolidIcon /> : <CheckCircleStrokeIcon />}
              {resolved ? l.reopen : l.resolve}
            </Button>
          )}
        </Box>
      )}
      <Box gap={4} p={4}>
        {shown.map((comment, i) => (
          <Box key={comment.id} gap={4}>
            <Box row gap={3}>
              <PersonAvatar person={comment.author} />
              <Box flex gap={1}>
                <Box row align="center" gap={2} style={{ minHeight: 32 }}>
                  <Box style={{ flexShrink: 1 }}>
                    <Text variant="small" weight="medium" truncate>
                      {comment.author.name}
                    </Text>
                  </Box>
                  <Box flex>
                    <Text variant="caption" color="fgMuted" truncate>
                      {comment.time}
                      {comment.edited && ` · ${l.edited}`}
                    </Text>
                  </Box>
                  {comment.mine && editing !== comment.id && (onEdit || onDelete) && (
                    <Box my={-1}>
                      <DropdownMenu>
                        <DropdownMenuTrigger>
                          <IconButton size="sm" color="fgMuted" aria-label={fill(l.actions, { name: comment.author.name })}>
                            <DotsThreeHorizontalStrokeIcon />
                          </IconButton>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {onEdit && (
                            <DropdownMenuItem onSelect={() => setEditing(comment.id)}>
                              <PencilStrokeIcon />
                              {l.edit}
                            </DropdownMenuItem>
                          )}
                          {onDelete && (
                            <DropdownMenuItem tone="danger" onSelect={() => onDelete(comment.id)}>
                              <TrashStrokeIcon />
                              {l.remove}
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </Box>
                  )}
                </Box>
                {editing === comment.id ? (
                  <EditForm
                    text={comment.text}
                    people={everyone}
                    l={l}
                    onCancel={() => setEditing(null)}
                    onSave={(next) => {
                      setEditing(null);
                      if (next !== comment.text) onEdit?.(comment.id, next);
                    }}
                  />
                ) : (
                  <Text variant="small">{withMentions(comment.text, everyone)}</Text>
                )}
                {(comment.reactions || onReact) && <ReactionBar pt={1} value={comment.reactions ?? []} canAdd={Boolean(onReact)} onValueChange={(next) => onReact?.(comment.id, next)} />}
              </Box>
            </Box>
            {i === 0 && hidden > 0 && (
              <Pressable self="start" h={32} ml={11} justify="center" onPress={() => setAll(true)}>
                <Text variant="small" weight="medium" color="link">
                  {hidden === 1 ? l.oneMore : fill(l.more, { count: hidden })}
                </Text>
              </Pressable>
            )}
          </Box>
        ))}
        {resolved ? (
          <Text variant="small" color="success" weight="medium" align="center">
            {l.resolved}
          </Text>
        ) : (
          onReply && (
            <Box row gap={3}>
              {me && <PersonAvatar person={me} />}
              <Box flex gap={2}>
                <MentionInput
                  aria-label={l.reply}
                  placeholder={l.placeholder}
                  people={everyone}
                  value={text}
                  onValueChange={(next, ids) => {
                    setText(next);
                    setMentioned(ids);
                  }}
                />
                {text.trim() !== "" && (
                  <Button size="sm" self="end" onPress={send}>
                    {l.send}
                  </Button>
                )}
              </Box>
            </Box>
          )
        )}
      </Box>
    </Box>
  );
}

function EditForm({ text, people, l, onSave, onCancel }: { text: string; people: PickablePerson[]; l: typeof LABELS; onSave: (text: string) => void; onCancel: () => void }) {
  const [draft, setDraft] = useState(text);
  return (
    <Box gap={2}>
      <MentionInput autoFocus aria-label={l.editField} people={people} value={draft} onValueChange={setDraft} />
      <Box row gap={2} justify="end">
        <Button size="sm" variant="ghost" onPress={onCancel}>
          {l.cancel}
        </Button>
        <Button size="sm" disabled={!draft.trim()} onPress={() => onSave(draft.trim())}>
          {l.save}
        </Button>
      </Box>
    </Box>
  );
}

/** The names after an @ stand out, as in the field they were written in. */
function withMentions(text: string, people: PickablePerson[]): ReactNode {
  const names = [...new Set(people.map((person) => person.name))].sort((a, b) => b.length - a.length).map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (names.length === 0) return text;
  return text.split(new RegExp(`(@(?:${names.join("|")}))`)).map((part, i) =>
    i % 2 ? (
      <Text key={i} variant="small" weight="medium" color="link">
        {part}
      </Text>
    ) : (
      part
    ),
  );
}
