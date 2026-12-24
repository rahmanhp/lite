#if os(iOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One way to pay in ``LiteUpgradeBlock``. Say in `price` how often it is charged.
public struct LiteUpgradeOption: Identifiable {
  public var id: String
  public var name: String
  public var price: String

  public init(id: String, name: String, price: String) {
    self.id = id
    self.name = name
    self.price = price
  }
}

/// The words of ``LiteUpgradeBlock``. The defaults are an example: replace them with your own.
public struct LiteUpgradeContent {
  public var title = "Lite Pro"
  public var heading = "Do more with Lite Pro"
  public var billing = "Billing"
  public var options = [
    LiteUpgradeOption(id: "monthly", name: "Monthly", price: "Rp49.000 / month"),
    LiteUpgradeOption(id: "yearly", name: "Yearly", price: "Rp490.000 / year"),
  ]
  public var features = ["Unlimited projects", "Shared team spaces", "Version history for 1 year", "Priority support"]
  public var cancel = "Cancel anytime in Settings."
  public var start = "Start free trial"
  public var restore = "Restore purchases"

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
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        Text(content.heading).font(.title.weight(.bold)).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
        Picker(content.billing, selection: $selected) {
          ForEach(content.options) { Text($0.name).tag($0.id) }
        }
        .litePicker(.segmented)
        features
        VStack(spacing: LiteTokens.Space.s1) {
          Text(content.options.first { $0.id == selected }?.price ?? "")
            .font(.title3.weight(.semibold))
            .foregroundStyle(LiteTokens.Color.fg)
          Text(content.cancel).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
        }
        .frame(maxWidth: .infinity)
      }
      .padding(LiteTokens.Space.s4)
    }
    .safeAreaInset(edge: .bottom) {
      VStack(spacing: LiteTokens.Space.s2) {
        Button(content.start) { onStart(selected) }.buttonStyle(.lite(.filled, fullWidth: true))
        Button(content.restore, action: onRestore).buttonStyle(.lite(.plain))
      }
      .padding(LiteTokens.Space.s4)
      .background(LiteTokens.Color.bg)
    }
    .background(LiteTokens.Color.bg)
    .liteNavigationBar(content.title, largeTitle: false)
  }

  private var features: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      ForEach(content.features, id: \.self) { feature in
        HStack(spacing: LiteTokens.Space.s3) {
          Image(systemName: "checkmark")
            .font(.subheadline.weight(.semibold))
            .foregroundStyle(LiteTokens.Color.link)
            .accessibilityHidden(true)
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
