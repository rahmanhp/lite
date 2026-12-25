import LiteDS
import LiteDSComponents
import SwiftUI

/// Something for sale in ``LiteProductCatalogBlock``. `before` is the old price of a product on sale.
public struct LiteProduct: Identifiable {
  public var id: String
  public var name: String
  public var kind: String
  public var price: Double
  public var before: Double?
  public var rating: Double
  public var reviews: Int
  public var isInStock: Bool
  /// your own picture. Without one the block shows the symbol.
  public var picture: Image?
  public var systemImage: String

  public init(
    id: String,
    name: String,
    kind: String,
    price: Double,
    before: Double? = nil,
    rating: Double,
    reviews: Int,
    isInStock: Bool = true,
    picture: Image? = nil,
    systemImage: String = "bag"
  ) {
    self.id = id
    self.name = name
    self.kind = kind
    self.price = price
    self.before = before
    self.rating = rating
    self.reviews = reviews
    self.isInStock = isInStock
    self.picture = picture
    self.systemImage = systemImage
  }
}

/// The words of ``LiteProductCatalogBlock``. The defaults are an example: replace them with your own.
public struct LiteProductCatalogContent {
  public var title = "Everything for your desk"
  public var search = "Search products"
  public var clearSearch = "Clear search"
  public var kind = "Kind"
  public var sale = "On sale"
  public var stock = "In stock"
  public var sort = "Sort by"
  public var popular = "Most popular"
  public var low = "Lowest price"
  public var high = "Highest price"
  public var count: (_ count: Int) -> String = { $0 == 1 ? "1 product" : "\($0) products" }
  public var add = "Add"
  public var addName: (_ name: String) -> String = { "Add \($0) to the cart" }
  public var added: (_ count: Int) -> String = { "In cart: \($0)" }
  public var gone = "Sold out"
  public var was: (_ price: String) -> String = { "Before \($0)" }
  public var reviews: (_ count: Int) -> String = { $0 == 1 ? "1 review" : "\($0) reviews" }
  public var none = "Nothing matches. Try another word or remove a filter."
  public var money: (_ amount: Double) -> String = {
    $0.formatted(.currency(code: "USD").presentation(.narrow).precision(.fractionLength(0)))
  }
  public var products = [
    LiteProduct(
      id: "lamp",
      name: "Desk lamp",
      kind: "Light",
      price: 48,
      before: 64,
      rating: 4.6,
      reviews: 212,
      systemImage: "lamp.desk"
    ),
    LiteProduct(
      id: "chair",
      name: "Reading chair",
      kind: "Furniture",
      price: 240,
      rating: 4.8,
      reviews: 96,
      systemImage: "chair.lounge"
    ),
    LiteProduct(
      id: "mug",
      name: "Stone mug",
      kind: "Kitchen",
      price: 18,
      rating: 4.4,
      reviews: 341,
      systemImage: "cup.and.saucer"
    ),
    LiteProduct(
      id: "notebook",
      name: "Dotted notebook",
      kind: "Paper",
      price: 12,
      rating: 4.7,
      reviews: 508,
      systemImage: "book.closed"
    ),
    LiteProduct(
      id: "bag",
      name: "Day backpack",
      kind: "Bags",
      price: 86,
      before: 110,
      rating: 4.3,
      reviews: 74,
      systemImage: "backpack"
    ),
    LiteProduct(
      id: "pen",
      name: "Brass pen",
      kind: "Paper",
      price: 34,
      rating: 4.9,
      reviews: 58,
      isInStock: false,
      systemImage: "pencil"
    ),
  ]

  public init() {
    #if os(macOS)
    title = "Everything for Your Desk"
    popular = "Most Popular"
    low = "Lowest Price"
    high = "Highest Price"
    #endif
  }
}

/// A shop page: search, filters and an order that work together, with the price and the score on every card.
public struct LiteProductCatalogBlock: View {
  /// The order of the products.
  enum Order { case popular, low, high }

  @State private var query = ""
  @State private var kinds: Set<Int> = []
  @State private var isSale = false
  @State private var isStock = false
  @State private var order = Order.popular
  let cart: [String: Int]
  let content: LiteProductCatalogContent
  let onAdd: (_ productID: String) -> Void
  let onOpen: (_ productID: String) -> Void

  /// - Parameter cart: how many of each product are in the cart, by id.
  public init(
    cart: [String: Int],
    content: LiteProductCatalogContent = LiteProductCatalogContent(),
    onAdd: @escaping (_ productID: String) -> Void,
    onOpen: @escaping (_ productID: String) -> Void
  ) {
    self.cart = cart
    self.content = content
    self.onAdd = onAdd
    self.onOpen = onOpen
  }

