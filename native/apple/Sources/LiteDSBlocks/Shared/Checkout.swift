import LiteDS
import LiteDSComponents
import SwiftUI

/// A way to get the order in ``LiteCheckoutBlock``. A price of 0 is shown as free.
public struct LiteDeliveryWay: Identifiable {
  public var id: String
  public var name: String
  public var details: String
  public var price: Double

  public init(id: String, name: String, details: String, price: Double) {
    self.id = id
    self.name = name
    self.details = details
    self.price = price
  }
}

/// One line of the order in ``LiteCheckoutBlock``. `price` is for all of them together.
public struct LiteOrderLine: Identifiable {
  public var name: String
  public var amount: Int
  public var price: Double

  public init(_ name: String, amount: Int, price: Double) {
    self.name = name
    self.amount = amount
    self.price = price
  }

  public var id: String { name }
}

/// What people filled in on ``LiteCheckoutBlock``. Send the card details only to your payment service, and never keep them.
public struct LiteCheckoutDetails {
  public var email: String
  public var phone: String
  /// two letters, such as "ID".
  public var country: String?
  public var name: String
  public var street: String
  public var city: String
  public var postalCode: String
  public var deliveryID: String
  /// only digits, like the end date and the security code.
  public var cardNumber: String
  public var cardEnd: String
  public var cardCode: String

  public init(
    email: String = "",
    phone: String = "",
    country: String? = nil,
    name: String = "",
    street: String = "",
    city: String = "",
    postalCode: String = "",
    deliveryID: String = "",
    cardNumber: String = "",
    cardEnd: String = "",
    cardCode: String = ""
  ) {
    self.email = email
    self.phone = phone
    self.country = country
    self.name = name
    self.street = street
    self.city = city
    self.postalCode = postalCode
    self.deliveryID = deliveryID
    self.cardNumber = cardNumber
    self.cardEnd = cardEnd
    self.cardCode = cardCode
  }
}

/// The words of ``LiteCheckoutBlock``. The defaults are an example: replace them with your own.
public struct LiteCheckoutContent {
  public var title = "Checkout"
  public var contact = "Contact"
  public var email = "Email"
  public var phone = "Phone"
  public var phoneHint = "Only for questions about the delivery."
  public var address = "Delivery address"
  public var country = "Country"
  public var defaultCountry = "ID"
  public var suggestedCountries = ["ID", "SG", "MY"]
  public var name = "Full name"
  public var street = "Street and number"
  public var city = "City"
  public var postalCode = "Postal code"
  public var delivery = "Delivery"
  public var ways = [
    LiteDeliveryWay(id: "normal", name: "Normal", details: "Monday 4 January", price: 8),
    LiteDeliveryWay(id: "fast", name: "Fast", details: "Tomorrow, before 18:00", price: 16),
    LiteDeliveryWay(id: "pickup", name: "Pick it up", details: "Today, at the Senayan shop", price: 0),
  ]
  public var free = "Free"
  public var payment = "Card"
  public var card = "Card number"
  public var end = "End date"
  public var endHint = "MM / YY"
  public var code = "Security code"
  public var safe = "Your card details are encrypted."
  public var pay: (_ amount: String) -> String = { "Pay \($0)" }
  public var order = "Your order"
  public var total = "Total"
  public var items = [LiteOrderLine("Desk lamp", amount: 1, price: 48), LiteOrderLine("Stone mug", amount: 2, price: 36)]
  public var money: (_ amount: Double) -> String = { $0.formatted(.currency(code: "USD").presentation(.narrow)) }
  public var paid = "Thank you for your order"
  public var paidText: (_ email: String) -> String = { "We sent the receipt to \($0)." }
  public var again = "Back to the shop"

  public init() {
    #if os(macOS)
    address = "Delivery Address"
    order = "Your Order"
    again = "Back to the Shop"
    #endif
  }
}

/// Checkout on one page: contact, address, delivery and card, with the full price on the button all the time.
public struct LiteCheckoutBlock: View {
  @State private var details: LiteCheckoutDetails
  let paidEmail: String?
  let content: LiteCheckoutContent
  let onPay: (_ details: LiteCheckoutDetails) -> Void
  let onDone: () -> Void

