import {
  afterEveryRender,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  input,
  signal,
  TemplateRef,
  viewChild,
} from "@angular/core";
import { NgTemplateOutlet } from "@angular/common";
import { arrowDownStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { elementOf, watch } from "@/lib/reactive";
import { type Content, Render, useFilled } from "@/lib/render";
import { IconButton } from "./icon-button";

const LABELS = { conversation: "Conversation", latest: "Jump to latest" };

/** Space above the question that sits at the top (the padding of the list). */
const GAP = 16;

const calm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const newState = () => ({
  following: true,
  top: 0,
  /** The last question when the list was last measured, and whether a new one was asked since it opened. */
  question: undefined as Element | undefined,
  asked: false,
  /** The first message and its place, to notice older messages that were added above it. */
  first: null as Element | null,
  firstTop: 0,
  loading: false,
});

/**
 * Figma `Web / Conversation`: the scrolling list of messages, 20px between turns and 640px wide at most. It fills the
 * height of its parent, follows new text, and stops as soon as the reader scrolls up. A new question moves to the top,
 * so the reply has room to grow under it. Older messages load above without a jump.
 */
@Component({
  selector: "[liteConversation]",
  imports: [Icon, IconButton, NgTemplateOutlet, Render],
  host: { "data-slot": "conversation", "[class]": "classes()" },
  template: `
    <ng-template #children><ng-content /></ng-template>
    @if (isEmpty()) {
      <div class="m-auto flex w-full max-w-160 flex-col items-center gap-4 p-4">
        <ng-container *liteRender="empty(); let text">{{ text }}</ng-container>
      </div>
    } @else {
      <div
        #viewRef
        role="log"
        [attr.aria-label]="l().conversation"
        tabindex="0"
        (scroll)="onScroll()"
        class="min-h-0 flex-1 overflow-y-auto [overflow-anchor:none] focus-visible:-outline-offset-2"
      >
        <div #listRef class="relative mx-auto flex w-full max-w-160 flex-col gap-5 p-4">
          <ng-container [ngTemplateOutlet]="children" />
        </div>
        <div #roomRef aria-hidden="true"></div>
      </div>
      @if (!atEnd()) {
        <button
          liteIconButton
          size="sm"
          variant="secondary"
          [aria-label]="l().latest"
          (click)="onIconButtonClick()"
          class="absolute bottom-3 left-1/2 -translate-x-1/2 animate-spring-in rounded-full shadow-md"
        >
          <svg [liteIcon]="arrowDownStrokeIcon"></svg>
        </button>
      }
    }
  `,
})
export class Conversation {
  /** Shown when there are no messages: a question and Suggestions. */
  readonly empty = input<Content>();
  /** Follows new text while the end is in view. */
  readonly follow = input(true, { transform: booleanAttribute });
  /** Called near the first message, to load older ones above it. */
  readonly onReachStart = input<(() => void) | undefined>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  private readonly viewRef = viewChild<unknown, ElementRef<HTMLDivElement>>("viewRef", { read: ElementRef });
  protected readonly view = elementOf(this.viewRef);
  private readonly listRef = viewChild<unknown, ElementRef<HTMLDivElement>>("listRef", { read: ElementRef });
  protected readonly list = elementOf(this.listRef);
  private readonly roomRef = viewChild<unknown, ElementRef<HTMLDivElement>>("roomRef", { read: ElementRef });
  protected readonly room = elementOf(this.roomRef);
  protected readonly atEnd = signal(true);
  private readonly state = newState();
  private readonly children = viewChild.required<TemplateRef<unknown>>("children");
  private readonly filled = useFilled();
  protected readonly isEmpty = computed(() => !this.filled(this.children()));
  protected readonly measure = () => {
    const room = this.room();
    const el = this.view();
    const items = this.list();
    const s = this.state;
    if (!el || !items) return;

    if (s.first && s.first !== items.firstElementChild && items.contains(s.first)) {
      el.scrollTop += (s.first as HTMLElement).offsetTop - s.firstTop;
      s.loading = false;
    }
    s.first = items.firstElementChild;
    s.firstTop = (s.first as HTMLElement | null)?.offsetTop ?? 0;

    const questions = items.querySelectorAll<HTMLElement>("[data-slot=message][data-from=user]");
    const question = questions[questions.length - 1];
    const isNew = question !== undefined && s.question !== undefined && s.question !== question && !s.loading;
    s.question = question;
    if (isNew) {
      s.asked = true;
      s.following = true;
      this.atEnd.set(true);
    }
    // Empty room under a short reply, so that the end of the list is where the question sits at the top.
    const height = s.asked && question ? Math.max(0, el.clientHeight - GAP - (items.offsetHeight - question.offsetTop)) : 0;
    if (room) room.style.height = `${height}px`;
    if (this.follow() && s.following) el.scrollTo?.({ top: el.scrollHeight, behavior: isNew && !calm() ? "smooth" : "auto" });
  };
  protected onScroll() {
    const onReachStart = this.onReachStart();
    const el = this.view();
    const s = this.state;
    if (!el) return;
    const end = el.scrollHeight - el.scrollTop - el.clientHeight < 32;
    // Only a move up stops following: a smooth scroll to the end passes here many times on its way.
    if (end) s.following = true;
    else if (el.scrollTop < s.top - 1) s.following = false;
    this.atEnd.set(end || s.following);
    if (el.scrollTop < 64 && el.scrollTop < s.top && onReachStart && !s.loading) {
      s.loading = true;
      onReachStart();
    } else if (el.scrollTop >= 64) {
      s.loading = false;
    }
    s.top = el.scrollTop;
  }
  protected onIconButtonClick() {
    const el = this.view();
    if (!el) return;
    this.state.following = true;
    this.atEnd.set(true);
    el.focus({ preventScroll: true });
    el.scrollTo({ top: el.scrollHeight, behavior: calm() ? "auto" : "smooth" });
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      this.isEmpty() ? "flex h-full min-h-0 flex-col overflow-y-auto bg-bg" : "relative flex h-full min-h-0 flex-col bg-bg",
      this.userClass(),
    ),
  );
  protected readonly arrowDownStrokeIcon = arrowDownStrokeIcon;
  constructor() {
    // Every render can add a message; a reply also grows between renders (images, fonts, a resized window).
    afterNextRender(this.measure);
    afterEveryRender(this.measure);
    watch(() => this.follow(), this.measure);
    afterRenderEffect((onCleanup) => {
      const view = this.view();
      const list = this.list();
      if (typeof ResizeObserver === "undefined" || !view || !list) return;
      const observer = new ResizeObserver(this.measure);
      observer.observe(view);
      observer.observe(list);
      onCleanup(() => observer.disconnect());
    });
  }
}
