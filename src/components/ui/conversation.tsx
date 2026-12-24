"use client";

import { ArrowDownStrokeIcon } from "@liteds/icons-react";
import { Children, useCallback, useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { IconButton } from "./icon-button";

const LABELS = { conversation: "Conversation", latest: "Jump to latest" };

export type ConversationProps = ComponentProps<"div"> & {
  /** Shown when there are no messages: a question and Suggestions. */
  empty?: ReactNode;
  /** Follows new text while the end is in view. */
  follow?: boolean;
  /** Called near the first message, to load older ones above it. */
  onReachStart?: () => void;
  labels?: Partial<typeof LABELS>;
};

/** Space above the question that sits at the top (the padding of the list). */
const GAP = 16;
const calm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * Figma `Web / Conversation`: the scrolling list of messages, 20px between turns and 640px wide at most. It fills the
 * height of its parent, follows new text, and stops as soon as the reader scrolls up. A new question moves to the top,
 * so the reply has room to grow under it. Older messages load above without a jump.
 */
export function Conversation({ empty, follow = true, onReachStart, labels, className, children, ...props }: ConversationProps) {
  const l = { ...LABELS, ...labels };
  const view = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const [atEnd, setAtEnd] = useState(true);
  const state = useRef({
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
  const isEmpty = Children.toArray(children).length === 0;

  const measure = useCallback(() => {
    const el = view.current;
    const items = list.current;
    const s = state.current;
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
      setAtEnd(true);
    }
    // Empty room under a short reply, so that the end of the list is where the question sits at the top.
    const height = s.asked && question ? Math.max(0, el.clientHeight - GAP - (items.offsetHeight - question.offsetTop)) : 0;
    if (room.current) room.current.style.height = `${height}px`;
    if (follow && s.following) el.scrollTo?.({ top: el.scrollHeight, behavior: isNew && !calm() ? "smooth" : "auto" });
  }, [follow]);

  // Every render can add a message; a reply also grows between renders (images, fonts, a resized window).
  useLayoutEffect(measure);
  useEffect(() => {
    if (typeof ResizeObserver === "undefined" || !view.current || !list.current) return;
    const observer = new ResizeObserver(measure);
    observer.observe(view.current);
    observer.observe(list.current);
    return () => observer.disconnect();
  }, [measure, isEmpty]);

  const onScroll = () => {
    const el = view.current;
    const s = state.current;
    if (!el) return;
    const end = el.scrollHeight - el.scrollTop - el.clientHeight < 32;
    // Only a move up stops following: a smooth scroll to the end passes here many times on its way.
    if (end) s.following = true;
    else if (el.scrollTop < s.top - 1) s.following = false;
    setAtEnd(end || s.following);
    if (el.scrollTop < 64 && el.scrollTop < s.top && onReachStart && !s.loading) {
      s.loading = true;
      onReachStart();
    } else if (el.scrollTop >= 64) {
      s.loading = false;
    }
    s.top = el.scrollTop;
  };

  if (isEmpty) {
    return (
      <div
        data-slot="conversation"
        className={cn("flex h-full min-h-0 flex-col overflow-y-auto bg-bg", className)}
        {...props}
      >
        <div className="m-auto flex w-full max-w-160 flex-col items-center gap-4 p-4">{empty}</div>
      </div>
    );
  }
  return (
    <div data-slot="conversation" className={cn("relative flex h-full min-h-0 flex-col bg-bg", className)} {...props}>
      <div
        ref={view}
        role="log"
        aria-label={l.conversation}
        tabIndex={0}
        onScroll={onScroll}
        className="min-h-0 flex-1 overflow-y-auto [overflow-anchor:none] focus-visible:-outline-offset-2"
      >
        <div ref={list} className="relative mx-auto flex w-full max-w-160 flex-col gap-5 p-4">
          {children}
        </div>
        <div ref={room} aria-hidden="true" />
      </div>
      {!atEnd && (
        <IconButton
          size="sm"
          variant="secondary"
          aria-label={l.latest}
          onClick={() => {
            const el = view.current;
            if (!el) return;
            state.current.following = true;
            setAtEnd(true);
            el.focus({ preventScroll: true });
            el.scrollTo({ top: el.scrollHeight, behavior: calm() ? "auto" : "smooth" });
          }}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 animate-spring-in rounded-full shadow-md"
        >
          <ArrowDownStrokeIcon />
        </IconButton>
      )}
    </div>
  );
}
