import LiteDS
import SwiftUI

extension View {
  /// A text field on its own, on a `TextField` or `SecureField`. Inside a `Form` or `List` the plain system field fits better.
  ///
  /// - Parameter isInvalid: a red border; say what is wrong in text below the field.
  public func liteTextField(isInvalid: Bool = false) -> some View {
    modifier(LiteFieldModifier(isInvalid: isInvalid))
  }

  /// Search for the whole screen or window. The system puts the field in the navigation bar or toolbar.
  public func liteSearchable(
    text: Binding<String>,
    placement: SearchFieldPlacement = .automatic,
    prompt: String
  ) -> some View {
    searchable(text: text, placement: placement, prompt: Text(prompt))
  }
}

private struct LiteFieldModifier: ViewModifier {
  @Environment(\.isEnabled) private var isEnabled
  @FocusState private var isFocused: Bool
  let isInvalid: Bool

  func body(content: Content) -> some View {
    content
      .textFieldStyle(.plain)
      .focused($isFocused)
      .foregroundStyle(isEnabled ? LiteTokens.Color.fg : LiteTokens.Color.fgSubtle)
      .padding(.horizontal, LiteTokens.Space.s2)
      .frame(minHeight: LiteTokens.Platform.sizeTarget)
      .fieldBox(isFocused: isFocused, isInvalid: isInvalid)
  }
}

extension View {
  /// The box of a field: gray on iOS, with a border on macOS, and a ring while people type in it.
  func fieldBox(isFocused: Bool, isInvalid: Bool = false) -> some View {
    modifier(FieldBox(isFocused: isFocused, isInvalid: isInvalid))
  }
}

private struct FieldBox: ViewModifier {
  let isFocused: Bool
  let isInvalid: Bool

  private var shape: RoundedRectangle {
    RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusControl, style: .continuous)
  }

  private var border: Color {
    if isInvalid { return LiteTokens.Color.danger }
    if isFocused { return LiteTokens.Color.ring }
    #if os(macOS)
    return LiteTokens.Color.lineStrong
    #else
    return .clear
    #endif
  }

  private var background: Color {
    #if os(macOS)
    LiteTokens.Color.bg
    #else
    LiteTokens.Color.muted
    #endif
  }

  func body(content: Content) -> some View {
    content
      .background(background, in: shape)
      .overlay {
        shape
          .strokeBorder(border, lineWidth: isFocused || isInvalid ? LiteTokens.Border.strong : LiteTokens.Border.default)
          .allowsHitTesting(false)
      }
  }
}

/// A search field inside a panel or sidebar. For the whole screen use `liteSearchable(text:prompt:)`.
public struct LiteSearchField: View {
  @Binding var text: String
  let prompt: String
  let clearLabel: String

  /// - Parameter clearLabel: what VoiceOver reads for the button that empties the field.
  public init(text: Binding<String>, prompt: String, clearLabel: String = "Clear search") {
    _text = text
    self.prompt = prompt
    self.clearLabel = clearLabel
  }

  public var body: some View {
    HStack(spacing: LiteTokens.Space.s1) {
      Image(systemName: "magnifyingglass").accessibilityHidden(true)
      TextField(prompt, text: $text, prompt: Text(prompt).foregroundColor(LiteTokens.Color.fgSubtle))
        .textFieldStyle(.plain)
        .foregroundStyle(LiteTokens.Color.fg)
        .accessibilityAddTraits(.isSearchField)
      if !text.isEmpty {
        Button {
          text = ""
        } label: {
          Image(systemName: "xmark.circle.fill").contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(clearLabel)
      }
    }
    .foregroundStyle(LiteTokens.Color.fgMuted)
    .padding(.horizontal, LiteTokens.Space.s2)
    .frame(minHeight: LiteTokens.Platform.sizeTarget)
    .background(
      LiteTokens.Color.muted,
      in: RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusControl, style: .continuous)
    )
  }
}