  static func sorted(_ products: [LiteProduct], by order: Order) -> [LiteProduct] {
    switch order {
    case .popular: return products.sorted { $0.reviews > $1.reviews }
    case .low: return products.sorted { $0.price < $1.price }
    case .high: return products.sorted { $0.price > $1.price }
    }
  }

  private var allKinds: [String] { Set(content.products.map(\.kind)).sorted() }

  private var shown: [LiteProduct] {
    let query = query.trimmingCharacters(in: .whitespaces)
    let chosen = Set(kinds.map { allKinds[$0] })
    let found = content.products.filter { product in
      if !chosen.isEmpty && !chosen.contains(product.kind) { return false }
      if (isSale && product.before == nil) || (isStock && !product.isInStock) { return false }
      return query.isEmpty || product.name.localizedStandardContains(query) || product.kind.localizedStandardContains(query)
    }
    return Self.sorted(found, by: order)
  }

  private func clear() {
    kinds = []
    isSale = false
    isStock = false
  }

  public var body: some View {
    let shown = self.shown
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
        LiteSearchField(text: $query, prompt: content.search, clearLabel: content.clearSearch)
        LiteFilterChips(isScrolling: false, onClear: kinds.isEmpty && !isSale && !isStock ? nil : clear) {
          LiteFilterChipMenu(content.kind, options: allKinds, selection: $kinds)
          LiteFilterChip(content.sale, isOn: $isSale)
          LiteFilterChip(content.stock, isOn: $isStock)
        }
        HStack {
          Text(shown.isEmpty ? content.none : content.count(shown.count))
            .foregroundStyle(LiteTokens.Color.fgMuted)
            .accessibilityAddTraits(.updatesFrequently)
          Spacer()
          Picker(content.sort, selection: $order) {
            Text(content.popular).tag(Order.popular)
            Text(content.low).tag(Order.low)
            Text(content.high).tag(Order.high)
          }
          .labelsHidden()
          .litePicker(.menu)
          .fixedSize()
        }
        LazyVGrid(columns: [GridItem(.adaptive(minimum: 152), spacing: LiteTokens.Space.s3)], spacing: LiteTokens.Space.s3) {
          ForEach(shown, content: card)
        }
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: 960)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  private func card(_ product: LiteProduct) -> some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      Button {
        onOpen(product.id)
      } label: {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
          picture(product).padding(.bottom, LiteTokens.Space.s2)
          Text(product.name).font(.callout.weight(.medium)).lineLimit(1)
          LiteRating(value: product.rating)
          Text(content.reviews(product.reviews)).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
          HStack(alignment: .firstTextBaseline, spacing: LiteTokens.Space.s2) {
            Text(content.money(product.price)).font(.headline)
            if let before = product.before.map(content.money) {
              Text(before)
                .strikethrough()
                .font(.callout)
                .foregroundStyle(LiteTokens.Color.fgMuted)
                .accessibilityLabel(content.was(before))
            }
          }
        }
        .contentShape(Rectangle())
      }
      .buttonStyle(.plain)
      if product.isInStock {
        let amount = cart[product.id] ?? 0
        Button(amount > 0 ? content.added(amount) : content.add) { onAdd(product.id) }
          .buttonStyle(.lite(.tinted, fullWidth: true))
          .accessibilityLabel(content.addName(product.name))
          .accessibilityValue(amount > 0 ? content.added(amount) : "")
      } else {
        Text(content.gone)
          .foregroundStyle(LiteTokens.Color.fgMuted)
          .frame(maxWidth: .infinity, minHeight: LiteTokens.Platform.sizeTarget)
      }
    }
    .padding(LiteTokens.Space.s3)
    .outlined()
  }

  private func picture(_ product: LiteProduct) -> some View {
    RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous)
      .fill(LiteTokens.Color.muted)
      .frame(height: 112)
      .overlay {
        if let picture = product.picture {
          picture.resizable().scaledToFill()
        } else {
          Image(systemName: product.systemImage).font(.largeTitle).foregroundStyle(LiteTokens.Color.fgMuted)
        }
      }
      .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
      .accessibilityHidden(true)
      .overlay(alignment: .topLeading) {
        if let before = product.before {
          StatusPill(
            text: "−\((1 - product.price / before).formatted(.percent.precision(.fractionLength(0))))",
            color: LiteTokens.Color.danger,
            background: LiteTokens.Color.dangerSubtle
          )
          .padding(LiteTokens.Space.s2)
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
