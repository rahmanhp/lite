#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One project in ``LiteConfirmDeleteBlock``.
public struct LiteProjectItem: Identifiable {
  public var id: String
  public var name: String
  public var details: String

  public init(id: String, name: String, details: String) {
    self.id = id
    self.name = name
    self.details = details
  }
}

/// The words of ``LiteConfirmDeleteBlock``. The defaults are an example: replace them with your own.
public struct LiteConfirmDeleteContent {
  public var title = "Projects"
  public var deleteRow = "Delete Project…"
  public var question: (_ name: String) -> String = { "Delete “\($0)”?" }
  public var text = "Its notes and files will be deleted. You can’t undo this."
  public var cancel = "Cancel"
  public var delete = "Delete"
  public var projects = [
    LiteProjectItem(id: "website", name: "Website redesign", details: "12 notes"),
    LiteProjectItem(id: "app", name: "Mobile app", details: "8 notes"),
    LiteProjectItem(id: "brand", name: "Brand refresh", details: "3 notes"),
  ]

  public init() {}
}

/// An alert that asks before something that cannot be undone. The title names the thing, and the button says what it does.
public struct LiteConfirmDeleteBlock: View {
  @State private var isAsking: Bool
  @State private var asked: LiteProjectItem?
  let content: LiteConfirmDeleteContent
  let onDelete: (_ projectID: String) -> Void

  /// - Parameter asking: the id of the project whose alert opens with the window.
  public init(
    asking: String? = nil,
    content: LiteConfirmDeleteContent = LiteConfirmDeleteContent(),
    onDelete: @escaping (_ projectID: String) -> Void
  ) {
    let project = content.projects.first { $0.id == asking }
    _asked = State(initialValue: project)
    _isAsking = State(initialValue: project != nil)
    self.content = content
    self.onDelete = onDelete
  }

  public var body: some View {
    ScrollView {
      VStack(spacing: LiteTokens.Space.s3) {
        ForEach(content.projects, content: card)
      }
      .padding(LiteTokens.Space.s5)
    }
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
    .liteAlert(
      content.question(asked?.name ?? ""),
      isPresented: $isAsking,
      message: content.text,
      action: content.delete,
      role: .destructive,
      cancel: content.cancel
    ) {
      if let asked { onDelete(asked.id) }
    }
  }

  private func card(_ project: LiteProjectItem) -> some View {
    HStack {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
        Text(project.name).font(.headline).foregroundStyle(LiteTokens.Color.fg)
        Text(project.details).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      Spacer()
      Button(role: .destructive) {
        ask(project)
      } label: {
        Label(content.deleteRow, systemImage: "trash")
      }
      .buttonStyle(.liteIcon)
      .help(content.deleteRow)
    }
    .padding(LiteTokens.Space.s4)
    .background(
      LiteTokens.Color.surface,
      in: RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
    )
    .liteContextMenu {
      Button(content.deleteRow, role: .destructive) { ask(project) }
    }
  }

  private func ask(_ project: LiteProjectItem) {
    asked = project
    isAsking = true
  }
}
#endif
