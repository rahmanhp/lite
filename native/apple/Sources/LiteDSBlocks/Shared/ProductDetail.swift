import LiteDS
import LiteDSComponents
import SwiftUI

/// One color of the product in ``LiteProductDetailBlock``.
public struct LiteProductColor: Identifiable, Hashable, Sendable {
  public var id: String
  public var name: String
  /// what each photo shows, for VoiceOver.
  public var views: [String]

  public init(
    id: String,
    name: String,
    views: [String] = ["from the front", "turned to the left", "turned to the right"]
  ) {
    self.id = id
    self.name = name
    self.views = views
  }
}

/// The words of ``LiteProductDetailBlock``. The defaults are an example: replace them with your own.
public struct LiteProductDetailContent {
  public var photos = "Photos of the desk lamp"
  public var name = "Desk lamp"
  public var price = "$48.00"
  public var rating = 4.6
  public var reviews = "128 reviews"
  public var stock = "In stock"
  public var text = "A warm light that turns to where you need it. The shade is made of recycled steel."
  public var color = "Color"
  public var colors = [
    LiteProductColor(id: "blue", name: "Blue"),
    LiteProductColor(id: "sand", name: "Sand"),
    LiteProductColor(id: "green", name: "Green"),
  ]
  public var amount = "How many"
  public var add = "Add to cart"
  public var added = "In your cart"
  public var save = "Save for later"
  public var delivery = "Free delivery in 2 to 4 days. Send it back within 30 days."
  public var factsTitle = "Size and material"
  public var facts: [LiteKeyValue] = [
    .init("Height", value: "42 cm"),
    .init("Weight", value: "1.8 kg"),
    .init("Material", value: "Recycled steel"),
    .init("Bulb", value: "E27, 8 W, included"),
  ]
  public var careTitle = "Care"
  public var care = "Wipe it with a dry cloth. Unplug it first."

  public init() {
    #if os(macOS)
    name = "Desk Lamp"
    add = "Add to Cart"
    added = "In Your Cart"
    save = "Save for Later"
    #endif
  }
}

/// One product to buy: photos that follow the color, the price, how many, and one button.
public struct LiteProductDetailBlock: View {
  @State private var amount: Double? = 1
  @State private var showsFacts = false
  @State private var showsCare = false
  @State private var color: Int
  @Binding var isSaved: Bool
  let isAdded: Bool
  let photos: [String: [Image]]
  let content: LiteProductDetailContent
  let onAdd: (_ colorID: String, _ amount: Int) -> Void
  let onColorChange: (_ colorID: String) -> Void
  let onOpenReviews: () -> Void

  /// - Parameters:
  ///   - color: the place of the color that is chosen first.
  ///   - isSaved: the product is saved for later.
  ///   - isAdded: the chosen color is in the cart. Turn it off again in `onColorChange`.
  ///   - photos: your photos by the id of a color. Without them the block shows a drawing.
  public init(
    color: Int = 0,
    isSaved: Binding<Bool>,
    isAdded: Bool,
    photos: [String: [Image]] = [:],
    content: LiteProductDetailContent = LiteProductDetailContent(),
    onAdd: @escaping (_ colorID: String, _ amount: Int) -> Void,
    onColorChange: @escaping (_ colorID: String) -> Void = { _ in },
    onOpenReviews: @escaping () -> Void
  ) {
    _color = State(initialValue: color)
    _isSaved = isSaved
    self.isAdded = isAdded
    self.photos = photos
    self.content = content
    self.onAdd = onAdd
    self.onColorChange = onColorChange
    self.onOpenReviews = onOpenReviews
  }

  public var body: some View {
    GeometryReader { box in
      let isWide = box.size.width >= 680
      ScrollView {
        SideBySide(isWide: isWide) {
          carousel(width: isWide ? 320 : max(200, box.size.width - LiteTokens.Space.s4 * 2))
            .frame(maxWidth: isWide ? 320 : .infinity)
          details.frame(maxWidth: .infinity, alignment: .leading)
        }
        .foregroundStyle(LiteTokens.Color.fg)
        .padding(LiteTokens.Space.s4)
        .frame(maxWidth: 880)
        .frame(maxWidth: .infinity)
      }
    }
    .background(LiteTokens.Color.bg)
    .toolbar {
      ToolbarItem(placement: .primaryAction) {
        Button { isSaved.toggle() } label: { Label(content.save, systemImage: isSaved ? "heart.fill" : "heart") }
          .accessibilityAddTraits(isSaved ? .isSelected : [])
      }
    }
    .blockTitle(content.name)
  }

