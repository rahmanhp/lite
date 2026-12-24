#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteEmptyStateBlock``. The defaults are an example: replace them with your own.
public struct LiteEmptyStateContent {
  public var title = "Projects"
  public var systemImage = "plus"
  public var heading = "No projects yet"
  public var text = "Create a project to keep your notes and files in one place."
  public var action = "New Project"

  public init() {}
}

/// What a window shows before it has anything in it, with the first step to take. Offer one clear action, not several.
public struct LiteEmptyStateBlock: View {
  let content: LiteEmptyStateContent
  let onAction: () -> Void

  public init(content: LiteEmptyStateContent = LiteEmptyStateContent(), onAction: @escaping () -> Void) {
    self.content = content
    self.onAction = onAction
  }

  public var body: some View {
    VStack(spacing: LiteTokens.Space.s3) {
      Image(systemName: content.systemImage)
        .font(.title2)
        .foregroundStyle(LiteTokens.Color.fgMuted)
        .frame(width: LiteTokens.Space.s12, height: LiteTokens.Space.s12)
        .background(LiteTokens.Color.muted, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.lg, style: .continuous))
        .accessibilityHidden(true)
      Text(content.heading).font(.title2).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
      Text(content.text).foregroundStyle(LiteTokens.Color.fgMuted)
      Button(content.action, action: onAction).buttonStyle(.lite(.bordered))
    }
    .multilineTextAlignment(.center)
    .padding(LiteTokens.Space.s6)
    .frame(maxWidth: .infinity, maxHeight: .infinity)
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
  }
}
#endif
