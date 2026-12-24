#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One way to pay in ``LiteUpgradeBlock``. Say in `price` how often it is charged, and in `note` what people should know.
public struct LiteUpgradeOption: Identifiable {
  public var id: String
  public var name: String
  public var price: String
  public var note: String

  public init(id: String, name: String, price: String, note: String) {
    self.id = id
    self.name = name
    self.price = price
    self.note = note
  }
}

/// The words of ``LiteUpgradeBlock``. The defaults are an example: replace them with your own.
public struct LiteUpgradeContent {
  public var title = "Lite Pro"
  public var heading = "Do more with Lite Pro"
  public var billing = "Billing"
  public var options = [
    LiteUpgradeOption(id: "monthly", name: "Monthly", price: "Rp49.000 / month", note: "Cancel anytime in Settings."),
    LiteUpgradeOption(id: "yearly", name: "Yearly", price: "Rp490.000 / year", note: "Cancel anytime in Settings."),
    LiteUpgradeOption(id: "lifetime", name: "Lifetime", price: "Rp1.490.000", note: "Pay once, keep it for good."),
  ]
  public var features = ["Unlimited projects", "Shared team folders", "Version history for 1 year", "Priority support"]
  public var restore = "Restore Purchases"
  public var start = "Start Free Trial"

  public init() {}
}

/// What the paid plan adds, with its price and a way to restore purchases. Buy with StoreKit in `onStart`, and take the
/// prices from it so they are right for each country.
public struct LiteUpgradeBlock: View {
  @State private var selected: String
  let content: LiteUpgradeContent
  let onStart: (_ optionID: String) -> Void
  let onRestore: () -> Void

  public init(
    content: LiteUpgradeContent = LiteUpgradeContent(),
    onStart: @escaping (_ optionID: String) -> Void,
    onRestore: @escaping () -> Void
  ) {
    _selected = State(initialValue: content.options.first?.id ?? "")
    self.content = content
    self.onStart = onStart
    self.onRestore = onRestore
  }

  public var body: some View {
    let option = content.options.first { $0.id == selected }
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      Text(content.heading).font(.title).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
      Picker(content.billing, selection: $selected) {
        ForEach(content.options) { Text($0.name).tag($0.id) }
      }
      .labelsHidden()
      .litePicker(.segmented)
      .fixedSize()
      features
      VStack(alignment: .leading, spacing: 2) {
        Text(option?.price ?? "").font(.title3).foregroundStyle(LiteTokens.Color.fg)
        Text(option?.note ?? "").font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      Spacer(minLength: LiteTokens.Space.s6)
      HStack {
        Spacer()
        Button(content.restore, action: onRestore).buttonStyle(.lite(.bordered))
        Button(content.start) { onStart(selected) }.buttonStyle(.lite).keyboardShortcut(.defaultAction)
      }
    }
    .padding(LiteTokens.Space.s6)
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
  }

  private var features: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
      ForEach(content.features, id: \.self) { feature in
        HStack(spacing: LiteTokens.Space.s2) {
          Image(systemName: "checkmark").foregroundStyle(LiteTokens.Color.link).accessibilityHidden(true)
          Text(feature).foregroundStyle(LiteTokens.Color.fg)
        }
      }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .padding(LiteTokens.Space.s4)
    .background(
      LiteTokens.Color.surface,
      in: RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
    )
  }
}
#endif
