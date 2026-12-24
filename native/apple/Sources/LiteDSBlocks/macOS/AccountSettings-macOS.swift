#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteAccountSettingsBlock``. The defaults are an example: replace them with your own.
public struct LiteAccountSettingsContent {
  public var general = "General"
  public var accounts = "Accounts"
  public var appearance = "Appearance"
  public var appearances = ["Automatic", "Light", "Dark"]
  public var font = "Default font"
  public var fonts = ["Lite Sans", "Lite Serif", "Lite Mono"]
  public var editor = "Editor"
  public var wordCount = "Show word count"
  public var spelling = "Check spelling while typing"
  public var sync = "Sync"
  public var syncDetails = "Keep notes in sync on all devices"
  public var email = "Email"
  public var emailValue = "ana@example.com"
  public var password = "Password"
  public var changePassword = "Change Password…"
  public var signOut = "Sign Out"

  public init() {}
}

/// The settings people can change in ``LiteAccountSettingsBlock``.
public struct LiteSettings: Equatable {
  public var appearance = "Automatic"
  public var font = "Lite Sans"
  public var showsWordCount = true
  public var checksSpelling = false
  public var isSynced = true

  public init() {}
}

/// Settings in tabs, for the `Settings` scene of your app. A change works at once: there is no Save in a settings window.
public struct LiteAccountSettingsBlock: View {
  @Binding var settings: LiteSettings
  let content: LiteAccountSettingsContent
  let onChangePassword: () -> Void
  let onSignOut: () -> Void

  public init(
    settings: Binding<LiteSettings>,
    content: LiteAccountSettingsContent = LiteAccountSettingsContent(),
    onChangePassword: @escaping () -> Void,
    onSignOut: @escaping () -> Void
  ) {
    _settings = settings
    self.content = content
    self.onChangePassword = onChangePassword
    self.onSignOut = onSignOut
  }

  public var body: some View {
    TabView {
      general.tabItem { Label(content.general, systemImage: "gearshape") }
      accounts.tabItem { Label(content.accounts, systemImage: "person.crop.circle") }
    }
    .liteTabView()
    .frame(minWidth: 420)
  }

  private var general: some View {
    form {
      GridRow {
        label(content.appearance)
        picker(content.appearance, $settings.appearance, content.appearances)
      }
      GridRow {
        label(content.font)
        picker(content.font, $settings.font, content.fonts)
      }
      GridRow {
        label(content.editor)
        VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
          Toggle(content.wordCount, isOn: $settings.showsWordCount)
          Toggle(content.spelling, isOn: $settings.checksSpelling)
        }
        .toggleStyle(.liteCheckbox)
      }
      GridRow {
        label(content.sync)
        HStack {
          Toggle(content.syncDetails, isOn: $settings.isSynced).labelsHidden().toggleStyle(.lite).controlSize(.small)
          Text(content.syncDetails).foregroundStyle(LiteTokens.Color.fg).accessibilityHidden(true)
        }
      }
    }
  }

  private var accounts: some View {
    form {
      GridRow {
        label(content.email)
        Text(content.emailValue).foregroundStyle(LiteTokens.Color.fg)
      }
      GridRow {
        label(content.password)
        Button(content.changePassword, action: onChangePassword).buttonStyle(.lite(.bordered))
      }
      GridRow {
        Color.clear.gridCellUnsizedAxes([.horizontal, .vertical])
        Button(content.signOut, action: onSignOut).buttonStyle(.lite(.bordered))
      }
    }
  }

  private func form<Rows: View>(@ViewBuilder rows: () -> Rows) -> some View {
    Grid(
      alignment: .leadingFirstTextBaseline,
      horizontalSpacing: LiteTokens.Space.s2,
      verticalSpacing: LiteTokens.Space.s4,
      content: rows
    )
    .padding(LiteTokens.Space.s6)
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
  }

  private func label(_ text: String) -> some View {
    Text("\(text):").foregroundStyle(LiteTokens.Color.fg).gridColumnAlignment(.trailing)
  }

  private func picker(_ title: String, _ selection: Binding<String>, _ options: [String]) -> some View {
    Picker(title, selection: selection) {
      ForEach(options, id: \.self) { Text($0).tag($0) }
    }
    .labelsHidden()
    .litePicker(.menu)
    .frame(width: 160)
  }
}
#endif
