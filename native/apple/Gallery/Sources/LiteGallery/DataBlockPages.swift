import LiteDS
import LiteDSBlocks
import LiteDSComponents
import SwiftUI

/// The blocks that use the data, collaboration and chart components.
struct DataBlock: View {
  static let names: Set<String> = [
    "block-kanban-board", "block-project-home", "block-team-calendar", "block-file-browser", "block-task-detail",
    "block-product-detail", "block-orders", "block-order-tracking", "block-social-feed", "block-audio-page", "block-video-page",
    "block-column-chooser", "block-editable-sheet", "block-audit-log", "block-project-timeline", "block-document-review",
    "block-analytics-dashboard", "block-metric-detail", "block-goals-progress", "block-period-comparison",
    "block-conversion-funnel", "block-ai-usage", "block-cohort-retention",
  ]
  let name: String
  @State private var isOn = true
  @State private var isOff = false
  @State private var board = LiteKanbanColumn.examples
  @State private var files = LiteFile.examples
  @State private var task = LiteTaskDetails.example
  @State private var posts = LiteSocialPost.examples
  @State private var reactions = [LiteReaction("👍", count: 48), LiteReaction("🎉", count: 12, isMine: true)]
  @StateObject private var video = LiteMedia(URL(fileURLWithPath: "/dev/null"), duration: 184)

  private let ana = LitePerson(id: "ana", name: "Ana Putri")
  private let comments = [
    LiteComment(
      id: "1",
      author: LitePerson(id: "dina", name: "Dina Kusuma"),
      text: "It still jumps on the smallest phone. Can you look at it?",
      time: "9:40"
    ),
    LiteComment(id: "2", author: LitePerson(id: "bima", name: "Bima Surya"), text: "Fixed. I will test it today.", time: "10:12"),
  ]

  static func day(_ year: Int, _ month: Int, _ day: Int) -> Date {
    Calendar.current.date(from: DateComponents(year: year, month: month, day: day)) ?? Date()
  }

  var body: some View {
    switch name {
    case "block-kanban-board": LiteKanbanBoardBlock(columns: $board, onAdd: { _ in }, onOpen: { _ in })
    case "block-project-home":
      LiteProjectHomeBlock(onAdd: {}, onOpenActivity: { _ in }, onOpenFile: { _ in }, onAllFiles: {})
    case "block-team-calendar":
      LiteTeamCalendarBlock(
        calendars: LiteTeamCalendar.examples,
        today: Self.day(2026, 12, 16),
        onAdd: {},
        onAnswer: { _, _ in }
      )
    case "block-file-browser": LiteFileBrowserBlock(files: $files, storage: 0.43, onOpen: { _ in }, onMoreStorage: {})
    case "block-task-detail":
      LiteTaskDetailBlock(
        task: $task,
        comments: comments,
        me: ana,
        commentActions: LiteCommentActions(onReply: { _ in })
      )
    case "block-product-detail":
      LiteProductDetailBlock(isSaved: $isOff, isAdded: false, onAdd: { _, _ in }, onOpenReviews: {})
    case "block-orders": LiteOrdersBlock(orders: LitePurchase.examples, onAction: { _, _ in })
    case "block-order-tracking": LiteOrderTrackingBlock(onNeighbor: {}, onOtherDay: {})
    case "block-social-feed": LiteSocialFeedBlock(posts: $posts, onPost: { _ in }, onOpenComments: { _ in })
    case "block-audio-page": LiteAudioPageBlock(episodes: LiteEpisode.examples, isFollowing: $isOff)
    case "block-video-page":
      LiteVideoPageBlock(
        video: video,
        isFollowing: $isOn,
        reactions: $reactions,
        comments: comments,
        me: ana,
        commentActions: LiteCommentActions(onReply: { _ in }),
        onOpenVideo: { _ in }
      )
    case "block-analytics-dashboard": LiteAnalyticsDashboardBlock(periods: LiteAnalyticsPeriod.examples, chosen: 1)
    case "block-metric-detail": LiteMetricDetailBlock()
    case "block-goals-progress": LiteGoalsProgressBlock(goals: LiteGoal.examples, elapsed: 9 / 13)
    case "block-period-comparison": LitePeriodComparisonBlock(numbers: LiteComparedNumber.examples)
    case "block-conversion-funnel": LiteConversionFunnelBlock(groups: LiteFunnelGroup.examples)
    case "block-ai-usage": LiteAiUsageBlock(groups: LiteAiUsageGroup.examples, stopsAtBudget: $isOn, onChangeBudget: {})
    default: wide
    }
  }

  #if os(macOS)
  @State private var plan = LiteProjectTimelineBlock.exampleTasks
  @State private var parts = LiteReviewPart.examples

  @ViewBuilder
  private var wide: some View {
    switch name {
    case "block-column-chooser": LiteColumnChooserBlock()
    case "block-editable-sheet": LiteEditableSheetBlock(rows: LiteBudgetRow.examples, onSave: { _ in })
    case "block-cohort-retention": LiteCohortRetentionBlock(cohorts: LiteCohort.examples)
    case "block-audit-log": LiteAuditLogBlock(entries: LiteAuditEntry.examples, onDownload: {})
    case "block-project-timeline":
      LiteProjectTimelineBlock(tasks: $plan, goal: Self.day(2027, 2, 26), today: Self.day(2027, 1, 13))
    default: LiteDocumentReviewBlock(parts: $parts, isApproved: $isOff, me: ana, onRestore: { _ in })
    }
  }
  #else
  private var wide: some View { EmptyView() }
  #endif
}
