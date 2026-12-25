import LiteDS
import LiteDSComponents
import SwiftUI

/// One file or folder on ``LiteProjectHomeBlock``.
public struct LiteProjectFile: Identifiable, Sendable {
  public var id: String
  public var name: String
  public var details: String
  public var isFolder: Bool

  public init(id: String, name: String, details: String, isFolder: Bool = false) {
    self.id = id
    self.name = name
    self.details = details
    self.isFolder = isFolder
  }
}

/// The words of ``LiteProjectHomeBlock``. The defaults are an example: replace them with your own.
public struct LiteProjectHomeContent {
  public var title = "Website refresh"
  public var about = "A faster site with one clear path to a sign-up. Live on 16 January."
  public var state = "On track"
  public var add = "New task"
  public var progress = "12 of 18 tasks done"
  public var done = 0.67
  public var steps = "Milestones"
  public var milestones: [LiteTimelineItem] = [
    .init("Design agreed", time: "4 Dec"),
    .init("First version to click", time: "18 Dec"),
    .init("Tests with customers", time: "8 Jan", details: "Five people, 30 minutes each.", state: .current),
    .init("Go live", time: "16 Jan", state: .upcoming),
  ]
  public var news = "What is new"
  public var activity: [LiteFeedItem] = [
    .init(
      id: "1",
      person: .init(id: "bima", name: "Bima Surya"),
      action: "finished",
      subject: "Menu for small phones",
      time: "20 min ago",
      systemImage: "checkmark.circle",
      tone: .green,
      isNew: true
    ),
    .init(
      id: "2",
      person: .init(id: "nadia", name: "Nadia Lestari"),
      action: "added",
      subject: "Test plan.pdf",
      time: "2 hours ago",
      systemImage: "paperclip",
      tone: .blue
    ),
    .init(
      id: "3",
      person: .init(id: "dina", name: "Dina Kusuma"),
      action: "moved the launch to",
      subject: "16 January",
      time: "Yesterday"
    ),
  ]
  public var files = "Files"
  public var allFiles = "All files"
  public var list: [LiteProjectFile] = [
    .init(id: "design", name: "Design", details: "14 files", isFolder: true),
    .init(id: "texts", name: "Texts, final.txt", details: "18 KB"),
    .init(id: "plan", name: "Test plan.pdf", details: "240 KB"),
  ]
  public var people: [LitePresence] = [
    .init(.init(id: "dina", name: "Dina Kusuma")),
    .init(.init(id: "bima", name: "Bima Surya")),
    .init(.init(id: "nadia", name: "Nadia Lestari"), isAway: true),
  ]

  public init() {
    #if os(macOS)
    title = "Website Refresh"
    add = "New Task"
    allFiles = "All Files"
    #endif
  }
}

/// The first page of a project: how far it is, what comes next, what changed, and the files people ask for.
public struct LiteProjectHomeBlock: View {
  let content: LiteProjectHomeContent
  let onAdd: () -> Void
  let onOpenActivity: (_ id: String) -> Void
  let onOpenFile: (_ fileID: String) -> Void
  let onAllFiles: () -> Void

  public init(
    content: LiteProjectHomeContent = LiteProjectHomeContent(),
    onAdd: @escaping () -> Void,
    onOpenActivity: @escaping (_ id: String) -> Void,
    onOpenFile: @escaping (_ fileID: String) -> Void,
    onAllFiles: @escaping () -> Void
  ) {
    self.content = content
    self.onAdd = onAdd
    self.onOpenActivity = onOpenActivity
    self.onOpenFile = onOpenFile
    self.onAllFiles = onAllFiles
  }

