import { type CollisionPriority, type Modifiers, type Plugins } from "@dnd-kit/abstract";
import {
  DragDropManager,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  Droppable,
  Feedback,
  type Sensors,
} from "@dnd-kit/dom";
import { Sortable } from "@dnd-kit/dom/sortable";
import { effect as follow } from "@dnd-kit/state";
import { DestroyRef, Injectable, type Signal, afterNextRender, effect, inject, signal, untracked } from "@angular/core";
import { tick } from "./reactive";

type Setup = {
  plugins?: Plugins<DragDropManager>;
  sensors?: Sensors;
  modifiers?: Modifiers<DragDropManager>;
  onStart: (event: DragStartEvent) => void;
  onOver: (event: DragOverEvent) => void;
  onEnd: (event: DragEndEvent) => void;
};

/** Connects @dnd-kit/dom to a component: `providers: [Drag]`, then `inject(Drag).setup({ … })`. */
@Injectable()
export class Drag {
  /** There is none on the server. */
  readonly manager = signal<DragDropManager | null>(null);
  private readonly destroyRef = inject(DestroyRef);

  setup(options: () => Setup) {
    afterNextRender(() => {
      const { plugins, sensors, modifiers, onStart, onOver, onEnd } = options();
      const manager = new DragDropManager({ plugins, sensors, modifiers });
      // dnd-kit measures again after Angular has shown the new order.
      let rendering: Promise<void> | null = null;
      manager.renderer = {
        get rendering() {
          return rendering ?? Promise.resolve();
        },
      };
      const wait = () => (rendering ??= tick().then(() => void (rendering = null)));
      const { monitor } = manager;
      monitor.addEventListener("beforedragstart", () => void wait());
      monitor.addEventListener("dragstart", (event) => onStart(event));
      monitor.addEventListener("dragover", (event) => (void wait(), onOver(event)));
      monitor.addEventListener("dragend", (event) => (void wait(), onEnd(event)));
      this.manager.set(manager);
      this.destroyRef.onDestroy(() => manager.destroy());
    });
  }

  /** The element that shows what is held, instead of the row itself. */
  overlay(element: Signal<HTMLElement | null>) {
    effect((onCleanup) => {
      const feedback = this.manager()?.plugins.find((plugin) => plugin instanceof Feedback);
      if (!feedback) return;
      feedback.overlay = element() ?? undefined;
      onCleanup(() => (feedback.overlay = undefined));
    });
  }
}

type Row = { id: string; index: number; group?: string; disabled?: boolean };

/** A row that can be dragged to another place. Returns whether it is held. */
export function sortable(row: () => Row, element: HTMLElement, handle: () => HTMLElement | null): Signal<boolean> {
  const drag = inject(Drag);
  const held = signal(false);
  const current = signal<Sortable | null>(null);
  effect((onCleanup) => {
    const manager = drag.manager();
    if (!manager) return;
    const made = untracked(() => new Sortable({ ...row(), element, handle: handle() ?? undefined, register: false }, manager));
    const unregister = made.register();
    const stop = follow(() => {
      const now = made.isDragSource;
      untracked(() => held.set(now));
    });
    current.set(made);
    onCleanup(() => {
      stop();
      unregister?.();
      made.destroy();
    });
  });
  effect(() => {
    const made = current();
    const { id, index, group, disabled = false } = row();
    if (!made) return;
    made.handle = handle() ?? undefined;
    made.id = id;
    made.group = group;
    made.index = index;
    made.disabled = disabled;
  });
  return held.asReadonly();
}

/** A place to drop on. Returns whether something is held over it. */
export function droppable(id: () => string, element: HTMLElement, collisionPriority: CollisionPriority): Signal<boolean> {
  const drag = inject(Drag);
  const over = signal(false);
  effect((onCleanup) => {
    const manager = drag.manager();
    if (!manager) return;
    const made = new Droppable({ id: id(), element, collisionPriority, register: false }, manager);
    const unregister = made.register();
    const stop = follow(() => {
      const now = made.isDropTarget;
      untracked(() => over.set(now));
    });
    onCleanup(() => {
      stop();
      unregister?.();
      made.destroy();
    });
  });
  return over.asReadonly();
}
