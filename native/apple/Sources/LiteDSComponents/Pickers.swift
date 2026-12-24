import LiteDS
import SwiftUI

public enum LitePickerVariant: Sendable {
  /// Two to five short options side by side.
  case segmented
  /// Most choices in forms: the pop-up button on macOS.
  case menu
  #if os(iOS)
  /// Values in a sequence, such as minutes.
  case wheel
  /// A long list that opens on its own screen; use it inside a `NavigationStack`.
  case navigationLink
  #endif
  #if os(macOS)
  /// All options in view, one below the other.
  case radioGroup
  /// Two or three short options in a row.
  case horizontalRadioGroup
  #endif
}

extension View {
  /// The system picker in Lite colors, on a `Picker`.
  @ViewBuilder
  public func litePicker(_ variant: LitePickerVariant = .menu) -> some View {
    switch variant {
    case .segmented:
      #if os(macOS)
      // White text sits on the tint of the selected option.
      pickerStyle(.segmented).tint(LiteTokens.Color.primary)
      #else
      pickerStyle(.segmented)
      #endif
    case .menu:
      #if os(iOS)
      pickerStyle(.menu).tint(LiteTokens.Color.fgMuted)
      #else
      pickerStyle(.menu).tint(LiteTokens.Color.primary)
      #endif
    #if os(iOS)
    case .wheel:
      pickerStyle(.wheel)
    case .navigationLink:
      pickerStyle(.navigationLink)
    #endif
    #if os(macOS)
    case .radioGroup:
      pickerStyle(.radioGroup).tint(LiteTokens.Color.primary)
    case .horizontalRadioGroup:
      pickerStyle(.radioGroup).horizontalRadioGroupLayout().tint(LiteTokens.Color.primary)
    #endif
    }
  }
}

public enum LiteDatePickerVariant: Sendable {
  /// A date or time in a form: it opens a calendar on iOS, and is a field with a stepper on macOS.
  case compact
  /// A whole calendar, for planning.
  case graphical
  #if os(iOS)
  /// Times and durations.
  case wheel
  #endif
}

extension View {
  /// The system date picker in Lite colors, on a `DatePicker`.
  @ViewBuilder
  public func liteDatePicker(_ variant: LiteDatePickerVariant = .compact) -> some View {
    switch variant {
    case .compact:
      #if os(macOS)
      datePickerStyle(.stepperField).tint(LiteTokens.Color.primary)
      #else
      datePickerStyle(.compact).tint(LiteTokens.Color.primary)
      #endif
    case .graphical:
      // The tint also colors the selected day and the arrows, so it takes the color for text.
      datePickerStyle(.graphical).tint(LiteTokens.Color.link)
    #if os(iOS)
    case .wheel:
      datePickerStyle(.wheel)
    #endif
    }
  }

  /// The system slider with a blue track, on a `Slider`. Symbols at its ends are gray.
  public func liteSlider() -> some View {
    tint(LiteTokens.Color.primary).foregroundStyle(LiteTokens.Color.fgMuted)
  }

  /// The system stepper in Lite colors, on a `Stepper`.
  public func liteStepper() -> some View {
    tint(LiteTokens.Color.fg)
  }
}

/// A number people can type or step, for forms.
public struct LiteStepperField: View {
  let title: String
  @Binding var value: Int
  let range: ClosedRange<Int>
  let step: Int

  public init(_ title: String, value: Binding<Int>, in range: ClosedRange<Int>, step: Int = 1) {
    self.title = title
    _value = value
    self.range = range
    self.step = step
  }

  public var body: some View {
    LabeledContent(title) {
      HStack(spacing: LiteTokens.Space.s1) {
        TextField(title, value: typed, format: .number)
          .labelsHidden()
          .multilineTextAlignment(.trailing)
          .monospacedDigit()
          #if os(iOS)
          .keyboardType(.numberPad)
          #endif
          .liteTextField()
          .frame(width: LiteTokens.Space.s16)
        Stepper(title, value: $value, in: range, step: step).labelsHidden()
      }
    }
  }

  /// Keeps a typed number inside the range.
  private var typed: Binding<Int> {
    Binding(get: { value }, set: { value = Self.clamp($0, to: range) })
  }

  static func clamp(_ value: Int, to range: ClosedRange<Int>) -> Int {
    min(max(value, range.lowerBound), range.upperBound)
  }
}
