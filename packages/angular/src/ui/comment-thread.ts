import {
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  input,
  linkedSignal,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from "@angular/core";
import { arrowCounterClockwiseStrokeIcon, checkCircleStrokeIcon, dotsThreeHorizontalStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { elementOf, uid } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";
import { Button } from "./button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu";
import { IconButton } from "./icon-button";
import { fill } from "./input-utils";
import { MentionInput } from "./mention-input";
import { PersonAvatar, type PickablePerson } from "./people-picker";
import { type Reaction, ReactionBar } from "./reaction-bar";
import { Focus } from "@/lib/focus";

const LABELS = {
  thread: "Comments",
  reply: "Reply",
  placeholder: "Write a reply. Use @ to mention someone.",
  send: "Send",
  save: "Save",
  cancel: "Cancel",
  edit: "Edit",
  remove: "Delete",
  edited: "Edited",
  actions: "Actions for the comment of {name}",
  editField: "Edit your comment",
  resolve: "Resolve",
  reopen: "Open again",
  resolved: "Resolved",
  more: "Show {count} more replies",
  oneMore: "Show 1 more reply",
};

export type ThreadComment = {
  id: string;
  author: PickablePerson;
  text: string;
  /** As people read it: "2 hours ago". */
  time: string;
  /** The same moment for machines. */
  dateTime?: string;
  edited?: boolean;
  /** Written by the person who looks: it can be edited and deleted. */
  mine?: boolean;
  reactions?: Reaction[];
};

/** The names after an @ stand out, as in the field they were written in. */
function withMentions(text: string, people: PickablePerson[]): Content {
  const names = [...new Set(people.map((person) => person.name))]
    .sort((a, b) => b.length - a.length)
    .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (names.length === 0) return text;
  return text
    .split(new RegExp(`(@(?:${names.join("|")}))`))
    .map((part, i) => (i % 2 ? { text: part, class: "font-medium text-link" } : part));
}

@Component({
  selector: "[liteCommentThreadEditForm]",
  imports: [Button, Focus, MentionInput],
  host: { "(submit)": "onFormSubmit($event)", "(keydown)": "onFormKeydown($event)", class: "flex flex-col gap-2" },
  template: `
    <div liteMentionInput [(value)]="draft" [aria-label]="l().editField" liteFocus [rows]="2" [people]="people()"></div>
    <div class="flex justify-end gap-2">
      <button liteButton size="sm" variant="ghost" (click)="onCancel()?.()">{{ l().cancel }}</button>
      <button liteButton type="submit" size="sm" [attr.disabled]="!draft().trim() ? '' : null">{{ l().save }}</button>
    </div>
  `,
})
class EditForm {
  readonly text = input.required<string>();
  readonly people = input.required<PickablePerson[]>();
  readonly l = input.required<typeof LABELS>();
  readonly onCancel = input.required<() => void>();
  readonly save = output<string>();
  protected readonly draft = linkedSignal(() => this.text());
  protected onFormSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (this.draft().trim()) this.save.emit(this.draft().trim());
  }
  protected onFormKeydown(event: KeyboardEvent) {
    if (event.key === "Escape" && !event.defaultPrevented) this.onCancel()?.();
  }
}

@Component({
  selector: "[liteCommentThreadComment]",
  imports: [
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    EditForm,
    Icon,
    IconButton,
    PersonAvatar,
    Portal,
    ReactionBar,
    Render,
  ],
  host: { class: "group/comment flex animate-message-in gap-2.5" },
  template: `
    <span litePersonAvatar [person]="comment().author" class="size-8 text-caption font-semibold"></span>
    <div class="flex min-w-0 flex-1 flex-col gap-1">
      <div class="flex min-h-7 items-center gap-2">
        <span class="flex min-w-0 flex-wrap items-baseline gap-x-2">
          <span class="text-small font-semibold text-fg">{{ comment().author.name }}</span>
          <span class="text-caption text-fg-muted">
            <time [attr.datetime]="comment().dateTime">{{ comment().time }}</time>
            @if (comment().edited) {
              {{ " · " + l().edited }}
            }
          </span>
        </span>
        @if (comment().mine && (onEdit() || onDelete()) && !editing()) {
          <ng-container liteDropdownMenu [modal]="false">
            <button
              liteDropdownMenuTrigger
              liteIconButton
              size="sm"
              [aria-label]="fill(l().actions, { name: comment().author.name })"
              class="ml-auto size-7 text-fg-muted"
            >
              <svg [liteIcon]="dotsThreeHorizontalStrokeIcon"></svg>
            </button>
            <div *litePortal liteDropdownMenuContent align="end" class="min-w-32">
              @if (onEdit()) {
                <div liteDropdownMenuItem (select)="editing.set(true)">{{ l().edit }}</div>
              }
              @if (onDelete()) {
                <div liteDropdownMenuItem tone="danger" (select)="onDelete()?.(comment().id)">{{ l().remove }}</div>
              }
            </div>
          </ng-container>
        }
      </div>
      @if (editing()) {
        <form
          liteCommentThreadEditForm
          [text]="comment().text"
          [people]="people()"
          [l]="l()"
          [onCancel]="() => editing.set(false)"
          (save)="onSave($event)"
        ></form>
      } @else {
        <p class="text-small wrap-anywhere whitespace-pre-wrap text-fg">
          <ng-container *liteRender="withMentions(comment().text, known()); let text">{{ text }}</ng-container>
        </p>
      }
      @if (comment().reactions?.length || onReact()) {
        <div
          liteReactionBar
          [value]="comment().reactions ?? []"
          [canAdd]="onReact() !== undefined"
          (valueChange)="onReact()?.(comment().id, $event)"
          class="mt-1"
        ></div>
      }
    </div>
  `,
})
class Comment {
  readonly comment = input.required<ThreadComment>();
  readonly people = input.required<PickablePerson[]>();
  readonly known = input.required<PickablePerson[]>();
  readonly editing = model(false);
  readonly onEdit = input<((id: string, text: string) => void) | undefined>();
  readonly onDelete = input<((id: string) => void) | undefined>();
  readonly onReact = input<((id: string, reactions: Reaction[]) => void) | undefined>();
  readonly l = input.required<typeof LABELS>();
  protected onSave(next: string) {
    this.editing.set(false);
    if (next !== this.comment().text) this.onEdit()?.(this.comment().id, next);
  }
  protected readonly fill = fill;
  protected readonly dotsThreeHorizontalStrokeIcon = dotsThreeHorizontalStrokeIcon;
  protected readonly withMentions = withMentions;
}

/** A talk about one thing on the page: the first comment, the replies, and a way to close it when it is settled. */
@Component({
  selector: "[liteCommentThread]",
  imports: [Button, Comment, Icon, MentionInput, PersonAvatar],
  host: { "data-slot": "comment-thread", "[attr.aria-label]": "ariaLabel() ?? l().thread", "[class]": "classes()" },
  template: `
    @if (quote() || resolved() || resolvable()) {
      <div class="flex items-start gap-2">
        <div class="flex min-w-0 flex-1 flex-col gap-1">
          @if (quote()) {
            <blockquote class="border-l-2 border-warning py-1 pl-3 text-small text-fg-muted">{{ quote() }}</blockquote>
          }
          @if (resolved()) {
            <span class="flex h-8 animate-fade-in items-center gap-1.5 text-small font-medium text-success">
              <svg [liteIcon]="checkCircleStrokeIcon" class="size-4"></svg>{{ l().resolved }}</span
            >
          }
        </div>
        @if (resolvable()) {
          <button liteButton size="sm" variant="ghost" (click)="resolved.set(!resolved())" class="text-fg-muted">
            @if (resolved()) {
              <svg [liteIcon]="arrowCounterClockwiseStrokeIcon"></svg>
            } @else {
              <svg [liteIcon]="checkCircleStrokeIcon"></svg>
            }
            {{ resolved() ? l().reopen : l().resolve }}
          </button>
        }
      </div>
    }
    <ul role="list" class="flex flex-col gap-4">
      @if (comments()[0]) {
        @for (key of [comments()[0].id]; track "" + key) {
          <li
            liteCommentThreadComment
            [comment]="comments()[0]"
            [people]="people()"
            [known]="known()"
            [editing]="editing() === comments()[0].id"
            [onEdit]="onEdit()"
            [onDelete]="onDelete()"
            [onReact]="onReact()"
            [l]="l()"
            (editingChange)="editing.set($event ? comments()[0].id : null)"
          ></li>
        }
      }
      @if (hidden() > 0) {
        <li>
          <button liteButton size="sm" variant="ghost" (click)="all.set(true)" class="ml-8 text-link">
            {{ hidden() === 1 ? l().oneMore : fill(l().more, { count: hidden() }) }}
          </button>
        </li>
      }
      @for (comment of replies().slice(hidden()); track comment.id) {
        <li
          liteCommentThreadComment
          [comment]="comment"
          [people]="people()"
          [known]="known()"
          [editing]="editing() === comment.id"
          [onEdit]="onEdit()"
          [onDelete]="onDelete()"
          [onReact]="onReact()"
          [l]="l()"
          (editingChange)="editing.set($event ? comment.id : null)"
        ></li>
      }
    </ul>
    @if (onReply() && !resolved()) {
      <form #formRef (submit)="onFormSubmit($event)" class="flex gap-2.5 border-t border-line pt-4">
        @if (me(); as me) {
          <span litePersonAvatar [person]="me" class="mt-0.5 size-8 text-caption font-semibold"></span>
        }
        <div class="flex min-w-0 flex-1 flex-col gap-2">
          <div
            liteMentionInput
            [id]="id + '-reply'"
            [aria-label]="l().reply"
            [placeholder]="l().placeholder"
            [rows]="1"
            [people]="people()"
            [value]="text()"
            (valueChange)="text.set($event)"
            (mentioned)="mentioned.set($event)"
            (keydown)="onMentionInputKeydown($event)"
          ></div>
          @if (text().trim()) {
            <div class="flex animate-fade-in justify-end">
              <button liteButton type="submit" size="sm">{{ l().send }}</button>
            </div>
          }
        </div>
      </form>
    }
  `,
})
export class CommentThread {
  /** The first comment and its replies, oldest first. */
  readonly comments = input.required<ThreadComment[]>();
  /** The person who writes, next to the reply field. */
  readonly me = input<PickablePerson>();
  /** People to mention with @. */
  readonly people = input<PickablePerson[]>([]);
  /** The part of the page the comment is about, quoted on top. */
  readonly quote = input<string>();
  /** Shows Resolve, which changes `resolved`. */
  readonly resolvable = input(false, { transform: booleanAttribute });
  readonly resolved = model(false);
  /** Replies in the middle fold away when there are more than this. */
  readonly maxReplies = input(4, { transform: numberAttribute });
  /** Without it, nobody can reply. `mentioned` has the ids of the people in the text. */
  readonly onReply = input<((text: string, mentioned: string[]) => void) | undefined>();
  readonly onEdit = input<((id: string, text: string) => void) | undefined>();
  readonly onDelete = input<((id: string) => void) | undefined>();
  readonly onReact = input<((id: string, reactions: Reaction[]) => void) | undefined>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uid();
  protected readonly all = signal(false);
  protected readonly editing = signal<string | null>(null);
  protected readonly text = signal("");
  protected readonly mentioned = signal<string[]>([]);
  private readonly formRef = viewChild<unknown, ElementRef<HTMLFormElement>>("formRef", { read: ElementRef });
  protected readonly form = elementOf(this.formRef);
  protected readonly replies = computed(() => this.comments().slice(1));
  // The newest replies stay: the middle folds away.
  protected readonly hidden = computed(() =>
    this.all() || this.replies().length <= this.maxReplies() ? 0 : this.replies().length - Math.max(1, this.maxReplies() - 1),
  );
  protected readonly known = computed(() => [...this.people(), ...this.comments().map((comment) => comment.author)]);
  protected send() {
    if (!this.text().trim()) return;
    this.onReply()?.(this.text().trim(), this.mentioned());
    this.text.set("");
    this.mentioned.set([]);
    this.form()?.querySelector("textarea")?.focus();
  }
  protected onFormSubmit(event: SubmitEvent) {
    event.preventDefault();
    this.send();
  }
  protected onMentionInputKeydown(event: KeyboardEvent) {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      this.send();
    }
  }
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("flex w-full flex-col gap-4 rounded-lg border border-line bg-bg p-4 text-left", this.userClass()),
  );
  protected readonly checkCircleStrokeIcon = checkCircleStrokeIcon;
  protected readonly arrowCounterClockwiseStrokeIcon = arrowCounterClockwiseStrokeIcon;
  protected readonly fill = fill;
}
