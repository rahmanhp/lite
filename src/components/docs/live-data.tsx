"use client";

import dynamic from "next/dynamic";

/**
 * Working demos of the data and collaboration components. The code of each group loads only on the pages that show it:
 * some bring a library (drag and drop) and none are needed on the other docs pages. They are still rendered on the server.
 */

export const TimelineDemo = dynamic(() => import("./data-demos/view").then((module) => module.TimelineDemo));
export const CarouselDemo = dynamic(() => import("./data-demos/view").then((module) => module.CarouselDemo));
export const RollingNumberDemo = dynamic(() => import("./data-demos/view").then((module) => module.RollingNumberDemo));
export const ImageCompareDemo = dynamic(() => import("./data-demos/view").then((module) => module.ImageCompareDemo));
export const KeyValueListDemo = dynamic(() => import("./data-demos/view").then((module) => module.KeyValueListDemo));
export const ComparisonTableDemo = dynamic(() => import("./data-demos/view").then((module) => module.ComparisonTableDemo));
export const JsonViewerDemo = dynamic(() => import("./data-demos/view").then((module) => module.JsonViewerDemo));
export const AudioPlayerDemo = dynamic(() => import("./data-demos/view").then((module) => module.AudioPlayerDemo));
export const VideoPlayerDemo = dynamic(() => import("./data-demos/view").then((module) => module.VideoPlayerDemo));
export const OrgChartDemo = dynamic(() => import("./data-demos/view").then((module) => module.OrgChartDemo));
export const LeaderboardDemo = dynamic(() => import("./data-demos/view").then((module) => module.LeaderboardDemo));

export const SortableListDemo = dynamic(() => import("./data-demos/work").then((module) => module.SortableListDemo));
export const EventCalendarDemo = dynamic(() => import("./data-demos/work").then((module) => module.EventCalendarDemo));
export const GanttDemo = dynamic(() => import("./data-demos/work").then((module) => module.GanttDemo));
export const KanbanDemo = dynamic(() => import("./data-demos/work").then((module) => module.KanbanDemo));
export const FileManagerDemo = dynamic(() => import("./data-demos/work").then((module) => module.FileManagerDemo));
export const EditableGridDemo = dynamic(() => import("./data-demos/work").then((module) => module.EditableGridDemo));
export const SwipeDeckDemo = dynamic(() => import("./data-demos/work").then((module) => module.SwipeDeckDemo));

export const CommentThreadDemo = dynamic(() => import("./data-demos/people").then((module) => module.CommentThreadDemo));
export const ActivityFeedDemo = dynamic(() => import("./data-demos/people").then((module) => module.ActivityFeedDemo));
export const ReactionBarDemo = dynamic(() => import("./data-demos/people").then((module) => module.ReactionBarDemo));
export const PresenceBarDemo = dynamic(() => import("./data-demos/people").then((module) => module.PresenceBarDemo));
export const LiveCursorsDemo = dynamic(() => import("./data-demos/people").then((module) => module.LiveCursorsDemo));
export const VersionHistoryDemo = dynamic(() => import("./data-demos/people").then((module) => module.VersionHistoryDemo));
