#if os(iOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One page of ``LiteWelcomeStepsBlock``.
public struct LiteWelcomeStep {
  public var systemImage: String
  public var title: String
  public var text: String

  public init(systemImage: String, title: String, text: String) {
    self.systemImage = systemImage
    self.title = title
    self.text = text
  }
}

/// The words of ``LiteWelcomeStepsBlock``. The defaults are an example: replace them with your own.
public struct LiteWelcomeStepsContent {
  public var steps = [
    LiteWelcomeStep(
      systemImage: "square.stack.3d.up",
      title: "Everything in one place",
      text: "Notes, tasks and files stay in sync on all your devices."
    ),
    LiteWelcomeStep(systemImage: "magnifyingglass", title: "Find it fast", text: "Search reads titles, text and tags."),
    LiteWelcomeStep(systemImage: "person.2", title: "Work together", text: "Share a project and edit at the same time."),
  ]
  public var skip = "Skip"
  public var next = "Continue"
  public var start = "Get started"

  public init() {}
}

/// Up to three pages that people swipe through or skip, before they start.
public struct LiteWelcomeStepsBlock: View {
  @State private var current = 0
  let content: LiteWelcomeStepsContent
  let onFinish: () -> Void

  /// - Parameter onFinish: called after the last page, and when people skip.
  public init(content: LiteWelcomeStepsContent = LiteWelcomeStepsContent(), onFinish: @escaping () -> Void) {
    self.content = content
    self.onFinish = onFinish
  }

  private var isLast: Bool { current == content.steps.count - 1 }

  public var body: some View {
    VStack(spacing: 0) {
      Button(content.skip, action: onFinish)
        .buttonStyle(.lite(.plain))
        .frame(maxWidth: .infinity, alignment: .trailing)
      TabView(selection: $current) {
        ForEach(content.steps.indices, id: \.self) { index in
          page(content.steps[index]).tag(index)
        }
      }
      .litePages()
      Button(isLast ? content.start : content.next) {
        if isLast { onFinish() } else { withAnimation { current += 1 } }
      }
      .buttonStyle(.lite(.filled, fullWidth: true))
    }
    .padding(LiteTokens.Space.s4)
    .background(LiteTokens.Color.bg)
  }

  private func page(_ step: LiteWelcomeStep) -> some View {
    VStack(spacing: LiteTokens.Space.s4) {
      Image(systemName: step.systemImage)
        .font(.system(size: 56))
        .foregroundStyle(LiteTokens.Color.link)
        .frame(width: 160, height: 160)
        .background(LiteTokens.Color.primarySubtle, in: RoundedRectangle(cornerRadius: 40, style: .continuous))
        .accessibilityHidden(true)
      Text(step.title).font(.title2.weight(.semibold)).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
      Text(step.text).foregroundStyle(LiteTokens.Color.fgMuted)
    }
    .multilineTextAlignment(.center)
    .padding(.horizontal, LiteTokens.Space.s4)
  }
}
#endif