  public var body: some View {
    GeometryReader { box in
      let isWide = box.size.width >= 680
      ScrollView {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
          head
          VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
            Text(content.progress).font(.callout.weight(.medium))
            ProgressView(value: content.done).progressViewStyle(.lite)
          }
          .accessibilityElement(children: .combine)
          SideBySide(isWide: isWide) {
            Panel(title: content.steps) { LiteTimeline(content.milestones) }
            VStack(spacing: LiteTokens.Space.s4) {
              Panel(title: content.news) { LiteActivityFeed(content.activity) { onOpenActivity($0.id) } }
              files
            }
          }
        }
        .foregroundStyle(LiteTokens.Color.fg)
        .padding(LiteTokens.Space.s4)
        .frame(maxWidth: 960)
        .frame(maxWidth: .infinity)
      }
    }
    .background(LiteTokens.Color.bg)
    .toolbar {
      ToolbarItem(placement: .primaryAction) {
        Button(action: onAdd) { Label(content.add, systemImage: "plus") }
      }
    }
    .blockTitle(content.title)
  }

  private var head: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      Text(content.about).foregroundStyle(LiteTokens.Color.fgMuted)
      HStack {
        StatusPill(text: content.state, color: LiteTokens.Color.success, background: LiteTokens.Color.successSubtle)
        Spacer()
        LitePresenceBar(content.people)
      }
    }
  }

  private var files: some View {
    VStack(alignment: .leading, spacing: 0) {
      HStack {
        Text(content.files).font(.headline).accessibilityAddTraits(.isHeader)
        Spacer()
        Button(content.allFiles, action: onAllFiles).buttonStyle(.lite(.plain))
      }
      ForEach(content.list) { file in
        Divider().overlay(LiteTokens.Color.line)
        Button {
          onOpenFile(file.id)
        } label: {
          HStack(spacing: LiteTokens.Space.s3) {
            RowIcon(systemImage: file.isFolder ? "folder" : "doc")
            RowText(title: file.name, details: file.details)
          }
          .padding(.vertical, LiteTokens.Space.s2)
          .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
      }
    }
    .padding(LiteTokens.Space.s4)
    .outlined()
  }
}

extension View {
  /// The title of a screen on iOS, of the window on macOS.
  fileprivate func blockTitle(_ title: String) -> some View {
    #if os(iOS)
    liteNavigationBar(title, largeTitle: false)
    #else
    navigationTitle(title)
    #endif
  }
}

private struct RowText: View {
  let title: String
  let details: String

  var body: some View {
    VStack(alignment: .leading, spacing: 2) {
      Text(title).foregroundStyle(LiteTokens.Color.fg)
      Text(details).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .accessibilityElement(children: .combine)
  }
}

private struct RowIcon: View {
  let systemImage: String

  var body: some View {
    Image(systemName: systemImage)
      .foregroundStyle(LiteTokens.Color.fgMuted)
      .frame(width: LiteTokens.Space.s8, height: LiteTokens.Space.s8)
      .background(LiteTokens.Color.muted, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
      .accessibilityHidden(true)
  }
}

private struct StatusPill: View {
  let text: String
  let color: Color
  let background: Color

  var body: some View {
    Text(text)
      .font(.caption.weight(.medium))
      .foregroundStyle(color)
      .padding(.horizontal, LiteTokens.Space.s2)
      .padding(.vertical, 2)
      .background(background, in: Capsule())
  }
}

extension View {
  /// A box with a thin border.
  fileprivate func outlined(_ color: Color = LiteTokens.Color.line) -> some View {
    overlay(
      RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
        .strokeBorder(color, lineWidth: LiteTokens.Border.default)
    )
  }
}

/// A box with a title.
private struct Panel<Content: View>: View {
  let title: String
  @ViewBuilder let content: Content

  var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      Text(title).font(.headline).accessibilityAddTraits(.isHeader)
      content
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .padding(LiteTokens.Space.s4)
    .outlined()
  }
}

/// Parts next to each other in a wide window or on iPad, below each other on iPhone.
private struct SideBySide<Content: View>: View {
  let isWide: Bool
  @ViewBuilder let content: Content

  var body: some View {
    let layout =
      isWide
      ? AnyLayout(HStackLayout(alignment: .top, spacing: LiteTokens.Space.s6))
      : AnyLayout(VStackLayout(alignment: .leading, spacing: LiteTokens.Space.s4))
    layout { content }
  }
}
