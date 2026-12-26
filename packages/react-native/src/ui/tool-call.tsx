import { WarningCircleStrokeIcon, WrenchStrokeIcon } from "@liteds/icons-react-native";
import type { ReactNode } from "react";
import { useAnnounce } from "@/lib/announce";
import { Collapse } from "@/lib/collapse";
import { useControlled } from "@/lib/controlled";
import type { OpenProps } from "@/lib/overlay";
import { Tile } from "@/lib/tile";
import { TurningChevron } from "./accordion";
import { Box, type BoxProps } from "./box";
import { Button } from "./button";
import { Pressable } from "./pressable";
import { Spinner } from "./spinner";
import { Text } from "./text";

const LABELS = { input: "Input", output: "Output", retry: "Try again" };

export type ToolCallProps = Omit<BoxProps, "children"> &
  OpenProps & {
    /** What the tool does, for people: a verb and an object, such as "Search files". */
    name: string;
    status?: "running" | "done" | "error";
    /** One line: what it is doing, what came out, or what went wrong. */
    details?: string;
    /** The exact data, shown when it is open. Objects are written as JSON. */
    input?: string | object;
    output?: string | object;
    /** Icon of the tool. A wrench when left out. */
    icon?: ReactNode;
    /** Shows Try again after an error. */
    onRetry?: () => void;
    labels?: Partial<typeof LABELS>;
  };

const Data = ({ label, value }: { label: string; value: string | object }) => (
  <Box gap={1}>
    <Text variant="caption" color="fgMuted">
      {label}
    </Text>
    <Box bg="surface" radius="md" px={2.5} py={2}>
      <Text variant="code" selectable>
        {typeof value === "string" ? value : JSON.stringify(value, null, 2)}
      </Text>
    </Box>
  </Box>
);

/** One thing the assistant does with a tool. The header opens the input and the output. */
export function ToolCall({ name, status = "running", details, input, output, icon, onRetry, open, defaultOpen = false, onOpenChange, labels, ...props }: ToolCallProps) {
  const l = { ...LABELS, ...labels };
  const [isOpen, setOpen] = useControlled(open, defaultOpen, onOpenChange);
  const failed = status === "error";
  const hasData = input !== undefined || output !== undefined;
  useAnnounce(status === "running" ? name : [name, details].filter(Boolean).join(", "));
  const header = (
    <>
      <Tile bg={failed ? "dangerSubtle" : "muted"} color={failed ? "danger" : "fgMuted"} iconSize={18}>
        {status === "running" ? <Spinner size={18} color="fgMuted" /> : failed ? <WarningCircleStrokeIcon /> : (icon ?? <WrenchStrokeIcon />)}
      </Tile>
      <Box flex gap={0.5}>
        <Text variant="small" weight="medium">
          {name}
        </Text>
        {details && (
          <Text variant="caption" color={failed ? "danger" : "fgMuted"}>
            {details}
          </Text>
        )}
      </Box>
    </>
  );
  return (
    <Box radius="card" border bg="bg" px={3} py={2.5} {...props}>
      <Box row align="center" gap={3}>
        {hasData ? (
          <Pressable row flex align="center" gap={3} aria-expanded={isOpen} onPress={() => setOpen(!isOpen)}>
            {header}
            <TurningChevron open={isOpen} />
          </Pressable>
        ) : (
          <Box row flex align="center" gap={3}>
            {header}
          </Box>
        )}
        {failed && onRetry && (
          <Button size="sm" variant="secondary" onPress={onRetry}>
            {l.retry}
          </Button>
        )}
      </Box>
      {hasData && (
        <Collapse open={isOpen}>
          <Box gap={3} pt={3}>
            {input !== undefined && <Data label={l.input} value={input} />}
            {output !== undefined && <Data label={l.output} value={output} />}
          </Box>
        </Collapse>
      )}
    </Box>
  );
}
