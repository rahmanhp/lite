#if os(iOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteNotFoundBlock``. The defaults are an example: replace them with your own.
public struct LiteNotFoundContent {
  public var title = "Project"
  public var systemImage = "questionmark"
  public var heading = "Project not available"
  public var text = "It may have been deleted, or you no longer have access to it."
  public var action = "Back to projects"

  public init() {}
}

/// For a link to something that is gone or private. Say what may have happened and offer a way back.
public struct LiteNotFoundBlock: View {
  let content: LiteNotFoundContent
  let onBack: () -> Void

  public init(content: LiteNotFoundContent = LiteNotFoundContent(), onBack: @escaping () -> Void) {
    self.content = content
    self.onBack = onBack
  }

  public var body: some View {
    VStack(spacing: LiteTokens.Space.s3) {
      Image(systemName: content.systemImage)
        .font(.title.weight(.medium))
        .foregroundStyle(LiteTokens.Color.fgMuted)
        .frame(width: 72, height: 72)
        .background(LiteTokens.Color.muted, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.xl, style: .continuous))
        .accessibilityHidden(true)
      Text(content.heading).font(.title2.weight(.semibold)).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
      Text(content.text).foregroundStyle(LiteTokens.Color.fgMuted)
      Button(content.action, action: onBack).buttonStyle(.lite(.tinted))
    }
    .multilineTextAlignment(.center)
    .padding(LiteTokens.Space.s6)
    .frame(maxWidth: .infinity, maxHeight: .infinity)
    .background(LiteTokens.Color.bg)
    .liteNavigationBar(content.title, largeTitle: false)
  }
}
#endif
