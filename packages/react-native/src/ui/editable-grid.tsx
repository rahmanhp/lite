import { PlusStrokeIcon, UndoStrokeIcon } from "@liteds/icons-react-native";
import { useRef, useState } from "react";
import { AccessibilityInfo, ScrollView, TextInput } from "react-native";
import { useControlled } from "@/lib/controlled";
import { fill } from "@/lib/fill";
import { fontOf, TYPE, useColors, useLiteTheme } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Button } from "./button";
import { CheckMark } from "./checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu";
import { Pressable } from "./pressable";
import { Text } from "./text";

const LABELS = { add: "Add a row", row: "Row {row}", yes: "Yes", no: "No", undo: "Undo", undone: "Undone" };

export type GridValue = string | number | boolean | null;
export type GridRow = Record<string, GridValue> & { id: string };
export type GridColumn = {
  key: string;
  header: string;
  /** `number` is right-aligned and keeps only numbers, `select` takes one of `options`, `checkbox` is on or off. */
  type?: "text" | "number" | "select" | "checkbox";
  options?: readonly string[];
  /** In dp. */
  width?: number;
  readOnly?: boolean;
  /** How a value is shown, such as with a currency. The cell is edited as the plain value. */
  format?: (value: GridValue) => string;
  /** Returns what is wrong with a value, or nothing. The cell turns red and says so. */
  validate?: (value: GridValue, row: GridRow) => string | undefined;
};
export type EditableGridProps = Omit<BoxProps, "children"> & {
  /** What the table holds, read by screen readers. */
  "aria-label": string;
  columns: readonly GridColumn[];
  rows?: readonly GridRow[];
  defaultRows?: readonly GridRow[];
  onRowsChange?: (rows: readonly GridRow[]) => void;
  /** Adds a button under the last row. Return the new row. */
  onAddRow?: () => GridRow;
  labels?: Partial<typeof LABELS>;
};
const HEIGHT = 44;

/** Turns typed text into a value of the column. `undefined` when it can't be one. */
function parse(column: GridColumn, text: string): GridValue | undefined {
  const value = text.trim();
  if (column.type !== "number") return value;
  if (value === "") return null;
  const number = Number(value.replace(",", ".").replace(/[^\d.eE+-]/g, ""));
  return Number.isFinite(number) && /\d/.test(value) ? number : undefined;
}

