import LiteDS
import LiteDSComponents
import SwiftUI

/// How a ``LiteService`` works.
public enum LiteServiceState: Sendable {
  case works, slow, down
}

/// A service in ``LiteServiceStatusBlock``.
public struct LiteService: Identifiable, Sendable {
  public var name: String
  public var state: LiteServiceState
  public var uptime: String
  /// the days that were not good, counted back from today, which is 0.
  public var days: [Int: LiteServiceState]

  public init(name: String, state: LiteServiceState, uptime: String, days: [Int: LiteServiceState] = [:]) {
    self.name = name
    self.state = state
    self.uptime = uptime
    self.days = days
  }

  public var id: String { name }
  
  /// The example services.
  public static let examples = [
    LiteService(name: "Website", state: .works, uptime: "100%"),
    LiteService(name: "Sign-in", state: .works, uptime: "99.98%", days: [17: .slow]),
    LiteService(name: "File uploads", state: .slow, uptime: "99.41%", days: [0: .slow, 9: .down, 10: .slow]),
    LiteService(name: "Email", state: .works, uptime: "99.95%", days: [22: .slow]),
  ]
  
  func count(_ state: LiteServiceState) -> Int { days.values.filter { $0 == state }.count }
}

/// The words of ``LiteServiceStatusBlock``. The defaults are an example: replace them with your own.
public struct LiteServiceStatusContent {
  public var bar = "Status"
  public var title = "One service is slow"
  public var lead = "Everything else works as it should. Checked one minute ago."
  public var follow = "Tell me when it is fixed"
  public var following = "We will tell you"
  public var works = "Works"
  public var slow = "Slow"
  public var down = "Down"
  public var days = "Last 30 days"
  public var today = "Today"
  public var uptime: (_ share: String) -> String = { "\($0) up" }
  public var summary: (_ slow: Int, _ down: Int) -> String = { "Last 30 days: \($0) slow, \($1) with an outage" }
  public var incident = "Uploads take longer than usual"
  public var now = "Being fixed"
  public var updates = [
    (time: "10:42", text: "We found the cause and are adding servers. Uploads are getting faster."),
    (time: "10:15", text: "Files over 50 MB can take several minutes. Nothing gets lost."),
    (time: "10:02", text: "We see slow uploads and are looking into it."),
  ]

  public init() {
    #if os(macOS)
    follow = "Tell Me When It Is Fixed"
    following = "We Will Tell You"
    #endif
  }
}

/// Is it down, or is it me? The answer first, then the open problem with its updates, then every service.
public struct LiteServiceStatusBlock: View {
  @Binding var isFollowing: Bool
  let services: [LiteService]
  let content: LiteServiceStatusContent

  /// - Parameters:
  ///   - services: start with ``LiteService/examples``.
  ///   - isFollowing: people get a message when the problem is fixed.
  public init(
    services: [LiteService],
    isFollowing: Binding<Bool>,
    content: LiteServiceStatusContent = LiteServiceStatusContent()
  ) {
    self.services = services
    _isFollowing = isFollowing
    self.content = content
  }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
          Text(content.title).font(.title2.weight(.semibold)).accessibilityAddTraits(.isHeader)
          Text(content.lead)
          Button { isFollowing.toggle() } label: {
            HStack(spacing: LiteTokens.Space.s2) {
              if isFollowing { Image(systemName: "checkmark").accessibilityHidden(true) }
              Text(isFollowing ? content.following : content.follow)
            }
          }
          .buttonStyle(.lite(.bordered))
          .accessibilityAddTraits(isFollowing ? .isSelected : [])
          .padding(.top, LiteTokens.Space.s2)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(LiteTokens.Space.s4)
        .background(
          LiteTokens.Color.warningSubtle,
          in: RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
        )
        Panel(title: content.incident) {
          StatusPill(text: content.now, color: LiteTokens.Color.warning, background: LiteTokens.Color.warningSubtle)
          ForEach(content.updates.indices, id: \.self) { index in
            HStack(alignment: .firstTextBaseline, spacing: LiteTokens.Space.s3) {
              Text(content.updates[index].time).monospacedDigit().foregroundStyle(LiteTokens.Color.fgMuted)
              Text(content.updates[index].text).foregroundStyle(index == 0 ? LiteTokens.Color.fg : LiteTokens.Color.fgMuted)
            }
            .accessibilityElement(children: .combine)
          }
        }
        VStack(spacing: LiteTokens.Space.s6) { ForEach(services, content: row) }.padding(LiteTokens.Space.s4).outlined()
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: 720)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.bar)
  }

  private func row(_ service: LiteService) -> some View {
    VStack(spacing: LiteTokens.Space.s2) {
      HStack {
        Text(service.name).font(.headline).accessibilityAddTraits(.isHeader)
        Spacer()
        switch service.state {
        case .works: LiteStatusIndicator(content.works, tone: .green, isSmall: true)
        case .slow: LiteStatusIndicator(content.slow, tone: .amber, pulses: true, isSmall: true)
        case .down: LiteStatusIndicator(content.down, tone: .red, pulses: true, isSmall: true)
        }
      }
      HStack(spacing: 2) {
        ForEach((0..<30).reversed(), id: \.self) { day in
          RoundedRectangle(cornerRadius: 2).fill(color(service.days[day] ?? .works))
        }
      }
      .frame(height: LiteTokens.Space.s8)
      .accessibilityElement()
      .accessibilityLabel(content.summary(service.count(.slow), service.count(.down)))
      HStack {
        Text(content.days)
        Spacer()
        Text(content.uptime(service.uptime))
        Spacer()
        Text(content.today)
      }
      .font(.caption)
      .foregroundStyle(LiteTokens.Color.fgMuted)
    }
  }

  private func color(_ state: LiteServiceState) -> Color {
    switch state {
    case .works: return LiteTokens.Color.success
    case .slow: return LiteTokens.Color.warning
    case .down: return LiteTokens.Color.danger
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

/// A box with a title.
private struct Panel<Content: View>: View {
  let title: String
  @ViewBuilder let content: Content

  var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      Text(title).font(.headline).accessibilityAddTraits(.isHeader)
      content
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .padding(LiteTokens.Space.s4)
    .outlined()
  }
}
