<script lang="ts">
  import ActivityFeedDemo from "./ActivityFeedDemo.svelte";
  import AudioPlayerDemo from "./AudioPlayerDemo.svelte";
  import CarouselDemo from "./CarouselDemo.svelte";
  import CommentThreadDemo from "./CommentThreadDemo.svelte";
  import ComparisonTableDemo from "./ComparisonTableDemo.svelte";
  import EditableGridDemo from "./EditableGridDemo.svelte";
  import EventCalendarDemo from "./EventCalendarDemo.svelte";
  import FileManagerDemo from "./FileManagerDemo.svelte";
  import GanttDemo from "./GanttDemo.svelte";
  import ImageCompareDemo from "./ImageCompareDemo.svelte";
  import JsonViewerDemo from "./JsonViewerDemo.svelte";
  import KanbanDemo from "./KanbanDemo.svelte";
  import KeyValueListDemo from "./KeyValueListDemo.svelte";
  import LeaderboardDemo from "./LeaderboardDemo.svelte";
  import LiveCursorsDemo from "./LiveCursorsDemo.svelte";
  import OrgChartDemo from "./OrgChartDemo.svelte";
  import PresenceBarDemo from "./PresenceBarDemo.svelte";
  import ReactionBarDemo from "./ReactionBarDemo.svelte";
  import RollingNumberDemo from "./RollingNumberDemo.svelte";
  import SortableListDemo from "./SortableListDemo.svelte";
  import SwipeDeckDemo from "./SwipeDeckDemo.svelte";
  import TimelineDemo from "./TimelineDemo.svelte";
  import VersionHistoryDemo from "./VersionHistoryDemo.svelte";
  import VideoPlayerDemo from "./VideoPlayerDemo.svelte";
  import PreviewSection from "./PreviewSection.svelte";
  import { preview as copy } from "@/content/preview";

  const s = copy.sections;

  /** Data and collaboration: the 24 components of the fifth wave of new components. */
</script>

<PreviewSection id="timeline" title={s.timeline.title}>
  <TimelineDemo />
  <TimelineDemo company />
</PreviewSection>
<PreviewSection id="carousel" title={s.carousel.title}>
  <CarouselDemo />
</PreviewSection>
<PreviewSection id="sortable-list" title={s.sortableList.title}>
  <SortableListDemo />
</PreviewSection>
<PreviewSection id="rolling-number" title={s.rollingNumber.title}>
  <RollingNumberDemo />
</PreviewSection>
<PreviewSection id="image-compare" title={s.imageCompare.title}>
  <ImageCompareDemo />
</PreviewSection>
<PreviewSection id="key-value-list" title={s.keyValueList.title}>
  <KeyValueListDemo />
  <KeyValueListDemo layout="grid" />
</PreviewSection>
<PreviewSection id="comparison-table" title={s.comparisonTable.title}>
  <ComparisonTableDemo />
</PreviewSection>
<PreviewSection id="json-viewer" title={s.jsonViewer.title}>
  <JsonViewerDemo />
</PreviewSection>
<PreviewSection id="audio-player" title={s.audioPlayer.title}>
  <AudioPlayerDemo />
  <AudioPlayerDemo kind="compact" />
</PreviewSection>
<PreviewSection id="video-player" title={s.videoPlayer.title}>
  <VideoPlayerDemo />
</PreviewSection>
<PreviewSection id="event-calendar" title={s.eventCalendar.title}>
  <EventCalendarDemo />
  <EventCalendarDemo view="week" />
</PreviewSection>
<PreviewSection id="gantt" title={s.gantt.title}>
  <GanttDemo />
</PreviewSection>
<PreviewSection id="kanban" title={s.kanban.title}>
  <KanbanDemo />
</PreviewSection>
<PreviewSection id="org-chart" title={s.orgChart.title}>
  <OrgChartDemo />
  <OrgChartDemo layout="list" />
</PreviewSection>
<PreviewSection id="leaderboard" title={s.leaderboard.title}>
  <LeaderboardDemo />
  <LeaderboardDemo bars />
</PreviewSection>
<PreviewSection id="file-manager" title={s.fileManager.title}>
  <FileManagerDemo />
</PreviewSection>
<PreviewSection id="editable-grid" title={s.editableGrid.title}>
  <EditableGridDemo />
</PreviewSection>
<PreviewSection id="swipe-deck" title={s.swipeDeck.title}>
  <SwipeDeckDemo />
</PreviewSection>
<PreviewSection id="comment-thread" title={s.commentThread.title}>
  <CommentThreadDemo />
</PreviewSection>
<PreviewSection id="activity-feed" title={s.activityFeed.title}>
  <ActivityFeedDemo />
</PreviewSection>
<PreviewSection id="reaction-bar" title={s.reactionBar.title}>
  <ReactionBarDemo />
</PreviewSection>
<PreviewSection id="presence-bar" title={s.presenceBar.title}>
  <PresenceBarDemo />
</PreviewSection>
<PreviewSection id="live-cursors" title={s.liveCursors.title}>
  <LiveCursorsDemo />
</PreviewSection>
<PreviewSection id="version-history" title={s.versionHistory.title}>
  <VersionHistoryDemo />
</PreviewSection>
