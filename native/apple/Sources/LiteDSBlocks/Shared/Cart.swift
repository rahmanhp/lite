import LiteDS
import LiteDSComponents
import SwiftUI

/// One product in ``LiteCartBlock``. `price` is for one of them.
public struct LiteCartItem: Identifiable {
  public var id: String
  public var name: String
  public var details: String
  public var price: Double
  public var amount: Int
  /// your own picture. Without one the block shows the symbol.
  public var picture: Image?
  public var systemImage: String

  public init(
    id: String,
    name: String,
    details: String,
    price: Double,
    amount: Int = 1,
    picture: Image? = nil,
    systemImage: String = "bag"
  ) {
    self.id = id
    self.name = name
    self.details = details
    self.price = price
    self.amount = amount
    self.picture = picture
    self.systemImage = systemImage
  }

  /// A cart to look at. It is an example: replace it with your own.
  public static let examples = [
    LiteCartItem(id: "lamp", name: "Desk lamp", details: "Black", price: 48, systemImage: "lamp.desk"),
    LiteCartItem(id: "mug", name: "Stone mug", details: "Sand, 300 ml", price: 18, amount: 2, systemImage: "cup.and.saucer"),
    LiteCartItem(id: "notebook", name: "Dotted notebook", details: "A5, 160 pages", price: 12, systemImage: "book.closed"),
  ]
}

/// The words of ``LiteCartBlock``. The defaults are an example: replace them with your own.
public struct LiteCartContent {
  public var title = "Your cart"
  public var amount = "Amount"
  public var each = "each"
  public var remove: (_ name: String) -> String = { "Remove \($0)" }
  public var removed: (_ name: String) -> String = { "\($0) was removed." }
  public var undo = "Undo"
  public var summary = "Summary"
  public var subtotal = "Products"
  public var delivery = "Delivery"
  public var free = "Free"
  public var freeFrom: (_ amount: String) -> String = { "\($0) more and delivery is free" }
  public var discount = "Discount"
  public var total = "Total"
  public var code = "Discount code"
  public var apply = "Apply"
  public var wrong = "This code does not work. Check the spelling."
  public var checkout = "Go to checkout"
  public var empty = "Your cart is empty"
  public var emptyText = "Products you add will wait for you here."
  public var shop = "Back to the shop"
  public var money: (_ amount: Double) -> String = { $0.formatted(.currency(code: "USD").presentation(.narrow)) }

  public init() {
    #if os(macOS)
    title = "Your Cart"
    checkout = "Go to Checkout"
    shop = "Back to the Shop"
    #endif
  }
}

/// A cart with the full price before checkout: change amounts, undo a removal, and see how far free delivery is.
public struct LiteCartBlock: View {
  @State private var removed: (index: Int, item: LiteCartItem)?
  @State private var code = ""
  @State private var isWrong = false
  @Binding var items: [LiteCartItem]
  let discount: Double
  let delivery: Double
  let freeAbove: Double
  let content: LiteCartContent
  let onCode: (_ code: String) -> Bool
  let onCheckout: () -> Void
  let onShop: () -> Void

  /// - Parameters:
  ///   - items: what is in the cart; start with ``LiteCartItem/examples``.
  ///   - discount: the part of the price that a code takes off, such as 0.1.
  ///   - freeAbove: delivery is free from this price on.
  ///   - onCode: checks a code and sets `discount`; false shows that the code does not work.
  public init(
    items: Binding<[LiteCartItem]>,
    discount: Double = 0,
    delivery: Double = 8,
    freeAbove: Double = 120,
    content: LiteCartContent = LiteCartContent(),
    onCode: @escaping (_ code: String) -> Bool = { _ in false },
    onCheckout: @escaping () -> Void,
    onShop: @escaping () -> Void
  ) {
    _items = items
    self.discount = discount
    self.delivery = delivery
    self.freeAbove = freeAbove
    self.content = content
    self.onCode = onCode
    self.onCheckout = onCheckout
    self.onShop = onShop
  }

