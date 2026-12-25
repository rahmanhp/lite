import LiteDS
import LiteDSComponents
import SwiftUI

/// The settings of a workspace, in ``LiteWorkspaceSettingsBlock``.
public struct LiteWorkspace: Equatable {
  public var name: String
  public var address: String
  public var language: String

  public init(name: String, address: String, language: String) {
    self.name = name
    self.address = address
    self.language = language
  }
}

/// The words of ``LiteWorkspaceSettingsBlock``. The defaults are an example: replace them with your own.
public struct LiteWorkspaceSettingsContent {
  public var title = "Workspace"
  public var lead = "These settings apply to everyone in Lite Design."
  public var logo = "Change logo"
  public var logoHint = "A square PNG or SVG works best."
  public var name = "Name"
  public var address = "Address"
  public var addressPrefix = "example.com/"
  public var addressHint = "Old links stop working when you change it."
  public var language = "Default language"
  public var languages = ["English", "Bahasa Indonesia"]
  public var save = "Save changes"
  public var delete = "Delete workspace"
  public var deleteDetails = "Removes every project, file and member. You cannot undo this."
  public var question = "Delete “Lite Design”?"
  public var questionText = "This removes 14 projects and access for 12 people. You cannot undo this."
  public var confirm = "Delete"
  public var cancel = "Cancel"

  public init() {
    #if os(macOS)
    logo = "Change Logo…"
    save = "Save Changes"
    delete = "Delete Workspace…"
    #endif
  }
}

/// Name, logo, address and language of a workspace, with deletion kept apart at the end.
public struct LiteWorkspaceSettingsBlock: View {
  /// What people typed, until it is saved.
  @State private var draft: LiteWorkspace?
  @State private var isAsking = false
  @Binding var workspace: LiteWorkspace
  let content: LiteWorkspaceSettingsContent
  let onChangeLogo: () -> Void
  let onDelete: () -> Void

  /// - Parameter workspace: what is saved. The block writes to it when people choose Save changes.
  public init(
    workspace: Binding<LiteWorkspace>,
    content: LiteWorkspaceSettingsContent = LiteWorkspaceSettingsContent(),
    onChangeLogo: @escaping () -> Void,
    onDelete: @escaping () -> Void
  ) {
    _workspace = workspace
    self.content = content
    self.onChangeLogo = onChangeLogo
    self.onDelete = onDelete
  }

  private var edited: Binding<LiteWorkspace> {
    Binding { draft ?? workspace } set: { draft = $0 }
  }

  private var canSave: Bool {
    guard let draft, draft != workspace else { return false }
    return !draft.name.allSatisfy(\.isWhitespace) && !draft.address.allSatisfy(\.isWhitespace)
  }

  public var body: some View {
    Form {
      LiteSection(footer: content.lead) {
        HStack(spacing: LiteTokens.Space.s4) {
          Text(workspace.name.prefix(1))
            .font(.title2.weight(.semibold))
            .foregroundStyle(LiteTokens.Color.bg)
            .frame(width: LiteTokens.Space.s16, height: LiteTokens.Space.s16)
            .background(
              LiteTokens.Color.inverse,
              in: RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
            )
            .accessibilityHidden(true)
          VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
            Button(content.logo, action: onChangeLogo).buttonStyle(.lite(.bordered))
            Text(content.logoHint).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
          }
        }
      }
      LiteSection(footer: content.addressHint) {
        LabeledContent(content.name) { field(content.name, edited.name) }
        LabeledContent(content.address) {
          HStack(spacing: 0) {
            Text(content.addressPrefix).foregroundStyle(LiteTokens.Color.fgMuted)
            field(content.address, edited.address).autocorrectionDisabled().fixedSize()
          }
        }
        Picker(content.language, selection: edited.language) {
          ForEach(content.languages, id: \.self) { Text($0).tag($0) }
        }
        .litePicker(.menu)
      }
      LiteSection {
        Button(content.save) {
          if let draft { workspace = draft }
          draft = nil
        }
        .buttonStyle(.lite(.filled, fullWidth: fillsWidth))
        .keyboardShortcut("s")
        .disabled(!canSave)
      }
      LiteSection(footer: content.deleteDetails) {
        Button(content.delete, role: .destructive) { isAsking = true }
          .buttonStyle(.lite(fillsWidth ? .plain : .bordered))
      }
    }
    .settingsForm(content.title)
    .liteAlert(
      content.question,
      isPresented: $isAsking,
      message: content.questionText,
      action: content.confirm,
      role: .destructive,
      cancel: content.cancel,
      perform: onDelete
    )
  }

  private func field(_ label: String, _ text: Binding<String>) -> some View {
    TextField(label, text: text, prompt: Text(verbatim: "")).labelsHidden().multilineTextAlignment(.trailing)
  }
}

extension View {
  /// Groups of settings on the Lite background, with the title of the screen or window.
  fileprivate func settingsForm(_ title: String) -> some View {
    #if os(iOS)
    formStyle(.grouped).scrollContentBackground(.hidden).background(LiteTokens.Color.surface)
      .liteNavigationBar(title, largeTitle: false)
    #else
    formStyle(.grouped).scrollContentBackground(.hidden).background(LiteTokens.Color.bg).navigationTitle(title)
    #endif
  }
}

/// Buttons fill the width of an iPhone screen, not of a window.
#if os(iOS)
private let fillsWidth = true
#else
private let fillsWidth = false
#endif
