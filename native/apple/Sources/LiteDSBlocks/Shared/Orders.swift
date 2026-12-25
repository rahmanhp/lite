import LiteDS
import LiteDSComponents
import SwiftUI

/// Where an order is.
public enum LitePurchaseState: Sendable { case onTheWay, delivered, sentBack }

/// What people can do with an order.
public enum LitePurchaseAction: Sendable { case track, buyAgain, sendBack, invoice }

/// One order in ``LiteOrdersBlock``.
public struct LitePurchase: Identifiable, Sendable {
  public var number: String
  public var state: LitePurchaseState
  public var headline: String
  public var placed: String
  public var total: String
  public var paid: String
  public var address: String
  /// the products with what they cost.
  public var items: [LiteKeyValue]

  public init(
    number: String,
    state: LitePurchaseState,
    headline: String,
    placed: String,
    total: String,
    paid: String,
    address: String,
    items: [LiteKeyValue]
  ) {
    self.number = number
    self.state = state
    self.headline = headline
    self.placed = placed
    self.total = total
    self.paid = paid
    self.address = address
    self.items = items
  }

  public var id: String { number }
  
  /// The example orders.
  public static var examples: [LitePurchase] {
    [
      LitePurchase(
        number: "10482",
        state: .onTheWay,
        headline: "Arrives Tuesday",
        placed: "24 December 2026",
        total: "$148.00",
        paid: "Visa ending in 4242",
        address: "Jl. Melati 12, Bandung",
        items: [.init("Desk lamp", value: "2 × $39.00"), .init("Wool rug, small", value: "$70.00")]
      ),
      LitePurchase(
        number: "10391",
        state: .delivered,
        headline: "Delivered on 11 December",
        placed: "8 December 2026",
        total: "$120.00",
        paid: "Bank transfer",
        address: "Jl. Melati 12, Bandung",
        items: [.init("Oak shelf", value: "$120.00")]
      ),
      LitePurchase(
        number: "10117",
        state: .sentBack,
        headline: "Money sent on 25 November",
        placed: "14 November 2026",
        total: "$89.00",
        paid: "Visa ending in 4242",
        address: "Pick-up point, Dago",
        items: [.init("Floor lamp", value: "$89.00")]
      ),
    ]
  }
}

/// The words of ``LiteOrdersBlock``. The defaults are an example: replace them with your own.
public struct LiteOrdersContent {
  public var title = "Your orders"
  public var show = "Show orders"
  public var all = "All"
  public var onTheWay = "On the way"
  public var delivered = "Delivered"
  public var sentBack = "Sent back"
  public var number: (_ number: String) -> String = { "Order \($0)" }
  public var orderNumber = "Order number"
  public var placed = "Placed"
  public var paid = "Paid with"
  public var to = "Sent to"
  public var track = "Track"
  public var again = "Buy again"
  public var sendBack = "Send back"
  public var invoice = "Invoice"
  public var nothing = "No orders here."

  public init() {
    #if os(macOS)
    title = "Your Orders"
    again = "Buy Again"
    sendBack = "Send Back"
    #endif
  }
}

/// Everything someone bought. Each order says where it is, and opens to its products and the next step.
public struct LiteOrdersBlock: View {
  /// Only orders in this state are in view, or all when it is nil.
  @State private var filter: LitePurchaseState?
  @State private var open: String?
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  let orders: [LitePurchase]
  let content: LiteOrdersContent
  let onAction: (_ orderNumber: String, _ action: LitePurchaseAction) -> Void

  /// - Parameter orders: the newest first. The first one is open. Start with ``LitePurchase/examples``.
  public init(
    orders: [LitePurchase],
    content: LiteOrdersContent = LiteOrdersContent(),
    onAction: @escaping (_ orderNumber: String, _ action: LitePurchaseAction) -> Void
  ) {
    self.orders = orders
    self.content = content
    self.onAction = onAction
    _open = State(initialValue: orders.first?.number)
  }

