import LiteDS
import SwiftUI

/// The system switch, blue when on: `.toggleStyle(.lite)`.
public struct LiteSwitchStyle: ToggleStyle {
  public init() {}

  public func makeBody(configuration: Configuration) -> some View {
    Toggle(configuration).toggleStyle(.switch).tint(LiteTokens.Color.primary)
  }
}

/// A toggle drawn as a button, such as Favorite or Bold: `.toggleStyle(.liteButton)`.
public struct LiteToggleButtonStyle: ToggleStyle {
  public init() {}

  public func makeBody(configuration: Configuration) -> some View {
    Toggle(configuration).toggleStyle(.button).liteControlShape().tint(LiteTokens.Color.link)
  }
}

extension ToggleStyle where Self == LiteSwitchStyle {
  /// The switch of a setting.
  public static var lite: LiteSwitchStyle { LiteSwitchStyle() }
}

extension ToggleStyle where Self == LiteToggleButtonStyle {
  /// A button that stays on.
  public static var liteButton: LiteToggleButtonStyle { LiteToggleButtonStyle() }
}

#if os(macOS)
/// The system checkbox: `.toggleStyle(.liteCheckbox)`. For the parent of a group use `Toggle(sources:isOn:)`, which shows
/// the mixed state by itself.
public struct LiteCheckboxStyle: ToggleStyle {
  public init() {}

  public func makeBody(configuration: Configuration) -> some View {
    Toggle(configuration).toggleStyle(.checkbox).tint(LiteTokens.Color.primary)
  }
}

extension ToggleStyle where Self == LiteCheckboxStyle {
  /// One option in a form.
  public static var liteCheckbox: LiteCheckboxStyle { LiteCheckboxStyle() }
}
#endif
