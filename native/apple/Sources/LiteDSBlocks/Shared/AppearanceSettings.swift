import LiteDS
import LiteDSComponents
import SwiftUI

/// The themes people can choose in ``LiteAppearanceSettingsBlock``.
public enum LiteThemeChoice: Sendable, CaseIterable {
  case system, light, dark

  /// For `.preferredColorScheme(_:)` on the first view of your app.
  public var colorScheme: ColorScheme? {
    switch self {
    case .system: nil
    case .light: .light
    case .dark: .dark
    }
  }
}

/// The words of ``LiteAppearanceSettingsBlock``. The defaults are an example: replace them with your own.
public struct LiteAppearanceSettingsContent {
  public var title = "Appearance"
  public var theme = "Theme"
  public var system = "System"
  public var light = "Light"
  public var dark = "Dark"
  public var compact = "Compact lists"
  public var compactDetails = "Fit more rows on the screen."
  public var preview = "Preview"
  public var rows = [("Website redesign", "Due 12 January"), ("Mobile app", "Due 3 February")]

  public init() {}
}

/// Theme and density, with a preview that follows each choice. The size of the text stays with the system: people set it once
/// for all their apps.
public struct LiteAppearanceSettingsBlock: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Binding var theme: LiteThemeChoice
  @Binding var isCompact: Bool
  let content: LiteAppearanceSettingsContent

  public init(
    theme: Binding<LiteThemeChoice>,
    isCompact: Binding<Bool>,
    content: LiteAppearanceSettingsContent = LiteAppearanceSettingsContent()
  ) {
    _theme = theme
    _isCompact = isCompact
    self.content = content
  }

  public var body: some View {
    Form {
      LiteSection(content.theme) {
        HStack(spacing: LiteTokens.Space.s3) {
          card(content.system, .system)
          card(content.light, .light)
          card(content.dark, .dark)
        }
        .padding(.vertical, LiteTokens.Space.s1)
      }
      LiteSection(footer: content.compactDetails) {
        Toggle(content.compact, isOn: $isCompact).toggleStyle(.lite)
      }
      LiteSection(content.preview) {
        VStack(spacing: isCompact ? LiteTokens.Space.s2 : LiteTokens.Space.s6) {
          ForEach(content.rows, id: \.0) { name, details in
            LabeledContent {
              Text(details).foregroundStyle(LiteTokens.Color.fgMuted)
            } label: {
              Text(name).foregroundStyle(LiteTokens.Color.fg)
            }
          }
        }
        .padding(.vertical, isCompact ? 0 : LiteTokens.Space.s2)
        .animation(reduceMotion ? nil : LiteTokens.Spring.snappy, value: isCompact)
      }
    }
    .settingsForm(content.title)
  }

  private func card(_ name: String, _ choice: LiteThemeChoice) -> some View {
    let isSelected = theme == choice
    let shape = RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
    return Button {
      theme = choice
    } label: {
      VStack(spacing: LiteTokens.Space.s2) {
        HStack(spacing: 0) {
          if choice != .dark { ThemePicture().environment(\.colorScheme, .light) }
          if choice != .light { ThemePicture().environment(\.colorScheme, .dark) }
        }
        .frame(height: 64)
        .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
        .overlay(
          RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous)
            .strokeBorder(LiteTokens.Color.line, lineWidth: LiteTokens.Border.default)
        )
        Text(name).font(.footnote.weight(.medium)).foregroundStyle(LiteTokens.Color.fg)
      }
      .padding(LiteTokens.Space.s2)
      .overlay(
        shape.strokeBorder(
          isSelected ? LiteTokens.Color.primary : LiteTokens.Color.line,
          lineWidth: isSelected ? LiteTokens.Border.strong : LiteTokens.Border.default
        )
      )
      .contentShape(shape)
    }
    .buttonStyle(.plain)
    .accessibilityAddTraits(isSelected ? .isSelected : [])
  }
}

/// A small screen in the colors of one theme.
private struct ThemePicture: View {
  var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
      Capsule().fill(LiteTokens.Color.fg).frame(width: 24, height: 6)
      Capsule().fill(LiteTokens.Color.lineStrong).frame(height: 6)
      Spacer(minLength: 0)
      RoundedRectangle(cornerRadius: LiteTokens.Radius.sm).fill(LiteTokens.Color.primary).frame(width: 20, height: 12)
    }
    .padding(LiteTokens.Space.s2)
    .frame(maxWidth: .infinity)
    .background(LiteTokens.Color.bg)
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