  static func subtotal(of items: [LiteCartItem]) -> Double {
    items.reduce(0) { $0 + $1.price * Double($1.amount) }
  }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        if let removed { undo(removed.index, removed.item) }
        if items.isEmpty {
          empty
        } else {
          ForEach(items) { item in
            row(item)
            Divider().overlay(LiteTokens.Color.line)
          }
          summary
        }
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: 560)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
    .actionBar {
      Button(content.checkout, action: onCheckout)
        .buttonStyle(.lite(.filled, fullWidth: fillsWidth))
        .disabled(items.isEmpty)
    }
  }

  private func undo(_ index: Int, _ item: LiteCartItem) -> some View {
    HStack {
      Text(content.removed(item.name)).accessibilityAddTraits(.updatesFrequently)
      Spacer()
      Button(content.undo) {
        items.insert(item, at: min(index, items.count))
        removed = nil
      }
      .buttonStyle(.lite(.plain))
    }
    .padding(.horizontal, LiteTokens.Space.s4)
    .padding(.vertical, LiteTokens.Space.s1)
    .background(LiteTokens.Color.muted, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
  }

  private func row(_ item: LiteCartItem) -> some View {
    HStack(alignment: .top, spacing: LiteTokens.Space.s3) {
      picture(item)
      VStack(alignment: .leading, spacing: 2) {
        HStack(alignment: .firstTextBaseline) {
          Text(item.name).font(.callout.weight(.medium))
          Spacer()
          Text(content.money(item.price * Double(item.amount))).font(.callout.weight(.medium)).monospacedDigit()
        }
        Text("\(item.details) · \(content.money(item.price)) \(content.each)")
          .font(.callout)
          .foregroundStyle(LiteTokens.Color.fgMuted)
        HStack(alignment: .bottom) {
          LiteNumberInput(content.amount, value: amount(of: item), in: 1...20).frame(maxWidth: 160)
          Spacer()
          Button(role: .destructive) {
            removed = items.firstIndex { $0.id == item.id }.map { (index: $0, item: item) }
            items.removeAll { $0.id == item.id }
          } label: {
            Label(content.remove(item.name), systemImage: "trash")
          }
          .buttonStyle(.liteIcon)
          .help(content.remove(item.name))
        }
        .padding(.top, LiteTokens.Space.s2)
      }
    }
  }

  private func picture(_ item: LiteCartItem) -> some View {
    let shape = RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous)
    return shape
      .fill(LiteTokens.Color.muted)
      .frame(width: 56, height: 56)
      .overlay {
        if let picture = item.picture {
          picture.resizable().scaledToFill()
        } else {
          Image(systemName: item.systemImage).font(.title3).foregroundStyle(LiteTokens.Color.fgMuted)
        }
      }
      .clipShape(shape)
      .accessibilityHidden(true)
  }

  private func amount(of item: LiteCartItem) -> Binding<Double?> {
    Binding {
      Double(item.amount)
    } set: { new in
      if let new, let index = items.firstIndex(where: { $0.id == item.id }) { items[index].amount = Int(new) }
    }
  }

  @ViewBuilder private var summary: some View {
    let subtotal = Self.subtotal(of: items)
    let shipping = subtotal >= freeAbove ? 0 : delivery
    Text(content.summary).font(.headline).accessibilityAddTraits(.isHeader)
    line(content.subtotal, content.money(subtotal))
    if discount > 0 { line(content.discount, "−\(content.money(subtotal * discount))") }
    line(content.delivery, shipping == 0 ? content.free : content.money(shipping))
    if shipping > 0 {
      Text(content.freeFrom(content.money(freeAbove - subtotal))).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
    }
    codeField
    Divider().overlay(LiteTokens.Color.line)
    line(content.total, content.money(subtotal * (1 - discount) + shipping)).font(.headline)
  }

  private func line(_ name: String, _ amount: String) -> some View {
    HStack {
      Text(name)
      Spacer()
      Text(amount).monospacedDigit()
    }
    .accessibilityElement(children: .combine)
  }

  private var codeField: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
      HStack(spacing: LiteTokens.Space.s2) {
        TextField(content.code, text: $code)
          .liteTextField(isInvalid: isWrong)
          .autocorrectionDisabled()
          #if os(iOS)
          .textInputAutocapitalization(.characters)
          #endif
          .onSubmit(apply)
        Button(content.apply, action: apply)
          .buttonStyle(.lite(.bordered))
          .disabled(code.trimmingCharacters(in: .whitespaces).isEmpty)
      }
      if isWrong { Text(content.wrong).font(.footnote).foregroundStyle(LiteTokens.Color.danger) }
    }
    .onChange(of: code) { _ in isWrong = false }
  }

  private func apply() {
    let code = code.trimmingCharacters(in: .whitespaces).uppercased()
    if !code.isEmpty { isWrong = !onCode(code) }
  }

  private var empty: some View {
    VStack(spacing: LiteTokens.Space.s2) {
      StateIcon(systemImage: "cart").padding(.bottom, LiteTokens.Space.s2)
      Text(content.empty).font(.headline).accessibilityAddTraits(.isHeader)
      Text(content.emptyText).foregroundStyle(LiteTokens.Color.fgMuted).multilineTextAlignment(.center)
      Button(content.shop, action: onShop).buttonStyle(.lite(.tinted)).padding(.top, LiteTokens.Space.s2)
    }
    .frame(maxWidth: .infinity)
    .padding(.vertical, LiteTokens.Space.s10)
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

/// Buttons fill the width of an iPhone screen, not of a window.
#if os(iOS)
private let fillsWidth = true
#else
private let fillsWidth = false
#endif

private struct StateIcon: View {
  let systemImage: String
  var color = LiteTokens.Color.link
  var background = LiteTokens.Color.primarySubtle

  var body: some View {
    Image(systemName: systemImage)
      .font(.title.weight(.medium))
      .foregroundStyle(color)
      .frame(width: LiteTokens.Space.s16, height: LiteTokens.Space.s16)
      .background(background, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.xl, style: .continuous))
      .accessibilityHidden(true)
  }
}

extension View {
  /// The main actions, always in view: at the bottom of an iPhone screen, or in a bar under the content of a window.
  fileprivate func actionBar<Actions: View>(@ViewBuilder _ actions: () -> Actions) -> some View {
    safeAreaInset(edge: .bottom, spacing: 0) {
      VStack(spacing: 0) {
        Divider().overlay(LiteTokens.Color.line)
        HStack(spacing: LiteTokens.Space.s2) {
          if !fillsWidth { Spacer(minLength: 0) }
          actions()
        }
        .padding(.horizontal, LiteTokens.Space.s4)
        .padding(.vertical, LiteTokens.Space.s3)
      }
      .background(LiteTokens.Color.bg)
    }
  }
}
