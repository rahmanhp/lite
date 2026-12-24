import LiteDS
import SwiftUI

public enum LiteListVariant: Sendable {
  #if os(iOS)
  /// Settings and forms: groups on cards.
  case insetGrouped
  #endif
  /// One long list.
  case plain
  /// The places of an app, in the first column of a `NavigationSplitView`.
  case sidebar
}

extension View {
  /// The system list on the Lite background, on a `List`. Put rows in a `LiteSection` to give them the Lite row color.
  @ViewBuilder
  public func liteList(_ variant: LiteListVariant) -> some View {
    switch variant {
    #if os(iOS)
    case .insetGrouped:
      listStyle(.insetGrouped).scrollContentBackground(.hidden).background(LiteTokens.Color.surface)
    #endif
    case .plain:
      listStyle(.plain).scrollContentBackground(.hidden).background(LiteTokens.Color.bg)
    case .sidebar:
      listStyle(.sidebar).tint(LiteTokens.Color.link)
    }
  }

  #if os(macOS)
  /// The system table, on a `Table`.
  ///
  /// - Parameter alternatingRows: a light background on every other row, for wide tables.
  public func liteTable(alternatingRows: Bool = false) -> some View {
    tableStyle(.inset(alternatesRowBackgrounds: alternatingRows)).tint(LiteTokens.Color.primary)
  }
  #endif
}

/// A group of rows with a title above and help below.
public struct LiteSection<Content: View>: View {
  let title: String?
  let footer: String?
  let content: Content

  public init(_ title: String? = nil, footer: String? = nil, @ViewBuilder content: () -> Content) {
    self.title = title
    self.footer = footer
    self.content = content()
  }

  public var body: some View {
    Section {
      content
        .listRowBackground(LiteTokens.Color.bg)
        .listRowSeparatorTint(LiteTokens.Color.line)
    } header: {
      if let title { Text(title).foregroundStyle(LiteTokens.Color.fgMuted) }
    } footer: {
      if let footer { Text(footer).foregroundStyle(LiteTokens.Color.fgMuted) }
    }
  }
}

/// The content of a row: a title, with an icon before it and a value after it. Use it in a list, as the label of a
/// `NavigationLink`, or as the label of a `Toggle`.
public struct LiteListRow: View {
  let title: String
  let value: String?
  let systemImage: String?

  /// - Parameter systemImage: an SF Symbol on a blue tile; give one to every row of the list or to none.
  public init(_ title: String, value: String? = nil, systemImage: String? = nil) {
    self.title = title
    self.value = value
    self.systemImage = systemImage
  }

  public var body: some View {
    HStack(spacing: LiteTokens.Space.s3) {
      if let systemImage {
        Image(systemName: systemImage)
          .font(.system(size: LiteTokens.Platform.typeBodySm))
          .foregroundStyle(LiteTokens.Color.primaryFg)
          .frame(width: LiteTokens.Platform.sizeTarget * 2 / 3, height: LiteTokens.Platform.sizeTarget * 2 / 3)
          .background(LiteTokens.Color.primary, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
          .accessibilityHidden(true)
      }
      Text(title).foregroundStyle(LiteTokens.Color.fg)
      if let value {
        Spacer(minLength: LiteTokens.Space.s2)
        Text(value).foregroundStyle(LiteTokens.Color.fgMuted)
      }
    }
    .accessibilityElement(children: .combine)
  }
}

/// Content that opens under its label: `.disclosureGroupStyle(.lite)` on a `DisclosureGroup`.
public struct LiteDisclosureGroupStyle: DisclosureGroupStyle {
  public init() {}

  public func makeBody(configuration: Configuration) -> some View {
    DisclosureBody(configuration: configuration)
  }
}

extension DisclosureGroupStyle where Self == LiteDisclosureGroupStyle {
  /// A gray chevron, with the content indented under the label.
  public static var lite: LiteDisclosureGroupStyle { LiteDisclosureGroupStyle() }
}

private struct DisclosureBody: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  let configuration: DisclosureGroupStyleConfiguration

  var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
      Button {
        withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) { configuration.isExpanded.toggle() }
      } label: {
        HStack(spacing: LiteTokens.Space.s1) {
          Image(systemName: "chevron.right")
            .font(.system(size: LiteTokens.Platform.typeCaption, weight: .semibold))
            .foregroundStyle(LiteTokens.Color.fgMuted)
            .rotationEffect(.degrees(configuration.isExpanded ? 90 : 0))
            .frame(width: LiteTokens.Space.s4)
            .accessibilityHidden(true)
          configuration.label.foregroundStyle(LiteTokens.Color.fg)
          Spacer(minLength: 0)
        }
        .frame(minHeight: LiteTokens.Platform.sizeTarget)
        .contentShape(Rectangle())
      }
      .buttonStyle(.plain)
      .accessibilityValue(configuration.isExpanded ? Text("Expanded") : Text("Collapsed"))
      if configuration.isExpanded {
        configuration.content.padding(.leading, LiteTokens.Space.s4 + LiteTokens.Space.s1)
      }
    }
  }
}
