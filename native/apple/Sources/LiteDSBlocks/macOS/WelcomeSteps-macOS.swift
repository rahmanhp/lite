#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One reason to start in ``LiteWelcomeStepsBlock``.
public struct LiteWelcomeStep: Identifiable {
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

/// The words of ``LiteWelcomeStepsBlock``. The defaults are an example: replace them with your own.
public struct LiteWelcomeStepsContent {
  public var title = "Welcome to Lite"
  public var steps = [
    LiteWelcomeStep(systemImage: "square.and.pencil", title: "Write anywhere", text: "Your notes stay in sync on every device."),
    LiteWelcomeStep(systemImage: "magnifyingglass", title: "Find it fast", text: "Search reads titles, text and tags."),
    LiteWelcomeStep(systemImage: "person.2.fill", title: "Work together", text: "Share a folder and edit at the same time."),
  ]
  public var next = "Continue"

  public init() {}
}

/// What people can do with the app, on one window: a Mac has room for all of it at once.
public struct LiteWelcomeStepsBlock: View {
  let content: LiteWelcomeStepsContent
  let onContinue: () -> Void

  public init(content: LiteWelcomeStepsContent = LiteWelcomeStepsContent(), onContinue: @escaping () -> Void) {
    self.content = content
    self.onContinue = onContinue
  }

  public var body: some View {
    VStack(spacing: LiteTokens.Space.s6) {
      Text(content.title).font(.largeTitle.weight(.semibold)).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        ForEach(content.steps, content: row)
      }
      Spacer(minLength: 0)
      Button(content.next, action: onContinue).buttonStyle(.lite).controlSize(.large).keyboardShortcut(.defaultAction)
    }
    .padding(LiteTokens.Space.s8)
    .frame(maxWidth: .infinity)
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
  }

  private func row(_ step: LiteWelcomeStep) -> some View {
    HStack(spacing: LiteTokens.Space.s3) {
      Image(systemName: step.systemImage)
        .foregroundStyle(LiteTokens.Color.link)
        .frame(width: LiteTokens.Space.s8, height: LiteTokens.Space.s8)
        .background(LiteTokens.Color.primarySubtle, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
        .accessibilityHidden(true)
      VStack(alignment: .leading, spacing: 2) {
        Text(step.title).font(.headline).foregroundStyle(LiteTokens.Color.fg)
        Text(step.text).foregroundStyle(LiteTokens.Color.fgMuted)
      }
    }
    .accessibilityElement(children: .combine)
  }
}
#endif
