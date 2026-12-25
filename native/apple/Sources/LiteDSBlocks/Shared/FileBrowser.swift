import LiteDS
import LiteDSComponents
import SwiftUI

extension LiteFile {
  /// The example files of ``LiteFileBrowserBlock``.
  public static var examples: [LiteFile] {
    [
      .init(id: "design", name: "Design", kind: .folder, changed: "Today"),
      .init(id: "contracts", name: "Contracts", kind: .folder, changed: "Monday"),
      .init(id: "plan", name: "Plan for spring.txt", kind: .document, size: 18_400, changed: "Today"),
      .init(id: "budget", name: "Budget 2027.pdf", kind: .pdf, size: 412_000, changed: "Yesterday"),
      .init(id: "film", name: "Short film.mp4", kind: .video, size: 48_600_000, changed: "12 Dec"),
      .init(id: "old", name: "Old site.zip", kind: .archive, size: 126_000_000, changed: "3 Nov"),
      .init(id: "cover", name: "Cover.png", kind: .image, parent: "design", size: 2_300_000, changed: "Yesterday"),
      .init(id: "voice", name: "How we write.txt", kind: .document, parent: "design", size: 9_100, changed: "9 Dec"),
      .init(id: "harbor", name: "Harbor Labs.pdf", kind: .pdf, parent: "contracts", size: 230_000, changed: "Monday"),
    ]
  }
}

/// The words of ``LiteFileBrowserBlock``. The defaults are an example: replace them with your own.
public struct LiteFileBrowserContent {
  public var title = "Files"
  public var allFiles = "All files"
  public var storage = "Storage"
  public var used = "6.4 of 15 GB"
  public var more = "Get more"
  public var undo = "Undo"
  public var deleted: (_ count: Int) -> String = { $0 == 1 ? "1 item deleted" : "\($0) items deleted" }
  public var now = "Today"

  public init() {
    #if os(macOS)
    allFiles = "All Files"
    more = "Get More"
    #endif
  }
}

/// The files of a team: folders, a list or a grid, new names, and a way back after deleting.
public struct LiteFileBrowserBlock: View {
  /// The files as they were before something was deleted.
  @State private var before: [LiteFile]?
  @Binding var files: [LiteFile]
  let storage: Double
  let content: LiteFileBrowserContent
  let onOpen: (_ fileID: String) -> Void
  let onMoreStorage: () -> Void

  /// - Parameters:
  ///   - files: start with ``LiteFile/examples``.
  ///   - storage: how much of the storage is used, from 0 to 1.
  public init(
    files: Binding<[LiteFile]>,
    storage: Double,
    content: LiteFileBrowserContent = LiteFileBrowserContent(),
    onOpen: @escaping (_ fileID: String) -> Void,
    onMoreStorage: @escaping () -> Void
  ) {
    _files = files
    self.storage = storage
    self.content = content
    self.onOpen = onOpen
    self.onMoreStorage = onMoreStorage
  }

  /// A folder takes what is in it along.
  static func removing(_ id: String, from files: [LiteFile]) -> [LiteFile] {
    var gone: Set<String> = [id]
    while let next = files.first(where: { file in !gone.contains(file.id) && file.parent.map { gone.contains($0) } == true }) {
      gone.insert(next.id)
    }
    return files.filter { !gone.contains($0.id) }
  }

  private var actions: LiteFileActions {
    LiteFileActions(
      onOpen: { onOpen($0.id) },
      onRename: { file, name in
        change(file) {
          $0.name = name
          $0.changed = content.now
        }
      },
      onDelete: { file in
        before = files
        files = Self.removing(file.id, from: files)
      },
      onMove: { file, parent in change(file) { $0.parent = parent } },
      onNewFolder: { name, parent in
        before = nil
        files.append(LiteFile(id: UUID().uuidString, name: name, kind: .folder, parent: parent, changed: content.now))
      }
    )
  }

  private func change(_ file: LiteFile, _ edit: (inout LiteFile) -> Void) {
    before = nil
    if let at = files.firstIndex(where: { $0.id == file.id }) { edit(&files[at]) }
  }

  public var body: some View {
    ScrollView {
      VStack(spacing: LiteTokens.Space.s4) {
        LiteFileManager(files, title: content.allFiles, actions: actions)
        HStack(spacing: LiteTokens.Space.s4) {
          VStack(spacing: LiteTokens.Space.s2) {
            HStack {
              Text(content.storage).fontWeight(.medium)
              Spacer()
              Text(content.used).foregroundStyle(LiteTokens.Color.fgMuted)
            }
            .font(.callout)
            ProgressView(value: storage).progressViewStyle(.lite)
          }
          .accessibilityElement(children: .combine)
          Button(content.more, action: onMoreStorage).buttonStyle(.lite(.bordered))
        }
        .padding(LiteTokens.Space.s4)
        .outlined()
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: 960)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .safeAreaInset(edge: .bottom) { undo }
    .blockTitle(content.title)
  }

  @ViewBuilder
  private var undo: some View {
    if let before {
      HStack(spacing: LiteTokens.Space.s3) {
        Text(content.deleted(before.count - files.count)).accessibilityAddTraits(.updatesFrequently)
        Spacer()
        Button(content.undo) {
          files = before
          self.before = nil
        }
        .buttonStyle(.lite(.plain))
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(.leading, LiteTokens.Space.s4)
      .padding(.trailing, LiteTokens.Space.s2)
      .padding(.vertical, LiteTokens.Space.s1)
      .background(LiteTokens.Color.muted, in: RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
      .frame(maxWidth: 440)
      .padding(LiteTokens.Space.s4)
    }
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

extension View {
  /// A box with a thin border.
  fileprivate func outlined(_ color: Color = LiteTokens.Color.line) -> some View {
    overlay(
      RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
        .strokeBorder(color, lineWidth: LiteTokens.Border.default)
    )
  }
}
