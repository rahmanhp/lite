import LiteDS
import LiteDSComponents
import SwiftUI

/// What other people see of someone, in ``LiteProfileSettingsBlock``.
public struct LiteProfile: Equatable {
  public var name: String
  public var role: String
  public var about: String
  public var timeZone: String

  public init(name: String, role: String, about: String = "", timeZone: String) {
    self.name = name
    self.role = role
    self.about = about
    self.timeZone = timeZone
  }
}

/// The words of ``LiteProfileSettingsBlock``. The defaults are an example: replace them with your own.
public struct LiteProfileSettingsContent {
  public var title = "Profile"
  public var lead = "This is what other people in your workspace see."
  public var changePhoto = "Change photo"
  public var photoHint = "JPG or PNG, at least 200 by 200 pixels."
  public var name = "Name"
  public var role = "Role"
  public var about = "About"
  public var aboutLength = 160
  public var aboutLeft: (_ characters: Int) -> String = { "\($0) characters left" }
  public var timeZone = "Time zone"
  public var timeZones = ["Jakarta (GMT+7)", "Singapore (GMT+8)", "London (GMT+0)"]
  public var unsaved = "You have unsaved changes."
  public var discard = "Discard"
  public var save = "Save"

  public init() {
    #if os(macOS)
    changePhoto = "Change Photo…"
    #endif
  }
}

/// Photo, name, role and time zone, with a save bar that appears only when something changed.
public struct LiteProfileSettingsBlock: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  /// What people typed, until it is saved.
  @State private var draft: LiteProfile?
  @Binding var profile: LiteProfile
  let content: LiteProfileSettingsContent
  let onChangePhoto: () -> Void

  /// - Parameter profile: what is saved. The block writes to it when people choose Save.
  public init(
    profile: Binding<LiteProfile>,
    content: LiteProfileSettingsContent = LiteProfileSettingsContent(),
    onChangePhoto: @escaping () -> Void
  ) {
    _profile = profile
    self.content = content
    self.onChangePhoto = onChangePhoto
  }

  private var edited: Binding<LiteProfile> {
    Binding { draft ?? profile } set: { draft = $0 }
  }

  private var isChanged: Bool { draft != nil && draft != profile }

  public var body: some View {
    Form {
      LiteSection(footer: content.lead) {
        HStack(spacing: LiteTokens.Space.s4) {
          Initial(name: profile.name, size: LiteTokens.Space.s16)
          VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
            Button(content.changePhoto, action: onChangePhoto).buttonStyle(.lite(.bordered))
            Text(content.photoHint).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
          }
        }
      }
      LiteSection {
        field(content.name, edited.name)
        field(content.role, edited.role)
        Picker(content.timeZone, selection: edited.timeZone) {
          ForEach(content.timeZones, id: \.self) { Text($0).tag($0) }
        }
        .litePicker(.menu)
      }
      LiteSection(content.about, footer: content.aboutLeft(content.aboutLength - edited.wrappedValue.about.count)) {
        TextField(content.about, text: about, prompt: Text(verbatim: ""), axis: .vertical)
          .labelsHidden()
          .lineLimit(3...6)
      }
    }
    .settingsForm(content.title)
    .safeAreaInset(edge: .bottom) {
      if isChanged { saveBar.transition(.move(edge: .bottom).combined(with: .opacity)) }
    }
    .animation(reduceMotion ? nil : LiteTokens.Spring.snappy, value: isChanged)
  }

  private var about: Binding<String> {
    Binding {
      edited.wrappedValue.about
    } set: {
      edited.wrappedValue.about = String($0.prefix(content.aboutLength))
    }
  }

  /// The label stays in view while people type.
  private func field(_ label: String, _ text: Binding<String>) -> some View {
    LabeledContent(label) {
      TextField(label, text: text, prompt: Text(verbatim: "")).labelsHidden().multilineTextAlignment(.trailing)
    }
  }

  private var saveBar: some View {
    HStack {
      Text(content.unsaved).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
      Spacer()
      Button(content.discard) { draft = nil }.buttonStyle(.lite(.plain))
      Button(content.save) {
        if let draft { profile = draft }
        draft = nil
      }
      .buttonStyle(.lite)
      .keyboardShortcut("s")
      .disabled(edited.wrappedValue.name.allSatisfy(\.isWhitespace))
    }
    .padding(.horizontal, LiteTokens.Space.s4)
    .padding(.vertical, LiteTokens.Space.s2)
    .background(LiteTokens.Color.bg)
    .overlay(alignment: .top) { Divider().overlay(LiteTokens.Color.line) }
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

/// The first letter of a name in a circle.
private struct Initial: View {
  let name: String
  var size = LiteTokens.Space.s8

  var body: some View {
    Text(name.prefix(1))
      .font(size > LiteTokens.Space.s10 ? .title2.weight(.medium) : .body.weight(.medium))
      .foregroundStyle(LiteTokens.Color.link)
      .frame(width: size, height: size)
      .background(LiteTokens.Color.primarySubtle, in: Circle())
      .accessibilityHidden(true)
  }
}
