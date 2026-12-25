#if os(iOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One plan of ``LiteChoosePlanBlock``. Say in `price` how often it is charged.
public struct LitePricingPlan: Identifiable {
  public var id: String
  public var name: String
  public var details: String
  public var price: String
  /// A short word in a badge, such as "Recommended".
  public var badge: String?

  public init(id: String, name: String, details: String, price: String, badge: String? = nil) {
    self.id = id
    self.name = name
    self.details = details
    self.price = price
    self.badge = badge
  }
}

/// The words of ``LiteChoosePlanBlock``. The defaults are an example: replace them with your own.
public struct LiteChoosePlanContent {
  public var title = "Choose a plan"
  public var plans = [
    LitePricingPlan(id: "free", name: "Free", details: "For one person", price: "Rp0"),
    LitePricingPlan(id: "team", name: "Team", details: "Up to 10 people", price: "Rp99.000/month", badge: "Recommended"),
    LitePricingPlan(id: "business", name: "Business", details: "Unlimited people", price: "Rp299.000/month"),
  ]
  public var next: (_ plan: String) -> String = { "Continue with \($0)" }

  public init() {}
}

/// Plans as cards with the price of each. The button names the plan that is chosen.
public struct LiteChoosePlanBlock: View {
  @State private var selected: String
  let content: LiteChoosePlanContent
  let onContinue: (_ planID: String) -> Void

  /// - Parameter selected: the plan that is chosen when the screen opens; the first one when left out.
  public init(
    selected: String? = nil,
    content: LiteChoosePlanContent = LiteChoosePlanContent(),
    onContinue: @escaping (_ planID: String) -> Void
  ) {
    _selected = State(initialValue: selected ?? content.plans.first?.id ?? "")
    self.content = content
    self.onContinue = onContinue
  }

  public var body: some View {
    ScrollView {
      VStack(spacing: LiteTokens.Space.s3) {
        ForEach(content.plans) { plan in card(plan) }
      }
      .padding(LiteTokens.Space.s4)
    }
    .safeAreaInset(edge: .bottom) {
      Button(content.next(content.plans.first { $0.id == selected }?.name ?? "")) { onContinue(selected) }
        .buttonStyle(.lite(.filled, fullWidth: true))
        .padding(LiteTokens.Space.s4)
        .background(LiteTokens.Color.bg)
    }
    .background(LiteTokens.Color.bg)
    .liteNavigationBar(content.title, largeTitle: false)
  }

  private func card(_ plan: LitePricingPlan) -> some View {
    let isSelected = plan.id == selected
    let shape = RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
    return Button {
      selected = plan.id
    } label: {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
        HStack(spacing: LiteTokens.Space.s2) {
          Text(plan.name).font(.headline).foregroundStyle(LiteTokens.Color.fg)
          if let badge = plan.badge {
            Text(badge)
              .font(.caption)
              .foregroundStyle(LiteTokens.Color.primaryFg)
              .padding(.horizontal, LiteTokens.Space.s2)
              .padding(.vertical, 2)
              .background(LiteTokens.Color.primary, in: Capsule())
          }
        }
        Text("\(plan.details) · \(plan.price)").font(.subheadline).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      .frame(maxWidth: .infinity, alignment: .leading)
      .padding(LiteTokens.Space.s4)
      .background(isSelected ? LiteTokens.Color.bg : LiteTokens.Color.surface, in: shape)
      .overlay(
        shape.strokeBorder(
          isSelected ? LiteTokens.Color.link : LiteTokens.Color.line,
          lineWidth: isSelected ? LiteTokens.Border.strong : LiteTokens.Border.default
        )
      )
      .contentShape(shape)
    }
    .buttonStyle(.plain)
    .accessibilityAddTraits(isSelected ? .isSelected : [])
  }
}
#endif