/** A table people type in, like a spreadsheet: tap a cell to change it. The next key goes on to the cell below. */
export function EditableGrid({ columns, rows: rowsProp, defaultRows = [], onRowsChange, onAddRow, labels, ...props }: EditableGridProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const { fonts } = useLiteTheme();
  const [rows, setRows] = useControlled(rowsProp, defaultRows, onRowsChange);
  const [editing, setEditing] = useState<{ row: number; column: number } | null>(null);
  const [draft, setDraft] = useState("");
  const [past, setPast] = useState<(readonly GridRow[])[]>([]);
  /** The next key saves and moves on; the field that goes away then must not save again. */
  const saved = useRef(false);
  const save = (next: readonly GridRow[]) => {
    setPast([...past.slice(-49), rows]);
    setRows(next);
  };
  const set = (row: number, column: GridColumn, value: GridValue) => {
    if (rows[row]![column.key] === value) return;
    save(rows.map((one, i) => (i === row ? { ...one, [column.key]: value } : one)));
  };
  const start = (row: number, column: number) => {
    saved.current = false;
    setDraft(String(rows[row]![columns[column]!.key] ?? ""));
    setEditing({ row, column });
  };
  /** Saves what was typed; text that is no number is dropped. */
  const commit = (next = false) => {
    if (!editing || saved.current) return;
    saved.current = true;
    const value = parse(columns[editing.column]!, draft);
    if (value !== undefined) set(editing.row, columns[editing.column]!, value);
    if (next && editing.row < rows.length - 1) start(editing.row + 1, editing.column);
    else setEditing(null);
  };
  const line = { borderColor: colors.line } as const;
  const widthOf = (column: GridColumn) => column.width ?? (column.type === "checkbox" ? 80 : column.type === "number" ? 100 : 148);
  return (
    <Box gap={2} {...props} aria-label={undefined}>
      <Box radius="card" border style={{ overflow: "hidden" }}>
        <ScrollView horizontal keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
          <Box role="grid" aria-label={props["aria-label"]} style={{ flexGrow: 1 }}>
            <Box row bg="surface" role="row">
              {columns.map((column, c) => (
                <Box key={column.key} justify="center" h={36} px={3} role="columnheader" style={[{ width: widthOf(column), flexGrow: 1 }, c > 0 && { borderLeftWidth: 1, ...line }]}>
                  <Text variant="caption" weight="medium" color="fgMuted" truncate align={column.type === "number" ? "right" : column.type === "checkbox" ? "center" : "left"}>
                    {column.header}
                  </Text>
                </Box>
              ))}
            </Box>
            {rows.map((row, r) => (
              <Box key={row.id} row role="row" style={{ borderTopWidth: 1, ...line }}>
                {columns.map((column, c) => {
                  const value = row[column.key] ?? null;
                  const wrong = column.validate?.(value, row);
                  const active = editing?.row === r && editing.column === c;
                  const text = column.type === "checkbox" ? (value ? l.yes : l.no) : column.format ? column.format(value) : String(value ?? "");
                  const end = column.type === "number";
                  const box = [{ width: widthOf(column), flexGrow: 1 }, c > 0 && { borderLeftWidth: 1, ...line }];
                  if (active) {
                    return (
                      <Box key={column.key} h={HEIGHT} style={box}>
                        <TextInput
                          key={`${r}-${c}`}
                          autoFocus
                          selectTextOnFocus
                          value={draft}
                          onChangeText={setDraft}
                          onSubmitEditing={() => commit(true)}
                          onBlur={() => commit()}
                          submitBehavior="submit"
                          returnKeyType="next"
                          inputMode={end ? "decimal" : "text"}
                          aria-label={`${column.header}, ${fill(l.row, { row: r + 1 })}`}
                          selectionColor={colors.primary}
                          style={{ flex: 1, width: "100%", paddingHorizontal: 10, paddingVertical: 0, borderWidth: 2, borderColor: colors.primary, color: colors.fg, fontSize: TYPE.small.fontSize, textAlign: end ? "right" : "left", outlineWidth: 0, ...fontOf(fonts, "regular") }}
                        />
                      </Box>
                    );
                  }
                  const cell = (
                    <Pressable
                      key={column.key}
                      h={HEIGHT}
                      px={3}
                      justify="center"
                      align={column.type === "checkbox" ? "center" : undefined}
                      hitSlop={0}
                      pressedBg="muted"
                      bg={wrong ? "dangerSubtle" : undefined}
                      inert={column.readOnly}
                      role={column.type === "checkbox" ? "checkbox" : "button"}
                      aria-checked={column.type === "checkbox" ? value === true : undefined}
                      aria-label={[column.header, fill(l.row, { row: r + 1 }), column.type !== "checkbox" && text, wrong].filter(Boolean).join(", ")}
                      onPress={() => (column.type === "checkbox" ? set(r, column, value !== true) : start(r, c))}
                      style={box}
                    >
                      {column.type === "checkbox" ? (
                        <CheckMark checked={value === true} />
                      ) : (
                        <Text variant="small" truncate tabular={end} align={end ? "right" : "left"} color={wrong ? "danger" : column.readOnly ? "fgMuted" : "fg"}>
                          {text}
                        </Text>
                      )}
                    </Pressable>
                  );
                  if (column.type !== "select" || column.readOnly) return cell;
                  return (
                    <DropdownMenu key={column.key}>
                      <DropdownMenuTrigger>
                        <Pressable h={HEIGHT} px={3} justify="center" hitSlop={0} pressedBg="muted" bg={wrong ? "dangerSubtle" : undefined} aria-label={cell.props["aria-label"]} style={box}>
                          <Text variant="small" truncate color={wrong ? "danger" : "fg"}>
                            {text}
                          </Text>
                        </Pressable>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        {(column.options ?? []).map((option) => (
                          <DropdownMenuItem key={option} selected={option === value} onSelect={() => set(r, column, option)}>
                            {option}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  );
                })}
              </Box>
            ))}
          </Box>
        </ScrollView>
      </Box>
      {/* What is wrong, in words: the color of a cell alone does not say it. */}
      {rows.flatMap((row, r) =>
        columns.flatMap((column) => {
          const wrong = column.validate?.(row[column.key] ?? null, row);
          return wrong ? [<Text key={`${row.id}-${column.key}`} variant="caption" color="danger">{`${fill(l.row, { row: r + 1 })}: ${wrong}`}</Text>] : [];
        }),
      )}
      {(onAddRow || past.length > 0) && (
        <Box row justify="between">
          {onAddRow ? (
            <Button size="sm" variant="ghost" onPress={() => save([...rows, onAddRow()])}>
              <PlusStrokeIcon />
              {l.add}
            </Button>
          ) : (
            <Box />
          )}
          {past.length > 0 && (
            <Button
              size="sm"
              variant="ghost"
              onPress={() => {
                setRows(past[past.length - 1]!);
                setPast(past.slice(0, -1));
                AccessibilityInfo.announceForAccessibility(l.undone);
              }}
            >
              <UndoStrokeIcon />
              {l.undo}
            </Button>
          )}
        </Box>
      )}
    </Box>
  );
}
