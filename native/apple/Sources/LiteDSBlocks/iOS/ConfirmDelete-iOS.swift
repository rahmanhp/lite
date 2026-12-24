#if os(iOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteConfirmDeleteBlock``. The defaults are an example: replace them with your own.
public struct LiteConfirmDeleteContent {
  public var title = "Project"
  public var rename = "Rename"
  public var move = "Move to folder"
  public var deleteRow = "Delete project"
  public var question = "Delete “Website redesign”?"
  public var text = "Its files and tasks will be deleted. You can’t undo this."
  public var cancel = "Cancel"
  public var delete = "Delete"

  public init() {}
}

/// An alert that asks before something that cannot be undone. The title names the thing, and the button says what it does.
public struct LiteConfirmDeleteBlock: View {
  @State private var isAsking: Bool
  let content: LiteConfirmDeleteContent
  let onRename: () -> Void
  let onMove: () -> Void
  let onDelete: () -> Void

  /// - Parameter isAsking: opens the alert with the screen.
  public init(
    isAsking: Bool = false,
    content: LiteConfirmDeleteContent = LiteConfirmDeleteContent(),
    onRename: @escaping () -> Void,
    onMove: @escaping () -> Void,
    onDelete: @escaping () -> Void
  ) {
    _isAsking = State(initialValue: isAsking)
    self.content = content
    self.onRename = onRename
    self.onMove = onMove
    self.onDelete = onDelete
  }

  public var body: some View {
    List {
      LiteSection {
        Button(action: onRename) { LiteListRow(content.rename, systemImage: "pencil") }
        Button(action: onMove) { LiteListRow(content.move, systemImage: "folder") }
      }
      LiteSection {
        Button(content.deleteRow, role: .destructive) { isAsking = true }
          .foregroundStyle(LiteTokens.Color.danger)
      }
    }
    .liteList(.insetGrouped)
    .liteNavigationBar(content.title, largeTitle: false)
    .liteAlert(
      content.question,
      isPresented: $isAsking,
      message: content.text,
      action: content.delete,
      role: .destructive,
      cancel: content.cancel,
      perform: onDelete
    )
  }
}
#endif
