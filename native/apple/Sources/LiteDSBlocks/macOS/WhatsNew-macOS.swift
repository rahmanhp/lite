#if os(macOS)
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
  public var title = "What’s New"
  public var heading = "What’s new in Lite"
  public var changes = [
    LiteChange(systemImage: "moon.fill", title: "Dark mode", text: "Follows your system setting, day and night."),
    LiteChange(systemImage: "magnifyingglass", title: "Faster search", text: "Results appear while you type."),
    LiteChange(systemImage: "folder.fill.badge.person.crop", title: "Shared folders", text: "Invite your team and work together."),
  ]
  public var action = "Continue"

  public init() {}
}

/// The main changes after an update: three at most, each with one short line. Show it once per version.
public struct LiteWhatsNewBlock: View {
  let content: LiteWhatsNewContent
  let onContinue: () -> Void

  public init(content: LiteWhatsNewContent = LiteWhatsNewContent(), onContinue: @escaping () -> Void) {
    self.content = content
    self.onContinue = onContinue
  }

  public var body: some View {
    VStack(spacing: LiteTokens.Space.s6) {
      Text(content.heading).font(.largeTitle.weight(.semibold)).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        ForEach(content.changes, content: row)
      }
      Spacer(minLength: 0)
      Button(content.action, action: onContinue).buttonStyle(.lite).controlSize(.large).keyboardShortcut(.defaultAction)
    }
    .padding(LiteTokens.Space.s8)
    .frame(maxWidth: .infinity)
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
  }

  private func row(_ change: LiteChange) -> some View {
    HStack(spacing: LiteTokens.Space.s3) {
      Image(systemName: change.systemImage)
        .foregroundStyle(LiteTokens.Color.link)
        .frame(width: LiteTokens.Space.s8, height: LiteTokens.Space.s8)
        .background(LiteTokens.Color.primarySubtle, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
        .accessibilityHidden(true)
      VStack(alignment: .leading, spacing: 2) {
        Text(change.title).font(.headline).foregroundStyle(LiteTokens.Color.fg)
        Text(change.text).foregroundStyle(LiteTokens.Color.fgMuted)
      }
    }
    .accessibilityElement(children: .combine)
  }
}
#endif
