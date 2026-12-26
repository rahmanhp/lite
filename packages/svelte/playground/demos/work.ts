import type { KanbanCard } from "@/components/ui/kanban";

export type Card = KanbanCard & { label: string; due: string; person: string };

export const money = (value: unknown) => `$${Number(value).toFixed(2)}`;

export const TONES = ["bg-warning-subtle", "bg-success-subtle", "bg-danger-subtle", "bg-primary-subtle"];
