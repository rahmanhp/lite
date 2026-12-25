import LiteDS
import LiteDSComponents
import SwiftUI

/// A saved way to pay, in ``LitePaymentMethodsBlock``.
public struct LitePaymentMethod: Identifiable {
  public var id: String
  public var name: String
  public var details: String
  public var systemImage: String
  public var isExpiring: Bool

  public init(id: String, name: String, details: String, systemImage: String = "creditcard", isExpiring: Bool = false) {
    self.id = id
    self.name = name
    self.details = details
    self.systemImage = systemImage
    self.isExpiring = isExpiring
  }

  /// Methods to look at. They are an example: replace them with your own.
  public static let examples = [
    LitePaymentMethod(id: "card-1", name: "Card ending in 4242", details: "Expires 08/2028"),
    LitePaymentMethod(id: "card-2", name: "Card ending in 1881", details: "Expires 01/2027", isExpiring: true),
    LitePaymentMethod(
      id: "bank",
      name: "Bank account ending in 6789",
      details: "Takes 2 to 3 days to arrive",
      systemImage: "building.columns"
    ),
  ]
}

/// The words of ``LitePaymentMethodsBlock``. The defaults are an example: replace them with your own.
public struct LitePaymentMethodsContent {
  public var title = "Payment methods"
  public var lead = "We charge the default one on the first of each month."
  public var main = "Default"
  public var expiring = "Expires soon"
  public var more: (_ name: String) -> String = { "Actions for \($0)" }
  public var makeDefault = "Make default"
  public var update = "Update"
  public var remove = "Remove"
  public var add = "Add method"

  public init() {
    #if os(macOS)
    title = "Payment Methods"
    makeDefault = "Make Default"
    update = "Update…"
    add = "Add Method…"
    #endif
  }
}

/// Saved ways to pay: which one is charged, which one needs an update, and a menu for the rest. The default one can't be removed.
public struct LitePaymentMethodsBlock: View {
  @Binding var defaultID: String
  let methods: [LitePaymentMethod]
  let content: LitePaymentMethodsContent
  let onUpdate: (_ methodID: String) -> Void
  let onRemove: (_ methodID: String) -> Void
  let onAdd: () -> Void

  /// - Parameters:
  ///   - methods: what is saved now; start with ``LitePaymentMethod/examples``.
  ///   - defaultID: the one that is charged.
  public init(
    methods: [LitePaymentMethod],
    defaultID: Binding<String>,
    content: LitePaymentMethodsContent = LitePaymentMethodsContent(),
    onUpdate: @escaping (_ methodID: String) -> Void,
    onRemove: @escaping (_ methodID: String) -> Void,
    onAdd: @escaping () -> Void
  ) {
    self.methods = methods
    _defaultID = defaultID
    self.content = content
    self.onUpdate = onUpdate
    self.onRemove = onRemove
    self.onAdd = onAdd
  }

  public var body: some View {
    Form {
      LiteSection(footer: content.lead) {
        ForEach(methods, content: row)
        Button(action: onAdd) { Label(content.add, systemImage: "plus") }
          .buttonStyle(.lite(fillsWidth ? .plain : .bordered))
      }
    }
    .settingsForm(content.title)
  }

  private func row(_ method: LitePaymentMethod) -> some View {
    HStack(spacing: LiteTokens.Space.s3) {
      RowIcon(systemImage: method.systemImage)
      VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
        RowText(title: method.name, details: method.details)
        if method.id == defaultID || method.isExpiring {
          HStack(spacing: LiteTokens.Space.s1) {
            if method.id == defaultID {
              StatusPill(text: content.main, color: LiteTokens.Color.fg, background: LiteTokens.Color.muted)
            }
            if method.isExpiring {
              StatusPill(text: content.expiring, color: LiteTokens.Color.warning, background: LiteTokens.Color.warningSubtle)
            }
          }
        }
      }
      menu(method)
    }
  }

  private func menu(_ method: LitePaymentMethod) -> some View {
    Menu {
      Button(content.update) { onUpdate(method.id) }
      if method.id != defaultID {
        Button(content.makeDefault) { defaultID = method.id }
        Divider()
        Button(content.remove, role: .destructive) { onRemove(method.id) }
      }
    } label: {
      Image(systemName: "ellipsis").frame(minWidth: LiteTokens.Space.s6, minHeight: LiteTokens.Space.s6).contentShape(Rectangle())
    }
    .menuStyle(.borderlessButton)
    .menuIndicator(.hidden)
    .fixedSize()
    .accessibilityLabel(content.more(method.name))
    .help(content.more(method.name))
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

private struct RowText: View {
  let title: String
  let details: String

  var body: some View {
    VStack(alignment: .leading, spacing: 2) {
      Text(title).foregroundStyle(LiteTokens.Color.fg)
      Text(details).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .accessibilityElement(children: .combine)
  }
}

private struct RowIcon: View {
  let systemImage: String

  var body: some View {
    Image(systemName: systemImage)
      .foregroundStyle(LiteTokens.Color.fgMuted)
      .frame(width: LiteTokens.Space.s8, height: LiteTokens.Space.s8)
      .background(LiteTokens.Color.muted, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
      .accessibilityHidden(true)
  }
}

private struct StatusPill: View {
  let text: String
  let color: Color
  let background: Color

  var body: some View {
    Text(text)
      .font(.caption.weight(.medium))
      .foregroundStyle(color)
      .padding(.horizontal, LiteTokens.Space.s2)
      .padding(.vertical, 2)
      .background(background, in: Capsule())
  }
}