  /// - Parameter paidEmail: where the receipt went, once the payment went through: it shows the thank you page. Nil until then.
  public init(
    paidEmail: String?,
    content: LiteCheckoutContent = LiteCheckoutContent(),
    onPay: @escaping (_ details: LiteCheckoutDetails) -> Void,
    onDone: @escaping () -> Void
  ) {
    self.paidEmail = paidEmail
    self.content = content
    self.onPay = onPay
    self.onDone = onDone
    var details = LiteCheckoutDetails()
    details.country = content.defaultCountry
    details.deliveryID = content.ways.first?.id ?? ""
    _details = State(initialValue: details)
  }

  /// The first digits of a text.
  static func digits(_ text: String, max: Int) -> String {
    String(text.filter { "0123456789".contains($0) }.prefix(max))
  }

  /// Digits in groups, such as "4242 4242".
  static func grouped(_ digits: String, by size: Int, separator: String) -> String {
    stride(from: 0, to: digits.count, by: size)
      .map { String(digits.dropFirst($0).prefix(size)) }
      .joined(separator: separator)
  }

  static func isComplete(_ details: LiteCheckoutDetails) -> Bool {
    let address = [details.name, details.street, details.city, details.postalCode]
    if details.country == nil || address.contains(where: { $0.trimmingCharacters(in: .whitespaces).isEmpty }) { return false }
    if details.email.range(of: #"^[^@ ]+@[^@ ]+\.[^@ ]+$"#, options: .regularExpression) == nil { return false }
    return details.cardNumber.count >= 12 && details.cardEnd.count == 4 && details.cardCode.count >= 3
  }

  private var way: LiteDeliveryWay? { content.ways.first { $0.id == details.deliveryID } }
  private var total: Double { content.items.reduce(way?.price ?? 0) { $0 + $1.price } }

  public var body: some View {
    if let paidEmail {
      paid(paidEmail)
    } else {
      form
        .actionBar {
          Button(content.pay(content.money(total))) { onPay(details) }
            .buttonStyle(.lite(.filled, fullWidth: fillsWidth))
            .disabled(!Self.isComplete(details))
        }
    }
  }

  private var form: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
        Group {
          heading(content.contact)
          Field(label: content.email, text: $details.email).fieldKind(.email)
          LitePhoneInput(
            content.phone,
            value: $details.phone,
            defaultCountry: content.defaultCountry,
            suggested: content.suggestedCountries,
            supportingText: content.phoneHint
          )
        }
        Group {
          heading(content.address)
          LiteCountryPicker(content.country, country: $details.country, suggested: content.suggestedCountries)
          Field(label: content.name, text: $details.name).fieldKind(.name)
          Field(label: content.street, text: $details.street).fieldKind(.street)
          HStack(alignment: .top, spacing: LiteTokens.Space.s3) {
            Field(label: content.city, text: $details.city).fieldKind(.city)
            Field(label: content.postalCode, text: $details.postalCode).fieldKind(.postalCode)
          }
        }
        heading(content.delivery)
        ForEach(content.ways, content: choice)
        payment
        order
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(.horizontal, LiteTokens.Space.s4)
      .padding(.bottom, LiteTokens.Space.s6)
      .frame(maxWidth: 520)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  private func heading(_ text: String) -> some View {
    Text(text).font(.headline).accessibilityAddTraits(.isHeader).padding(.top, LiteTokens.Space.s5)
  }

  private func choice(_ way: LiteDeliveryWay) -> some View {
    let isChosen = way.id == details.deliveryID
    return Button {
      details.deliveryID = way.id
    } label: {
      HStack(spacing: LiteTokens.Space.s3) {
        Image(systemName: isChosen ? "circle.inset.filled" : "circle")
          .font(.title3)
          .foregroundStyle(isChosen ? LiteTokens.Color.link : LiteTokens.Color.fgMuted)
        RowText(title: way.name, details: way.details)
        Text(way.price == 0 ? content.free : content.money(way.price)).monospacedDigit()
      }
      .padding(LiteTokens.Space.s4)
      .outlined(isChosen ? LiteTokens.Color.link : LiteTokens.Color.line)
      .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .accessibilityAddTraits(isChosen ? .isSelected : [])
  }

  @ViewBuilder private var payment: some View {
    heading(content.payment)
    Field(label: content.card, text: number($details.cardNumber, max: 19, by: 4, separator: " ")).fieldKind(.card)
    HStack(alignment: .top, spacing: LiteTokens.Space.s3) {
      Field(label: content.end, text: number($details.cardEnd, max: 4, by: 2, separator: " / "), prompt: content.endHint)
        .fieldKind(.number)
      Field(label: content.code, text: number($details.cardCode, max: 4, by: 4, separator: "")).fieldKind(.number)
    }
    Label(content.safe, systemImage: "lock").font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
  }

  /// Shows digits in groups while people type; the value keeps only the digits.
  private func number(_ digits: Binding<String>, max: Int, by size: Int, separator: String) -> Binding<String> {
    Binding {
      Self.grouped(digits.wrappedValue, by: size, separator: separator)
    } set: {
      digits.wrappedValue = Self.digits($0, max: max)
    }
  }

  @ViewBuilder private var order: some View {
    heading(content.order)
    ForEach(content.items) { line("\($0.amount) × \($0.name)", content.money($0.price)) }
    line(content.delivery, way.map { $0.price == 0 ? content.free : content.money($0.price) } ?? "")
    Divider().overlay(LiteTokens.Color.line)
    line(content.total, content.money(total)).font(.headline)
  }

  private func line(_ name: String, _ amount: String) -> some View {
    HStack {
      Text(name)
      Spacer()
      Text(amount).monospacedDigit()
    }
    .accessibilityElement(children: .combine)
  }

  private func paid(_ email: String) -> some View {
    CenteredPage {
      StateIcon(systemImage: "checkmark", color: LiteTokens.Color.success, background: LiteTokens.Color.successSubtle)
      Text(content.paid)
        .font(.title2.weight(.semibold))
        .foregroundStyle(LiteTokens.Color.fg)
        .accessibilityAddTraits([.isHeader, .updatesFrequently])
      Text(content.paidText(email)).foregroundStyle(LiteTokens.Color.fgMuted)
    } actions: {
      Button(content.again, action: onDone).buttonStyle(.lite(.tinted, fullWidth: fillsWidth))
    }
  }
}

private enum FieldKind {
  case email, name, street, city, postalCode, card, number
}

extension View {
  /// The keyboard of a field on iOS, and what the system can fill in.
  @ViewBuilder
  fileprivate func fieldKind(_ kind: FieldKind) -> some View {
    #if os(iOS)
    switch kind {
    case .email: textContentType(.emailAddress).keyboardType(.emailAddress).textInputAutocapitalization(.never)
    case .name: textContentType(.name)
    case .street: textContentType(.fullStreetAddress)
    case .city: textContentType(.addressCity)
    case .postalCode: textContentType(.postalCode)
    case .card: textContentType(.creditCardNumber).keyboardType(.numberPad)
    case .number: keyboardType(.numberPad)
    }
    #else
    self
    #endif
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

/// Centered content with its actions: at the bottom of an iPhone screen, right below the content in a window. It scrolls when
/// the text is large.
private struct CenteredPage<Content: View, Actions: View>: View {
  @ViewBuilder let content: Content
  @ViewBuilder let actions: Actions

  var body: some View {
    ViewThatFits(in: .vertical) {
      column.frame(maxHeight: .infinity)
      ScrollView { column }
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity)
    #if os(iOS)
    .safeAreaInset(edge: .bottom) {
      VStack(spacing: LiteTokens.Space.s2) { actions }.padding(LiteTokens.Space.s4).frame(maxWidth: 440)
    }
    #endif
    .background(LiteTokens.Color.bg)
  }

  private var column: some View {
    VStack(spacing: LiteTokens.Space.s3) {
      content
      #if os(macOS)
      actions
      #endif
    }
    .multilineTextAlignment(.center)
    .padding(LiteTokens.Space.s6)
    .frame(maxWidth: 440)
  }
}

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

/// A text field with its name above it.
private struct Field: View {
  let label: String
  @Binding var text: String
  var prompt = ""
  var lines = 1...1

  var body: some View {
    let isLong = lines.upperBound > 1
    VStack(alignment: .leading, spacing: 6) {
      Text(label).font(.callout.weight(.medium)).foregroundStyle(LiteTokens.Color.fg).accessibilityHidden(true)
      TextField(label, text: $text, prompt: Text(prompt), axis: isLong ? .vertical : .horizontal)
        .lineLimit(lines)
        .labelsHidden()
        .padding(.vertical, isLong ? LiteTokens.Space.s2 : 0)
        .liteTextField()
    }
    .frame(maxWidth: .infinity, alignment: .leading)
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
