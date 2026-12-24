#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One place of the app in the sidebar of ``LiteAppShellBlock``.
public struct LiteDestination: Identifiable {
  public var id: String
  public var name: String
  public var systemImage: String
  public var count: Int

  public init(id: String, name: String, systemImage: String, count: Int = 0) {
    self.id = id
    self.name = name
    self.systemImage = systemImage
    self.count = count
  }
}

/// A titled group of places in the sidebar of ``LiteAppShellBlock``.
public struct LiteDestinationGroup: Identifiable {
  public var name: String
  public var destinations: [LiteDestination]
  public var id: String { name }

  public init(_ name: String, destinations: [LiteDestination]) {
    self.name = name
    self.destinations = destinations
  }
}

/// The words of ``LiteAppShellBlock``. The defaults are an example: replace them with your own.
public struct LiteAppShellContent {
  public var groups = [
    LiteDestinationGroup(
      "Library",
      destinations: [
        LiteDestination(id: "notes", name: "All Notes", systemImage: "note.text"),
        LiteDestination(id: "favorites", name: "Favorites", systemImage: "star", count: 4),
        LiteDestination(id: "archive", name: "Archive", systemImage: "archivebox"),
      ]
    ),
    LiteDestinationGroup(
      "Teams",
      destinations: [
        LiteDestination(id: "design", name: "Design", systemImage: "folder", count: 12),
        LiteDestination(id: "marketing", name: "Marketing", systemImage: "folder"),
      ]
    ),
  ]

  public init() {}
}

/// The main window of an app: a sidebar with its places, and the page of the place that is selected. The system lets people
/// hide the sidebar and change its width.
///
/// ```swift
/// LiteAppShellBlock(selected: "notes") { id in
///   switch id {
///   case "archive": ArchiveView()
///   default: NotesView()
///   }
/// }
/// ```
public struct LiteAppShellBlock<Page: View>: View {
  @State private var selected: String?
  let content: LiteAppShellContent
  let page: (_ id: String) -> Page

  /// - Parameters:
  ///   - selected: the id of the place that is open first.
  ///   - page: the content of the place with this id. Its `navigationTitle` is the title of the window.
  public init(
    selected: String,
    content: LiteAppShellContent = LiteAppShellContent(),
    @ViewBuilder page: @escaping (_ id: String) -> Page
  ) {
    _selected = State(initialValue: selected)
    self.content = content
    self.page = page
  }

  public var body: some View {
    NavigationSplitView {
      List(selection: $selected) {
        ForEach(content.groups) { group in
          Section(group.name) {
            ForEach(group.destinations) { destination in
              Label(destination.name, systemImage: destination.systemImage).badge(destination.count).tag(destination.id)
            }
          }
        }
      }
      .liteList(.sidebar)
      .navigationSplitViewColumnWidth(min: 160, ideal: 190)
    } detail: {
      if let selected { page(selected) }
    }
  }
}

/// An example page for ``LiteAppShellBlock``: notes as cards. Replace it with your own.
public struct LiteNotesExample: View {
  private let notes = [
    ("Weekly report", "Revenue is up 12% from last week…"),
    ("Design review", "Notes from Monday’s review of the new…"),
    ("Release notes", "Version 2.0 adds Dark mode and faster…"),
  ]

  public init() {}

  public var body: some View {
    ScrollView {
      VStack(spacing: LiteTokens.Space.s3) {
        ForEach(notes, id: \.0) { title, text in
          VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
            Text(title).font(.headline).foregroundStyle(LiteTokens.Color.fg)
            Text(text).foregroundStyle(LiteTokens.Color.fgMuted)
          }
          .frame(maxWidth: .infinity, alignment: .leading)
          .padding(LiteTokens.Space.s4)
          .background(
            LiteTokens.Color.surface,
            in: RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
          )
        }
      }
      .padding(LiteTokens.Space.s5)
    }
    .background(LiteTokens.Color.bg)
    .navigationTitle("Notes")
  }
}
#endif
