import { Component, signal } from "@angular/core";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CommentThread, type ThreadComment } from "@/components/ui/comment-thread";
import { type Reaction, ReactionBar } from "@/components/ui/reaction-bar";
import { VideoPlayer } from "@/components/ui/video-player";

const raka = { id: "raka", name: "Raka Putra" };

/** Example content: replace it with your own. The files are a short sample that comes with Lite. */
const content = {
  src: "/demo/waves.mp4",
  captions: [{ src: "/demo/waves.vtt", language: "en", label: "English" }],
  title: "Slow colors",
  detail: "12,480 views · 18 December 2026",
  author: "Studio Kopi",
  initials: "SK",
  followers: "8,200 followers",
  follow: "Follow",
  following: "Following",
  about: "Three minutes of color to look at while you breathe. Made with paint, water and a lot of patience.",
  reply: "Write a comment",
  next: "Up next",
  list: [
    { title: "Ink in water", detail: "4 min", color: "bg-primary" },
    { title: "The making of", detail: "9 min", color: "bg-warning" },
    { title: "Paper folds", detail: "3 min", color: "bg-success" },
  ],
  comments: [
    {
      id: "1",
      author: { id: "nadia", name: "Nadia Lestari" },
      text: "I watch this before every meeting now.",
      time: "2 days ago",
      reactions: [{ emoji: "❤️", count: 6 }],
    },
    { id: "2", author: { id: "bima", name: "Bima Surya" }, text: "How did you get the blue to stay so clear?", time: "Yesterday" },
  ] as ThreadComment[],
};

/** A video with who made it, reactions and comments under it, and what to watch next beside it. */
@Component({
  selector: "app-video-page",
  imports: [Avatar, AvatarFallback, Button, CommentThread, ReactionBar, VideoPlayer],
  host: { class: "contents" },
  template: `
    <div class="w-full max-w-280 @container">
      <div class="grid gap-6 @md:grid-cols-[1fr_16rem]">
        <div class="flex min-w-0 flex-col gap-4">
          <div liteVideoPlayer [src]="content.src" [title]="content.title" [captions]="content.captions"></div>
          <div>
            <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
            <p class="text-small text-fg-muted">{{ content.detail }}</p>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <span liteAvatar aria-hidden="true" [size]="40">
              <span liteAvatarFallback>{{ content.initials }}</span>
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-small font-semibold">{{ content.author }}</p>
              <p class="text-caption text-fg-muted">{{ content.followers }}</p>
            </div>
            <button
              liteButton
              size="sm"
              [variant]="follows() ? 'secondary' : 'primary'"
              [aria-pressed]="follows()"
              (click)="follows.set(!follows())"
            >
              {{ follows() ? content.following : content.follow }}
            </button>
          </div>
          <p class="text-small">{{ content.about }}</p>
          <div
            liteReactionBar
            [value]="[
              { emoji: '👍', count: 840 },
              { emoji: '❤️', count: 312, mine: true },
            ]"
          ></div>
          <section
            liteCommentThread
            [comments]="comments()"
            [me]="raka"
            [labels]="{ placeholder: content.reply }"
            [onReply]="(text) => comments.set([...comments(), { id: 'comment-' + (comments().length + 1), author: raka, text: text, time: 'Now', mine: true }])"
            [onReact]="onCommentThreadReact"
            [onEdit]="onCommentThreadEdit"
            [onDelete]="(id) => comments.set(comments().filter((one) => one.id !== id))"
          ></section>
        </div>
        <section aria-labelledby="video-page-next">
          <h3 id="video-page-next" class="text-body font-semibold">{{ content.next }}</h3>
          <ul class="mt-3 flex flex-col gap-3">
            @for (video of content.list; track video.title) {
              <li>
                <a href="#" class="group flex items-center gap-3 rounded-md">
                  <span aria-hidden="true" [class]="'aspect-16/9 w-28 shrink-0 rounded-md opacity-80 ' + video.color"></span>
                  <span class="min-w-0">
                    <span class="block text-small font-medium group-hover:underline">{{ video.title }}</span>
                    <span class="block text-caption text-fg-muted">{{ video.detail }}</span>
                  </span>
                </a>
              </li>
            }
          </ul>
        </section>
      </div>
    </div>
  `,
})
export class VideoPage {
  protected readonly follows = signal(false);
  protected readonly comments = signal(content.comments);
  protected readonly onCommentThreadReact = (id: string, reactions: Reaction[]) => {
    this.comments.set(this.comments().map((one) => (one.id === id ? { ...one, reactions } : one)));
  };
  protected readonly onCommentThreadEdit = (id: string, text: string) => {
    this.comments.set(this.comments().map((one) => (one.id === id ? { ...one, text, edited: true } : one)));
  };
  protected readonly content = content;
  protected readonly raka = raka;
}
