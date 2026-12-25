#if os(iOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One record of ``LiteRecentActivityBlock``.
public struct LiteRecentEvent: Identifiable {
  public var id: String
  public var title: String
  public var status: String
  public var time: String
  /// Something people may have to act on, in red.
  public var isAlert: Bool

  public init(id: String, title: String, status: String, time: String, isAlert: Bool = false) {
    self.id = id
    self.title = title
    self.status = status
    self.time = time
    self.isAlert = isAlert
  }
}

/// The words of ``LiteRecentActivityBlock``. The defaults are an example: replace them with your own.
public struct LiteRecentActivityContent {
  public var title = "Activity"
  public var activities = [
    LiteRecentEvent(id: "1042", title: "Order #1042", status: "Paid", time: "9:20"),
    LiteRecentEvent(id: "1041", title: "Order #1041", status: "Shipped", time: "8:05"),
    LiteRecentEvent(id: "1040", title: "Order #1040", status: "Refunded", time: "Yesterday", isAlert: true),
    LiteRecentEvent(id: "1039", title: "Order #1039", status: "Paid", time: "Yesterday"),
  ]
  public var seeAll = "See all activity"

  public init() {}
}

/// The latest records with their status, newest first, and a way to see all of them.
public struct LiteRecentActivityBlock: View {
  let content: LiteRecentActivityContent
  let onOpen: (_ id: String) -> Void
  let onSeeAll: () -> Void

  public init(
    content: LiteRecentActivityContent = LiteRecentActivityContent(),
    onOpen: @escaping (_ id: String) -> Void,
    onSeeAll: @escaping () -> Void
  ) {
    self.content = content
    self.onOpen = onOpen
    self.onSeeAll = onSeeAll
  }

  public var body: some View {
    List {
      LiteSection {
        ForEach(content.activities) { activity in
          Button { onOpen(activity.id) } label: { row(activity) }
        }
      }
      Button(content.seeAll, action: onSeeAll)
        .buttonStyle(.lite(.plain))
        .frame(maxWidth: .infinity)
        .listRowBackground(Color.clear)
    }
    .liteList(.insetGrouped)
    .liteNavigationBar(content.title)
  }

  private func row(_ activity: LiteRecentEvent) -> some View {
    HStack {
      VStack(alignment: .leading, spacing: 2) {
        Text(activity.title).foregroundStyle(LiteTokens.Color.fg)
        Text(activity.status)
          .font(.subheadline)
          .foregroundStyle(activity.isAlert ? LiteTokens.Color.danger : LiteTokens.Color.fgMuted)
      }
      Spacer(minLength: LiteTokens.Space.s2)
      Text(activity.time).foregroundStyle(LiteTokens.Color.fgMuted)
    }
    .accessibilityElement(children: .combine)
  }
}
#endif
