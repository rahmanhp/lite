import { useState } from "react";
import { ScrollView } from "react-native";
import { fill } from "@/lib/fill";
import { useColors } from "@/lib/theme";
import { TurningChevron } from "./accordion";
import { Box, type BoxProps } from "./box";
import { PersonAvatar, type PickablePerson } from "./people-picker";
import { Pressable } from "./pressable";
import { Text } from "./text";

const LABELS = { chart: "Organization", show: "Show the {count} people under {name}", hide: "Hide the people under {name}" };

export type OrgPerson = PickablePerson & {
  /** The people who report to this one. */
  reports?: readonly OrgPerson[];
};
export type OrgChartProps = Omit<BoxProps, "children"> & {
  root: OrgPerson;
  /** `list` goes down the page with steps to the right and fits a phone. `tree` spreads sideways and scrolls. */
  layout?: "tree" | "list";
  /** Levels that are open at the start. */
  defaultDepth?: number;
  onPersonSelect?: (person: OrgPerson) => void;
  labels?: Partial<typeof LABELS>;
};

/** Who works with whom, from the top down. Each team opens and closes. */
export function OrgChart({ root, layout = "list", defaultDepth = 2, onPersonSelect, labels, ...props }: OrgChartProps) {
  const branch = <Branch person={root} level={1} layout={layout} depth={defaultDepth} onPersonSelect={onPersonSelect} l={{ ...LABELS, ...labels }} />;
  return (
    <Box role="tree" aria-label={labels?.chart ?? LABELS.chart} {...props}>
      {layout === "list" ? (
        branch
      ) : (
        <ScrollView horizontal contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingBottom: 8 }}>
          {branch}
        </ScrollView>
      )}
    </Box>
  );
}

type BranchProps = { person: OrgPerson; level: number; layout: "tree" | "list"; depth: number; onPersonSelect?: (person: OrgPerson) => void; l: typeof LABELS };

function Branch({ person, level, layout, depth, onPersonSelect, l }: BranchProps) {
  const colors = useColors();
  const [open, setOpen] = useState(level < depth);
  const reports = person.reports ?? [];
  const list = layout === "list";
  const card = (
    <Box row align="center" radius="card" border bg="bg" style={list ? undefined : { width: 200 }}>
      <Pressable row flex align="center" gap={2.5} p={2.5} hitSlop={0} radius="card" inert={!onPersonSelect} aria-label={[person.name, person.detail].filter(Boolean).join(", ")} onPress={() => onPersonSelect?.(person)}>
        <PersonAvatar person={person} />
        <Box flex>
          <Text variant="small" weight="medium" truncate>
            {person.name}
          </Text>
          {person.detail && (
            <Text variant="caption" color="fgMuted" truncate>
              {person.detail}
            </Text>
          )}
        </Box>
      </Pressable>
      {reports.length > 0 && (
        <Pressable row align="center" gap={0.5} px={2.5} h={44} radius="md" hitSlop={0} pressedBg="muted" aria-expanded={open} aria-label={fill(open ? l.hide : l.show, { count: reports.length, name: person.name })} onPress={() => setOpen(!open)}>
          <Text variant="caption" weight="medium" color="fgMuted" tabular>
            {reports.length}
          </Text>
          <TurningChevron open={open} size={16} />
        </Pressable>
      )}
    </Box>
  );
  const children = reports.map((one) => <Branch key={one.id} person={one} level={level + 1} layout={layout} depth={depth} onPersonSelect={onPersonSelect} l={l} />);
  if (list) {
    return (
      <Box role="treeitem">
        {card}
        {open && reports.length > 0 && (
          <Box ml={5}>
            {children.map((child, i) => (
              <Box key={reports[i]!.id} pl={4} pt={2}>
                <Box style={{ position: "absolute", left: 0, top: 0, height: i === children.length - 1 ? 34 : "100%", width: 1, backgroundColor: colors.lineStrong }} />
                <Box style={{ position: "absolute", left: 0, top: 34, width: 16, height: 1, backgroundColor: colors.lineStrong }} />
                {child}
              </Box>
            ))}
          </Box>
        )}
      </Box>
    );
  }
  const line = { backgroundColor: colors.lineStrong };
  return (
    <Box align="center" role="treeitem">
      {card}
      {open && reports.length > 0 && (
        <>
          <Box w={1} h={16} style={line} />
          <Box row>
            {children.map((child, i) => (
              <Box key={reports[i]!.id} align="center" px={1.5}>
                <Box h={1} style={[line, { position: "absolute", top: 0, left: i === 0 ? "50%" : 0, right: i === children.length - 1 ? "50%" : 0 }]} />
                <Box w={1} h={16} style={line} />
                {child}
              </Box>
            ))}
          </Box>
        </>
      )}
    </Box>
  );
}
