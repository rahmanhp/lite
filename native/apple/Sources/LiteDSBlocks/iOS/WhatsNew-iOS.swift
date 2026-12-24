#if os(iOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One change in ``LiteWhatsNewBlock``.
public struct LiteChange: Identifiable {
  public var systemImage: String
  public var title: String
  public var text: String
  public var id: String { title }

  public init(systemImage: String, title: String, text: String) {
    self.systemImage = systemImage
    self.title = title
    self.text = text
  }
}

/// The words of ``LiteWhatsNewBlock``. The defaults are an example: replace them with your own.
public struct LiteWhatsNewContent {
  public var title = "What’s new in Lite"
  public var changes = [
    LiteChange(systemImage: "moon.fill", title: "Dark mode", text: "Follows your system setting, day and night."),
    LiteChange(systemImage: "magnifyingglass", title: "Faster search", text: "Results appear while you type."),
    LiteChange(systemImage: "person.2.fill", title: "Shared projects", text: "Invite your team and work together."),
  ]
  public var action = "Continue"

  public init() {}
}

/// The main changes after an update: three at most, each with one short line. Show it once per version, in a sheet.
public struct LiteWhatsNewBlock: View {
  let content: LiteWhatsNewContent
  let onContinue: () -> Void

  public init(content: LiteWhatsNewContent = LiteWhatsNewContent(), onContinue: @escaping () -> Void) {
    self.content = content
    self.onContinue = onContinue
  }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s6) {
        Text(content.title)
          .font(.largeTitle.weight(.bold))
          .foregroundStyle(LiteTokens.Color.fg)
          .multilineTextAlignment(.center)
          .frame(maxWidth: .infinity)
          .accessibilityAddTraits(.isHeader)
        ForEach(content.changes, content: row)
      }
      .padding(LiteTokens.Space.s8)
      .padding(.top, LiteTokens.Space.s6)
    }
    .safeAreaInset(edge: .bottom) {
      Button(content.action, action: onContinue)
        .buttonStyle(.lite(.filled, fullWidth: true))
        .padding(LiteTokens.Space.s6)
        .background(LiteTokens.Color.bg)
    }
    .background(LiteTokens.Color.bg)
  }

  private func row(_ change: LiteChange) -> some View {
    HStack(alignment: .top, spacing: LiteTokens.Space.s4) {
      Image(systemName: change.systemImage)
        .foregroundStyle(LiteTokens.Color.link)
        .frame(width: LiteTokens.Space.s10, height: LiteTokens.Space.s10)
        .background(LiteTokens.Color.primarySubtle, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
        .accessibilityHidden(true)
      VStack(alignment: .leading, spacing: 2) {
        Text(change.title).font(.headline).foregroundStyle(LiteTokens.Color.fg)
        Text(change.text).font(.subheadline).foregroundStyle(LiteTokens.Color.fgMuted)
      }
    }
    .accessibilityElement(children: .combine)
  }
}
#endif
