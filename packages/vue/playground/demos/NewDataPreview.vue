<script setup lang="ts">
import { preview as copy } from "@/content/preview";
import ActivityFeedDemo from "./ActivityFeedDemo.vue";
import AudioPlayerDemo from "./AudioPlayerDemo.vue";
import CarouselDemo from "./CarouselDemo.vue";
import CommentThreadDemo from "./CommentThreadDemo.vue";
import ComparisonTableDemo from "./ComparisonTableDemo.vue";
import EditableGridDemo from "./EditableGridDemo.vue";
import EventCalendarDemo from "./EventCalendarDemo.vue";
import FileManagerDemo from "./FileManagerDemo.vue";
import GanttDemo from "./GanttDemo.vue";
import ImageCompareDemo from "./ImageCompareDemo.vue";
import JsonViewerDemo from "./JsonViewerDemo.vue";
import KanbanDemo from "./KanbanDemo.vue";
import KeyValueListDemo from "./KeyValueListDemo.vue";
import LeaderboardDemo from "./LeaderboardDemo.vue";
import LiveCursorsDemo from "./LiveCursorsDemo.vue";
import OrgChartDemo from "./OrgChartDemo.vue";
import PresenceBarDemo from "./PresenceBarDemo.vue";
import PreviewSection from "./PreviewSection.vue";
import ReactionBarDemo from "./ReactionBarDemo.vue";
import RollingNumberDemo from "./RollingNumberDemo.vue";
import SortableListDemo from "./SortableListDemo.vue";
import SwipeDeckDemo from "./SwipeDeckDemo.vue";
import TimelineDemo from "./TimelineDemo.vue";
import VersionHistoryDemo from "./VersionHistoryDemo.vue";
import VideoPlayerDemo from "./VideoPlayerDemo.vue";

const s = copy.sections;

/** Data and collaboration: the 24 components of the fifth wave of new components. */
</script>

<template>
  <PreviewSection id="timeline" :title="s.timeline.title">
    <TimelineDemo />
    <TimelineDemo company />
  </PreviewSection>
  <PreviewSection id="carousel" :title="s.carousel.title">
    <CarouselDemo />
  </PreviewSection>
  <PreviewSection id="sortable-list" :title="s.sortableList.title">
    <SortableListDemo />
  </PreviewSection>
  <PreviewSection id="rolling-number" :title="s.rollingNumber.title">
    <RollingNumberDemo />
  </PreviewSection>
  <PreviewSection id="image-compare" :title="s.imageCompare.title">
    <ImageCompareDemo />
  </PreviewSection>
  <PreviewSection id="key-value-list" :title="s.keyValueList.title">
    <KeyValueListDemo />
    <KeyValueListDemo layout="grid" />
  </PreviewSection>
  <PreviewSection id="comparison-table" :title="s.comparisonTable.title">
    <ComparisonTableDemo />
  </PreviewSection>
  <PreviewSection id="json-viewer" :title="s.jsonViewer.title">
    <JsonViewerDemo />
  </PreviewSection>
  <PreviewSection id="audio-player" :title="s.audioPlayer.title">
    <AudioPlayerDemo />
    <AudioPlayerDemo kind="compact" />
  </PreviewSection>
  <PreviewSection id="video-player" :title="s.videoPlayer.title">
    <VideoPlayerDemo />
  </PreviewSection>
  <PreviewSection id="event-calendar" :title="s.eventCalendar.title">
    <EventCalendarDemo />
    <EventCalendarDemo view="week" />
  </PreviewSection>
  <PreviewSection id="gantt" :title="s.gantt.title">
    <GanttDemo />
  </PreviewSection>
  <PreviewSection id="kanban" :title="s.kanban.title">
    <KanbanDemo />
  </PreviewSection>
  <PreviewSection id="org-chart" :title="s.orgChart.title">
    <OrgChartDemo />
    <OrgChartDemo layout="list" />
  </PreviewSection>
  <PreviewSection id="leaderboard" :title="s.leaderboard.title">
    <LeaderboardDemo />
    <LeaderboardDemo bars />
  </PreviewSection>
  <PreviewSection id="file-manager" :title="s.fileManager.title">
    <FileManagerDemo />
  </PreviewSection>
  <PreviewSection id="editable-grid" :title="s.editableGrid.title">
    <EditableGridDemo />
  </PreviewSection>
  <PreviewSection id="swipe-deck" :title="s.swipeDeck.title">
    <SwipeDeckDemo />
  </PreviewSection>
  <PreviewSection id="comment-thread" :title="s.commentThread.title">
    <CommentThreadDemo />
  </PreviewSection>
  <PreviewSection id="activity-feed" :title="s.activityFeed.title">
    <ActivityFeedDemo />
  </PreviewSection>
  <PreviewSection id="reaction-bar" :title="s.reactionBar.title">
    <ReactionBarDemo />
  </PreviewSection>
  <PreviewSection id="presence-bar" :title="s.presenceBar.title">
    <PresenceBarDemo />
  </PreviewSection>
  <PreviewSection id="live-cursors" :title="s.liveCursors.title">
    <LiveCursorsDemo />
  </PreviewSection>
  <PreviewSection id="version-history" :title="s.versionHistory.title">
    <VersionHistoryDemo />
  </PreviewSection>
</template>
