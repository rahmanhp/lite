import { CheckStrokeIcon, ListCheckStrokeIcon } from "@liteds/icons-react-native";
import type { ReactNode } from "react";
import { useAnnounce } from "@/lib/announce";
import { Blink } from "@/lib/blink";
import { content } from "@/lib/content";
import { Enter } from "@/lib/enter";
import { useColors } from "@/lib/theme";
import { Tile } from "@/lib/tile";
import { Box, type BoxProps } from "./box";
import { Button } from "./button";
import { Text } from "./text";

const LABELS = { start: "Start", edit: "Edit plan", writing: "Writing the plan", ready: "The plan is ready", approved: "Plan approved" };

export type PlanStep = {
  id: string;
  /** What happens, as a verb and an object. */
  title: string;
  /** One line more, such as the files it touches. */
  details?: ReactNode;
};
export type PlanProps = Omit<BoxProps, "children"> & {
  /** The goal in a few words. */
  title: string;
  /** One or two sentences about the approach. */
  summary?: ReactNode;
  steps: PlanStep[];
  /** `writing` while the steps come in, `ready` for an answer, `approved` once it started. */
  status?: "writing" | "ready" | "approved";
  /** The line next to the buttons, such as "About 10 minutes". */
  note?: ReactNode;
  onStart?: () => void;
  /** Shows Edit plan when set. */
  onEdit?: () => void;
  labels?: Partial<typeof LABELS>;
};

/** The steps the assistant wants to take, before it starts. */
export function Plan({ title, summary, steps, status = "ready", note, onStart, onEdit, labels, ...props }: PlanProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const approved = status === "approved";
  const writing = status === "writing";
  useAnnounce(l[status]);
  return (
    <Box radius="card" border bg="bg" aria-label={title} aria-busy={writing || undefined} {...props}>
      <Box row gap={3} p={4} pb={0}>
        <Tile bg={approved ? "successSubtle" : "primarySubtle"} color={approved ? "success" : "link"} iconSize={18}>
          {approved ? <CheckStrokeIcon /> : <ListCheckStrokeIcon />}
        </Tile>
        <Box flex gap={1}>
          <Box justify="center" style={{ minHeight: 32 }}>
            <Text variant="small" weight="medium">
              {title}
            </Text>
          </Box>
          {content(summary, { variant: "small" }, colors.fgMuted)}
        </Box>
      </Box>
      <Box p={4} role="list">
        {steps.map((step, i) => (
          <Enter key={step.id}>
            <Box row gap={3} px={1} pb={i < steps.length - 1 || writing ? 4 : 0}>
              <Box align="center">
                <Box align="center" justify="center" size={24} radius="full" border aria-hidden>
                  <Text variant="caption" weight="medium" color="fgMuted" tabular allowFontScaling={false}>
                    {i + 1}
                  </Text>
                </Box>
                {(i < steps.length - 1 || writing) && <Box flex w={1} bg="line" mt={1} mb={-3} />}
              </Box>
              <Box flex gap={0.5} pt={0.5}>
                <Text variant="small">{step.title}</Text>
                {content(step.details, { variant: "caption" }, colors.fgMuted)}
              </Box>
            </Box>
          </Enter>
        ))}
        {writing && (
          <Box row align="center" gap={3} px={1} aria-hidden>
            <Blink low={0.5} ms={1000} style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: colors.muted }} />
            <Blink low={0.5} ms={1000} style={{ width: "40%", height: 12, borderRadius: 6, backgroundColor: colors.muted }} />
          </Box>
        )}
      </Box>
      {status === "ready" && (onStart || onEdit) && (
        <Box row wrap align="center" justify="end" gap={2} px={4} py={3} style={{ borderTopWidth: 1, borderColor: colors.line }}>
          <Box flex>{content(note, { variant: "caption" }, colors.fgMuted)}</Box>
          {onEdit && (
            <Button size="sm" variant="ghost" onPress={onEdit}>
              {l.edit}
            </Button>
          )}
          {onStart && (
            <Button size="sm" onPress={onStart}>
              {l.start}
            </Button>
          )}
        </Box>
      )}
    </Box>
  );
}
