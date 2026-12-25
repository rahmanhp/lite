import LiteDS
import SwiftUI

public enum LiteButtonVariant: Sendable, CaseIterable {
  /// The main action of a screen or dialog.
  case filled
  /// A secondary action next to a filled one, in light blue. On macOS it looks like `bordered`.
  case tinted
  /// Other actions, in gray. The usual button on macOS.
  case bordered
  /// Low-priority actions, and actions in lists and toolbars.
  case plain
}

/// The system button in Lite colors: `.buttonStyle(.lite)` or `.buttonStyle(.lite(.tinted))`. A button with
/// `role: .destructive` turns red.
public struct LiteButtonStyle: PrimitiveButtonStyle {
  let variant: LiteButtonVariant
  let fullWidth: Bool

  public init(_ variant: LiteButtonVariant = .filled, fullWidth: Bool = false) {
    self.variant = variant
    self.fullWidth = fullWidth
  }

  public func makeBody(configuration: Configuration) -> some View {
    SystemButton(configuration: configuration, variant: variant, fullWidth: fullWidth)
  }
}

extension PrimitiveButtonStyle where Self == LiteButtonStyle {
  /// The main action of a screen or dialog.
  public static var lite: LiteButtonStyle { LiteButtonStyle() }

  /// - Parameter fullWidth: fills the width, for the main action of an iPhone screen.
  public static func lite(_ variant: LiteButtonVariant, fullWidth: Bool = false) -> LiteButtonStyle {
    LiteButtonStyle(variant, fullWidth: fullWidth)
  }
}

private struct SystemButton: View {
  @Environment(\.controlSize) private var controlSize
  @Environment(\.isEnabled) private var isEnabled
  let configuration: PrimitiveButtonStyleConfiguration
  let variant: LiteButtonVariant
  let fullWidth: Bool

  private var destructive: Bool { configuration.role == .destructive }

  private var labelColor: Color {
    guard isEnabled else { return LiteTokens.Color.fgSubtle }
    switch variant {
    case .filled: return LiteTokens.Color.primaryFg
    case .tinted, .plain: return destructive ? LiteTokens.Color.danger : LiteTokens.Color.link
    case .bordered: return destructive ? LiteTokens.Color.danger : LiteTokens.Color.fg
    }
  }

  private var button: some View {
    Button(role: configuration.role) {
      configuration.trigger()
    } label: {
      configuration.label
        .frame(maxWidth: fullWidth ? .infinity : nil)
        #if os(iOS)
        // On iOS a `foregroundStyle` on a parent also colors the labels of the buttons in it, so each label sets its own.
        .foregroundStyle(labelColor)
        #endif
    }
    .liteControlShape()
    #if os(iOS)
    // The regular size of iOS is lower than the 44pt people can tap comfortably.
    .controlSize(controlSize == .regular ? .large : controlSize)
    #endif
  }

  var body: some View {
    switch variant {
    case .filled:
      button.buttonStyle(.borderedProminent).tint(destructive ? LiteTokens.Color.dangerSolid : LiteTokens.Color.primary)
    case .tinted:
      button.buttonStyle(.bordered).tint(destructive ? LiteTokens.Color.danger : LiteTokens.Color.link)
    case .bordered:
      button.buttonStyle(.bordered).tint(destructive ? LiteTokens.Color.danger : LiteTokens.Color.fg)
    case .plain:
      button.buttonStyle(.borderless).tint(destructive ? LiteTokens.Color.danger : LiteTokens.Color.link)
    }
  }
}

/// The system button for an icon alone: `.buttonStyle(.liteIcon)`. Build the button from a `Label` with a title: VoiceOver
/// reads it, and on macOS add the same words with `.help(_:)`.
public struct LiteIconButtonStyle: PrimitiveButtonStyle {
  let variant: LiteButtonVariant

  public init(_ variant: LiteButtonVariant = .plain) {
    self.variant = variant
  }

  public func makeBody(configuration: Configuration) -> some View {
    let destructive = configuration.role == .destructive
    let label = configuration.label
      .labelStyle(.iconOnly)
      .font(.system(size: LiteTokens.Platform.iconControl))
    if variant == .plain {
      Button(role: configuration.role) {
        configuration.trigger()
      } label: {
        label
          .frame(minWidth: LiteTokens.Platform.sizeTarget, minHeight: LiteTokens.Platform.sizeTarget)
          .contentShape(Rectangle())
      }
      .buttonStyle(.borderless)
      .tint(destructive ? LiteTokens.Color.danger : iconColor)
    } else {
      Button(role: configuration.role) {
        configuration.trigger()
      } label: {
        label
      }
      .buttonStyle(LiteButtonStyle(variant))
    }
  }

  private var iconColor: Color {
    #if os(macOS)
    LiteTokens.Color.fg
    #else
    LiteTokens.Color.link
    #endif
  }
}

extension PrimitiveButtonStyle where Self == LiteIconButtonStyle {
  /// An icon in a navigation bar, toolbar or list.
  public static var liteIcon: LiteIconButtonStyle { LiteIconButtonStyle() }

  /// An icon that stands on its own, such as Record.
  public static func liteIcon(_ variant: LiteButtonVariant) -> LiteIconButtonStyle { LiteIconButtonStyle(variant) }
}

/// The pull-down button in Lite colors: `.menuStyle(.lite)` on a `Menu`. With `Menu(primaryAction:)` it is a split button.
public struct LiteMenuStyle: MenuStyle {
  public init() {}

  public func makeBody(configuration: Configuration) -> some View {
    Menu(configuration)
      .menuStyle(.button)
      .buttonStyle(.bordered)
      .liteControlShape()
      .tint(LiteTokens.Color.fg)
  }
}

extension MenuStyle where Self == LiteMenuStyle {
  /// A bordered button that opens a menu.
  public static var lite: LiteMenuStyle { LiteMenuStyle() }
}

extension View {
  /// The Lite corner on a bordered system button. Before macOS 14 the system draws its own corner.
  @ViewBuilder
  func liteControlShape() -> some View {
    if #available(iOS 16, macOS 14, *) {
      buttonBorderShape(.roundedRectangle(radius: LiteTokens.Platform.radiusControl))
    } else {
      self
    }
  }
}
