"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { EditableGrid } from "@/components/ui/editable-grid";
import { EventCalendar, type CalendarView } from "@/components/ui/event-calendar";
import { FileManager, type FileItem } from "@/components/ui/file-manager";
import { Gantt } from "@/components/ui/gantt";
import { fill } from "@/components/ui/input-utils";
import { Kanban, type KanbanCard } from "@/components/ui/kanban";
import { PersonAvatar } from "@/components/ui/people-picker";
import { SortableList } from "@/components/ui/sortable-list";
import { SwipeDeck } from "@/components/ui/swipe-deck";
import { dataDemo as c } from "@/content/data-demo";

export function SortableListDemo({ plain = false }: { plain?: boolean }) {
  return plain ? (
    <SortableList aria-label={c.sortable.plainLabel} defaultItems={[...c.sortable.plain]} moveButtons={false} className="max-w-80" />
  ) : (
    <SortableList aria-label={c.sortable.label} defaultItems={[...c.sortable.items]} className="max-w-104" />
  );
}

export function EventCalendarDemo({ view = "month" }: { view?: CalendarView }) {
  const [chosen, setChosen] = useState("");
  return (
    <div className="flex w-full flex-col gap-3">
      <EventCalendar
        events={[...c.calendar.events]}
        defaultDate={c.calendar.today}
        today={c.calendar.today}
        defaultView={view}
        onEventSelect={(event) => setChosen(event.title)}
      />
      <p role="status" className="text-small text-fg-muted">
        {chosen ? fill(c.calendar.chosen, { name: chosen }) : c.calendar.help}
      </p>
    </div>
  );
}

export function GanttDemo({ readOnly = false }: { readOnly?: boolean }) {
  return (
    <Gantt
      defaultTasks={c.gantt.tasks.map((task) => ({ ...task, after: "after" in task ? [...task.after] : undefined }))}
      today={c.gantt.today}
      readOnly={readOnly}
      defaultZoom={readOnly ? "month" : "week"}
    />
  );
}

type Card = KanbanCard & { label: string; due: string; person: string };

export function KanbanDemo() {
  const [cards, setCards] = useState<Card[]>(c.kanban.cards.map((card) => ({ ...card })));
  return (
    <Kanban
      columns={[...c.kanban.columns]}
      cards={cards}
      onCardsChange={setCards}
      onAdd={(column) => setCards([...cards, { id: `new-${cards.length}`, column, title: c.kanban.newCard, label: "", due: "", person: "" }])}
      labels={{ board: c.kanban.label }}
      renderCard={(card) => {
        const person = c.people.find((item) => item.id === card.person);
        return (
          <>
            <span className="pr-7 text-small font-medium text-fg">{card.title}</span>
            {person && (
              <span className="flex items-center gap-2 text-caption text-fg-muted">
                <Badge variant="secondary">{card.label}</Badge>
                {card.due}
                <PersonAvatar person={person} className="ml-auto font-semibold" />
              </span>
            )}
          </>
        );
      }}
    />
  );
}

export function FileManagerDemo() {
  const [files, setFiles] = useState<FileItem[]>(c.files.files);
  const inside = (file: FileItem, ids: string[]): boolean => {
    const parent = files.find((other) => other.id === file.parent);
    return ids.includes(file.id) || (parent !== undefined && inside(parent, ids));
  };
  return (
    <FileManager
      files={files}
      onRename={(file, name) => setFiles(files.map((other) => (other.id === file.id ? { ...other, name } : other)))}
      onMove={(ids, folder) => setFiles(files.map((file) => (ids.includes(file.id) ? { ...file, parent: folder ?? undefined } : file)))}
      onDelete={(ids) => setFiles(files.filter((file) => !inside(file, ids)))}
      onNewFolder={(folder) => {
        const count = files.filter((file) => file.name.startsWith(c.files.folder)).length;
        setFiles([...files, { id: `folder-${files.length}-${count}`, name: count ? `${c.files.folder} ${count + 1}` : c.files.folder, kind: "folder", parent: folder ?? undefined }]);
      }}
    />
  );
}

const money = (value: unknown) => `$${Number(value).toFixed(2)}`;

export function EditableGridDemo() {
  const h = c.grid.headers;
  return (
    <EditableGrid
      aria-label={c.grid.label}
      defaultRows={c.grid.rows}
      columns={[
        { key: "product", header: h.product, width: 180 },
        { key: "kind", header: h.kind, type: "select", options: [...c.grid.kinds], width: 130 },
        { key: "stock", header: h.stock, type: "number", width: 100, validate: (value) => (Number(value) < 0 ? c.grid.wrong : undefined) },
        { key: "price", header: h.price, type: "number", width: 110, format: money },
        { key: "online", header: h.online, type: "checkbox", width: 84 },
      ]}
      onAddRow={() => ({ id: crypto.randomUUID(), product: "", kind: "", stock: null, price: null, online: false })}
    />
  );
}

const TONES = ["bg-warning-subtle", "bg-success-subtle", "bg-danger-subtle", "bg-primary-subtle"];

export function SwipeDeckDemo() {
  return (
    <SwipeDeck
      aria-label={c.deck.label}
      empty={c.deck.empty}
      className="max-w-64"
      cards={c.deck.cards.map((card, i) => ({
        id: card.id,
        label: card.name,
        content: (
          <span className="flex size-full flex-col">
            <span aria-hidden="true" className={`flex flex-1 items-center justify-center text-display-section-mobile ${TONES[i % TONES.length]}`}>
              {card.emoji}
            </span>
            <span className="flex flex-col gap-0.5 p-4">
              <span className="text-body font-semibold text-fg">{card.name}</span>
              <span className="text-small text-fg-muted">{card.detail}</span>
            </span>
          </span>
        ),
      }))}
    />
  );
}