  public var body: some View {
    let shown = orders.filter { filter == nil || $0.state == filter }
    ScrollView {
      VStack(spacing: LiteTokens.Space.s3) {
        Picker(content.show, selection: $filter) {
          Text(content.all).tag(LitePurchaseState?.none)
          Text(content.onTheWay).tag(LitePurchaseState?.some(.onTheWay))
          Text(content.delivered).tag(LitePurchaseState?.some(.delivered))
        }
        .labelsHidden()
        .litePicker(.segmented)
        if shown.isEmpty {
          Text(content.nothing).foregroundStyle(LiteTokens.Color.fgMuted).padding(.vertical, LiteTokens.Space.s10)
        }
        ForEach(shown, content: card)
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: 640)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  private func card(_ order: LitePurchase) -> some View {
    let isOpen = open == order.number
    return VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      Button {
        withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) { open = isOpen ? nil : order.number }
      } label: {
        HStack(spacing: LiteTokens.Space.s3) {
          VStack(alignment: .leading, spacing: 2) {
            Text(order.headline).font(.headline)
            Text("\(content.number(order.number)) · \(order.total)").font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
          }
          Spacer(minLength: 0)
          pill(order.state)
          Image(systemName: "chevron.right")
            .font(.footnote.weight(.semibold))
            .foregroundStyle(LiteTokens.Color.fgMuted)
            .rotationEffect(.degrees(isOpen ? 90 : 0))
            .accessibilityHidden(true)
        }
        .contentShape(Rectangle())
      }
      .buttonStyle(.plain)
      .accessibilityAddTraits(isOpen ? .isSelected : [])
      if isOpen { details(order) }
    }
    .padding(LiteTokens.Space.s4)
    .outlined()
  }

  @ViewBuilder
  private func pill(_ state: LitePurchaseState) -> some View {
    switch state {
    case .onTheWay:
      StatusPill(text: content.onTheWay, color: LiteTokens.Color.link, background: LiteTokens.Color.primarySubtle)
    case .delivered:
      StatusPill(text: content.delivered, color: LiteTokens.Color.success, background: LiteTokens.Color.successSubtle)
    case .sentBack:
      StatusPill(text: content.sentBack, color: LiteTokens.Color.fgMuted, background: LiteTokens.Color.muted)
    }
  }

  private func details(_ order: LitePurchase) -> some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      VStack(spacing: LiteTokens.Space.s2) {
        ForEach(order.items, id: \.self) { item in
          HStack {
            Text(item.label)
            Spacer()
            Text(item.value ?? "").monospacedDigit()
          }
          .accessibilityElement(children: .combine)
        }
      }
      .padding(LiteTokens.Space.s3)
      .background(LiteTokens.Color.muted, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
      LiteKeyValueList([
        LiteKeyValue(content.orderNumber, value: order.number, copy: order.number),
        LiteKeyValue(content.placed, value: order.placed),
        LiteKeyValue(content.paid, value: order.paid),
        LiteKeyValue(content.to, value: order.address),
      ])
      HStack(spacing: LiteTokens.Space.s2) {
        if order.state == .onTheWay {
          Button(content.track) { onAction(order.number, .track) }.buttonStyle(.lite)
        } else {
          Button(content.again) { onAction(order.number, .buyAgain) }.buttonStyle(.lite)
        }
        if order.state == .delivered {
          Button(content.sendBack) { onAction(order.number, .sendBack) }.buttonStyle(.lite(.bordered))
        }
        Button(content.invoice) { onAction(order.number, .invoice) }.buttonStyle(.lite(.plain))
      }
    }
  }
}

extension View {
  /// The title of a screen on iOS, of the window on macOS.
  fileprivate func blockTitle(_ title: String) -> some View {
    #if os(iOS)
    liteNavigationBar(title, largeTitle: false)
    #else
    navigationTitle(title)
    #endif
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

extension View {
  /// A box with a thin border.
  fileprivate func outlined(_ color: Color = LiteTokens.Color.line) -> some View {
    overlay(
      RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
        .strokeBorder(color, lineWidth: LiteTokens.Border.default)
    )
  }
}