  private func carousel(width: CGFloat) -> some View {
    let chosen = content.colors[color]
    return LiteCarousel(content.photos, count: chosen.views.count, slideWidth: width) { i in
      Group {
        if let photos = photos[chosen.id], photos.indices.contains(i) {
          photos[i].resizable().scaledToFill()
        } else {
          LampDrawing(color: color, view: i)
        }
      }
      .frame(width: width, height: width * 0.8)
      .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Radius.lg, style: .continuous))
      .accessibilityElement()
      .accessibilityAddTraits(.isImage)
      .accessibilityLabel("\(content.name), \(chosen.name), \(chosen.views[i])")
    }
    .id(chosen.id)
  }

  private var details: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
        Text(content.name).font(.title2.weight(.semibold)).accessibilityAddTraits(.isHeader)
        Button(action: onOpenReviews) {
          HStack(spacing: LiteTokens.Space.s2) {
            LiteRating(value: content.rating)
            Text(content.reviews).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
          }
          .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        HStack(spacing: LiteTokens.Space.s3) {
          Text(content.price).font(.title3.weight(.semibold))
          StatusPill(text: content.stock, color: LiteTokens.Color.success, background: LiteTokens.Color.successSubtle)
        }
        .padding(.top, LiteTokens.Space.s1)
      }
      Text(content.text).foregroundStyle(LiteTokens.Color.fgMuted)
      VStack(alignment: .leading, spacing: 6) {
        Text(content.color).font(.callout.weight(.medium)).accessibilityHidden(true)
        Picker(content.color, selection: $color) {
          ForEach(content.colors.indices, id: \.self) { Text(content.colors[$0].name).tag($0) }
        }
        .labelsHidden()
        .litePicker(.segmented)
        .onChange(of: color) { onColorChange(content.colors[$0].id) }
      }
      LiteNumberInput(content.amount, value: $amount, in: 1...10)
      Button {
        onAdd(content.colors[color].id, Int(amount ?? 1))
      } label: {
        HStack(spacing: LiteTokens.Space.s2) {
          if isAdded { Image(systemName: "checkmark").accessibilityHidden(true) }
          Text(isAdded ? content.added : content.add)
        }
        .frame(maxWidth: .infinity)
      }
      .buttonStyle(.lite)
      Text(content.delivery).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
      VStack(spacing: LiteTokens.Space.s3) {
        Divider().overlay(LiteTokens.Color.line)
        DisclosureGroup(content.factsTitle, isExpanded: $showsFacts) { LiteKeyValueList(content.facts) }
        Divider().overlay(LiteTokens.Color.line)
        DisclosureGroup(content.careTitle, isExpanded: $showsCare) {
          Text(content.care)
            .foregroundStyle(LiteTokens.Color.fgMuted)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.top, LiteTokens.Space.s2)
        }
        Divider().overlay(LiteTokens.Color.line)
      }
      .tint(LiteTokens.Color.fgMuted)
    }
  }
}

/// Stands in for a real photo, so the example needs no files.
private struct LampDrawing: View {
  let color: Int
  let view: Int

  private static let walls: [Color] = [
    Color(red: 0.87, green: 0.92, blue: 1), Color(red: 1, green: 0.96, blue: 0.93), Color(red: 0.94, green: 0.99, blue: 0.95),
  ]
  private static let shades: [Color] = [
    Color(red: 0.09, green: 0.35, blue: 1), Color(red: 0.89, green: 0.52, blue: 0.05), Color(red: 0, green: 0.52, blue: 0.22),
  ]
  private static let foot = Color(white: 0.09)

  var body: some View {
    Canvas { context, size in
      let unit = size.height / 400
      let left = (size.width - size.height) / 2
      let at = { (x: CGFloat, y: CGFloat) in CGPoint(x: left + x * unit, y: y * unit) }
      context.fill(Path(CGRect(x: 0, y: 320 * unit, width: size.width, height: 80 * unit)), with: .color(Self.foot.opacity(0.15)))
      var stand = Path()
      stand.move(to: at(200, 310))
      stand.addLine(to: at(200, 190))
      context.stroke(stand, with: .color(Self.foot), lineWidth: 10 * unit)
      var base = Path()
      base.move(to: at(147, 315))
      base.addLine(to: at(253, 315))
      context.stroke(base, with: .color(Self.foot), style: StrokeStyle(lineWidth: 14 * unit, lineCap: .round))
      var shade = Path()
      shade.addLines([at(150, 90), at(250, 90), at(295, 185), at(105, 185)])
      shade.closeSubpath()
      let center = at(200, 170)
      let turn = CGAffineTransform(translationX: center.x, y: center.y)
        .rotated(by: [0, -14, 12][view % 3] * .pi / 180)
        .translatedBy(x: -center.x, y: -center.y)
      context.fill(shade.applying(turn), with: .color(Self.shades[color % 3]))
    }
    .background(Self.walls[color % 3])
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

/// Parts next to each other in a wide window or on iPad, below each other on iPhone.
private struct SideBySide<Content: View>: View {
  let isWide: Bool
  @ViewBuilder let content: Content

  var body: some View {
    let layout =
      isWide
      ? AnyLayout(HStackLayout(alignment: .top, spacing: LiteTokens.Space.s6))
      : AnyLayout(VStackLayout(alignment: .leading, spacing: LiteTokens.Space.s4))
    layout { content }
  }
}
