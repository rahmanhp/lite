"use client";

import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type Modifier, type UniqueIdentifier } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowDownStrokeIcon, ArrowUpStrokeIcon } from "@liteds/icons-react";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { DRAG_LABELS, DragHandle } from "./data-utils";
import { IconButton } from "./icon-button";
import { fill, useControlled } from "./input-utils";

const LABELS = { ...DRAG_LABELS, up: "Move {name} up", down: "Move {name} down" };

export type SortableItem = {
  id: string;
  /** The name: shown on the row and read out while it moves. */
  label: string;
  detail?: string;
  icon?: ReactNode;
  disabled?: boolean;
};

export type SortableListProps<Item extends SortableItem> = Omit<ComponentProps<"ol">, "onChange" | "defaultValue" | "children"> & {
  items?: Item[];
  defaultItems?: Item[];
  onItemsChange?: (items: Item[]) => void;
  /** The content of a row, in place of the icon, label and detail. */
  renderItem?: (item: Item, index: number) => ReactNode;
  /** Up and down buttons, for people who can't drag. Turn them off only when there is another way to set the order. */
  moveButtons?: boolean;
  labels?: Partial<typeof LABELS>;
};

/** Rows only go up and down, whatever the pointer does. */
const vertical: Modifier = ({ transform }) => ({ ...transform, x: 0 });

/** A list people put in their own order: drag a row by its handle, use the keyboard, or press the arrows. */
export function SortableList<Item extends SortableItem>({
  items: itemsProp,
  defaultItems = [],
  onItemsChange,
  renderItem,
  moveButtons = true,
  labels,
  className,
  ...props
}: SortableListProps<Item>) {
  const l = { ...LABELS, ...labels };
  const id = useId();
  const [items, setItems] = useControlled(itemsProp, defaultItems, onItemsChange);
  const [said, setSaid] = useState("");
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const at = (key: UniqueIdentifier) => items.findIndex((item) => item.id === key);
  const say = (text: string, key: UniqueIdentifier, position: number) =>
    fill(text, { name: items[at(key)]?.label ?? "", position: position + 1, total: items.length });

  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return;
    setItems(arrayMove(items, from, to));
    setSaid(say(l.moved, items[from].id, to));
  };

  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[vertical]}
      onDragEnd={({ active, over }) => {
        if (over && active.id !== over.id) setItems(arrayMove(items, at(active.id), at(over.id)));
      }}
      accessibility={{
        screenReaderInstructions: { draggable: l.help },
        announcements: {
          onDragStart: ({ active }) => say(l.picked, active.id, at(active.id)),
          onDragOver: ({ active, over }) => (over ? say(l.moved, active.id, at(over.id)) : undefined),
          onDragEnd: ({ active, over }) => say(l.dropped, active.id, at(over?.id ?? active.id)),
          onDragCancel: ({ active }) => say(l.cancelled, active.id, at(active.id)),
        },
      }}
    >
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        <ol data-slot="sortable-list" role="list" className={cn("flex w-full flex-col gap-2 text-left", className)} {...props}>
          {items.map((item, index) => (
            <SortableRow key={item.id} item={item} name={fill(l.drag, { name: item.label })}>
              {renderItem ? (
                <div className="min-w-0 flex-1">{renderItem(item, index)}</div>
              ) : (
                <>
                  {item.icon && <span className="flex shrink-0 text-fg-muted [&_svg]:size-4.5">{item.icon}</span>}
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-small font-medium text-fg">{item.label}</span>
                    {item.detail && <span className="truncate text-caption text-fg-muted">{item.detail}</span>}
                  </span>
                </>
              )}
              {moveButtons && (
                <span className="flex shrink-0">
                  <IconButton
                    size="sm"
                    aria-label={fill(l.up, { name: item.label })}
                    aria-disabled={index === 0 || item.disabled}
                    onClick={() => !item.disabled && move(index, index - 1)}
                    className="text-fg-muted"
                  >
                    <ArrowUpStrokeIcon aria-hidden="true" />
                  </IconButton>
                  <IconButton
                    size="sm"
                    aria-label={fill(l.down, { name: item.label })}
                    aria-disabled={index === items.length - 1 || item.disabled}
                    onClick={() => !item.disabled && move(index, index + 1)}
                    className="text-fg-muted"
                  >
                    <ArrowDownStrokeIcon aria-hidden="true" />
                  </IconButton>
                </span>
              )}
            </SortableRow>
          ))}
        </ol>
      </SortableContext>
      <span role="status" className="sr-only">
        {said}
      </span>
    </DndContext>
  );
}

function SortableRow({ item, name, children }: { item: SortableItem; name: string; children: ReactNode }) {
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id: item.id, disabled: item.disabled });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        "flex min-h-12 items-center gap-2 rounded-md border border-line bg-bg py-1.5 pr-1.5 pl-2",
        isDragging && "relative z-10 border-line-strong shadow-lg",
        item.disabled && "bg-surface",
      )}
    >
      <DragHandle
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={name}
        aria-disabled={item.disabled || undefined}
        className={cn(item.disabled && "pointer-events-none opacity-50")}
      />
      {children}
    </li>
  );
}
