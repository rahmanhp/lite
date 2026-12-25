#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One plan of ``LiteChoosePlanBlock``. Say in `price` how often it is charged.
public struct LitePricingPlan: Identifiable {
  public var id: String
  public var name: String
  public var price: String

  public init(id: String, name: String, price: String) {
    self.id = id
    self.name = name
    self.price = price
  }
}

/// The words of ``LiteChoosePlanBlock``. The defaults are an example: replace them with your own.
public struct LiteChoosePlanContent {
  public var title = "Choose a Plan"
  public var heading = "Choose a plan"
  public var plans = [
    LitePricingPlan(id: "free", name: "Free", price: "Rp0"),
    LitePricingPlan(id: "pro", name: "Pro", price: "Rp49.000 / month"),
    LitePricingPlan(id: "team", name: "Team", price: "Rp39.000 / person / month"),
  ]
  public var back = "Back"
  public var next = "Continue"

  public init() {}
}

/// Plans as radio buttons, with the price of each at the end of its row.
public struct LiteChoosePlanBlock: View {
  @State private var selected: String
  let content: LiteChoosePlanContent
  let onContinue: (_ planID: String) -> Void
  let onBack: () -> Void

  /// - Parameter selected: the plan that is chosen when the window opens; the first one when left out.
  public init(
    selected: String? = nil,
    content: LiteChoosePlanContent = LiteChoosePlanContent(),
    onContinue: @escaping (_ planID: String) -> Void,
    onBack: @escaping () -> Void
  ) {
    _selected = State(initialValue: selected ?? content.plans.first?.id ?? "")
    self.content = content
    self.onContinue = onContinue
    self.onBack = onBack
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      Text(content.heading).font(.title2).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
      VStack(spacing: 0) {
        ForEach(content.plans) { plan in
          if plan.id != content.plans.first?.id { Divider() }
          row(plan)
        }
      }
      Spacer(minLength: LiteTokens.Space.s6)
      HStack {
        Spacer()
        Button(content.back, action: onBack).buttonStyle(.lite(.bordered)).keyboardShortcut(.cancelAction)
        Button(content.next) { onContinue(selected) }.buttonStyle(.lite).keyboardShortcut(.defaultAction)
      }
    }
    .padding(LiteTokens.Space.s6)
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
  }

  /// A radio button of its own, so the price can sit at the end of the row.
  private func row(_ plan: LitePricingPlan) -> some View {
    HStack {
      Picker(content.heading, selection: $selected) { Text(plan.name).tag(plan.id) }
        .labelsHidden()
        .litePicker(.radioGroup)
        .accessibilityHint(plan.price)
      Spacer()
      Text(plan.price).foregroundStyle(LiteTokens.Color.fgMuted).accessibilityHidden(true)
    }
    .padding(.vertical, LiteTokens.Space.s3)
    .contentShape(Rectangle())
    .onTapGesture { selected = plan.id }
  }
}
#endif
