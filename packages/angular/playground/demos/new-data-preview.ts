import { Component } from "@angular/core";
import { preview as copy } from "@/content/preview";
import { ActivityFeedDemo } from "./activity-feed-demo";
import { AudioPlayerDemo } from "./audio-player-demo";
import { CarouselDemo } from "./carousel-demo";
import { CommentThreadDemo } from "./comment-thread-demo";
import { ComparisonTableDemo } from "./comparison-table-demo";
import { EditableGridDemo } from "./editable-grid-demo";
import { EventCalendarDemo } from "./event-calendar-demo";
import { FileManagerDemo } from "./file-manager-demo";
import { GanttDemo } from "./gantt-demo";
import { ImageCompareDemo } from "./image-compare-demo";
import { JsonViewerDemo } from "./json-viewer-demo";
import { KanbanDemo } from "./kanban-demo";
import { KeyValueListDemo } from "./key-value-list-demo";
import { LeaderboardDemo } from "./leaderboard-demo";
import { LiveCursorsDemo } from "./live-cursors-demo";
import { OrgChartDemo } from "./org-chart-demo";
import { PresenceBarDemo } from "./presence-bar-demo";
import { PreviewSection } from "./preview-section";
import { ReactionBarDemo } from "./reaction-bar-demo";
import { RollingNumberDemo } from "./rolling-number-demo";
import { SortableListDemo } from "./sortable-list-demo";
import { SwipeDeckDemo } from "./swipe-deck-demo";
import { TimelineDemo } from "./timeline-demo";
import { VersionHistoryDemo } from "./version-history-demo";
import { VideoPlayerDemo } from "./video-player-demo";

const s = copy.sections;

@Component({
  selector: "app-new-data-preview",
  imports: [
    ActivityFeedDemo,
    AudioPlayerDemo,
    CarouselDemo,
    CommentThreadDemo,
    ComparisonTableDemo,
    EditableGridDemo,
    EventCalendarDemo,
    FileManagerDemo,
    GanttDemo,
    ImageCompareDemo,
    JsonViewerDemo,
    KanbanDemo,
    KeyValueListDemo,
    LeaderboardDemo,
    LiveCursorsDemo,
    OrgChartDemo,
    PresenceBarDemo,
    PreviewSection,
    ReactionBarDemo,
    RollingNumberDemo,
    SortableListDemo,
    SwipeDeckDemo,
    TimelineDemo,
    VersionHistoryDemo,
    VideoPlayerDemo,
  ],
  host: { class: "contents" },
  template: `
    <app-preview-section id="timeline" [title]="s.timeline.title">
      <app-timeline-demo></app-timeline-demo>
      <app-timeline-demo company></app-timeline-demo>
    </app-preview-section>
    <app-preview-section id="carousel" [title]="s.carousel.title">
      <app-carousel-demo></app-carousel-demo>
    </app-preview-section>
    <app-preview-section id="sortable-list" [title]="s.sortableList.title">
      <app-sortable-list-demo></app-sortable-list-demo>
    </app-preview-section>
    <app-preview-section id="rolling-number" [title]="s.rollingNumber.title">
      <app-rolling-number-demo></app-rolling-number-demo>
    </app-preview-section>
    <app-preview-section id="image-compare" [title]="s.imageCompare.title">
      <app-image-compare-demo></app-image-compare-demo>
    </app-preview-section>
    <app-preview-section id="key-value-list" [title]="s.keyValueList.title">
      <app-key-value-list-demo></app-key-value-list-demo>
      <app-key-value-list-demo layout="grid"></app-key-value-list-demo>
    </app-preview-section>
    <app-preview-section id="comparison-table" [title]="s.comparisonTable.title">
      <app-comparison-table-demo></app-comparison-table-demo>
    </app-preview-section>
    <app-preview-section id="json-viewer" [title]="s.jsonViewer.title">
      <app-json-viewer-demo></app-json-viewer-demo>
    </app-preview-section>
    <app-preview-section id="audio-player" [title]="s.audioPlayer.title">
      <app-audio-player-demo></app-audio-player-demo>
      <app-audio-player-demo kind="compact"></app-audio-player-demo>
    </app-preview-section>
    <app-preview-section id="video-player" [title]="s.videoPlayer.title">
      <app-video-player-demo></app-video-player-demo>
    </app-preview-section>
    <app-preview-section id="event-calendar" [title]="s.eventCalendar.title">
      <app-event-calendar-demo></app-event-calendar-demo>
      <app-event-calendar-demo view="week"></app-event-calendar-demo>
    </app-preview-section>
    <app-preview-section id="gantt" [title]="s.gantt.title">
      <app-gantt-demo></app-gantt-demo>
    </app-preview-section>
    <app-preview-section id="kanban" [title]="s.kanban.title">
      <app-kanban-demo></app-kanban-demo>
    </app-preview-section>
    <app-preview-section id="org-chart" [title]="s.orgChart.title">
      <app-org-chart-demo></app-org-chart-demo>
      <app-org-chart-demo layout="list"></app-org-chart-demo>
    </app-preview-section>
    <app-preview-section id="leaderboard" [title]="s.leaderboard.title">
      <app-leaderboard-demo></app-leaderboard-demo>
      <app-leaderboard-demo bars></app-leaderboard-demo>
    </app-preview-section>
    <app-preview-section id="file-manager" [title]="s.fileManager.title">
      <app-file-manager-demo></app-file-manager-demo>
    </app-preview-section>
    <app-preview-section id="editable-grid" [title]="s.editableGrid.title">
      <app-editable-grid-demo></app-editable-grid-demo>
    </app-preview-section>
    <app-preview-section id="swipe-deck" [title]="s.swipeDeck.title">
      <app-swipe-deck-demo></app-swipe-deck-demo>
    </app-preview-section>
    <app-preview-section id="comment-thread" [title]="s.commentThread.title">
      <app-comment-thread-demo></app-comment-thread-demo>
    </app-preview-section>
    <app-preview-section id="activity-feed" [title]="s.activityFeed.title">
      <app-activity-feed-demo></app-activity-feed-demo>
    </app-preview-section>
    <app-preview-section id="reaction-bar" [title]="s.reactionBar.title">
      <app-reaction-bar-demo></app-reaction-bar-demo>
    </app-preview-section>
    <app-preview-section id="presence-bar" [title]="s.presenceBar.title">
      <app-presence-bar-demo></app-presence-bar-demo>
    </app-preview-section>
    <app-preview-section id="live-cursors" [title]="s.liveCursors.title">
      <app-live-cursors-demo></app-live-cursors-demo>
    </app-preview-section>
    <app-preview-section id="version-history" [title]="s.versionHistory.title">
      <app-version-history-demo></app-version-history-demo>
    </app-preview-section>
  `,
})
export class NewDataPreview {
  protected readonly s = s;
}
