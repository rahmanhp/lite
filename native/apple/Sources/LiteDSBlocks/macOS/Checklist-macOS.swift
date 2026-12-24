#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One step of ``LiteChecklistBlock``.
public struct LiteChecklistStep: Identifiable {
  public var id: String
  public var title: String
  public var text: String
  public var isDone: Bool

  public init(id: String, title: String, text: String, isDone: Bool = false) {
    self.id = id
    self.title = title
    self.text = text
    self.isDone = isDone
  }
}

/// The words of ``LiteChecklistBlock``. The defaults are an example: replace them with your own.
public struct LiteChecklistContent {
  public var title = "Finish setting up"
  public var steps = [
    LiteChecklistStep(id: "account", title: "Create your account", text: "Name, email and password", isDone: true),
    LiteChecklistStep(id: "kit", title: "Duplicate a Figma kit", text: "Start from ready-made parts", isDone: true),
    LiteChecklistStep(id: "team", title: "Invite your team", text: "Share a link or send emails"),
    LiteChecklistStep(id: "library", title: "Publish your library", text: "Make components available to every file"),
  ]
  public var progress: (_ done: Int, _ total: Int) -> String = { "\($0) of \($1) done" }
  public var done = "Done"

  public init() {}
}

/// What is done and what is next, with progress at the top and the open steps as buttons. It is a card: put it on a home
/// screen.
public struct LiteChecklistBlock: View {
  let content: LiteChecklistContent
  let onOpen: (_ stepID: String) -> Void

  public init(content: LiteChecklistContent = LiteChecklistContent(), onOpen: @escaping (_ stepID: String) -> Void) {
    self.content = content
    self.onOpen = onOpen
  }

  public var body: some View {
    let done = content.steps.filter(\.isDone).count
    let progress = content.progress(done, content.steps.count)
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      Text(content.title).font(.title3.weight(.semibold)).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
      ProgressView(value: Double(done), total: Double(max(content.steps.count, 1)))
        .progressViewStyle(.lite)
        .accessibilityLabel(content.title)
        .accessibilityValue(progress)
      Text(progress).font(.subheadline).foregroundStyle(LiteTokens.Color.fgMuted).accessibilityHidden(true)
      ForEach(content.steps) { step in
        // An open step is a button with a line around it; a done step is only text.
        if step.isDone {
          row(step).accessibilityElement(children: .combine)
        } else {
          Button { onOpen(step.id) } label: { row(step) }.buttonStyle(.plain)
        }
      }
    }
    .padding(LiteTokens.Space.s4)
    .overlay(
      RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
        .strokeBorder(LiteTokens.Color.line, lineWidth: LiteTokens.Border.default)
    )
  }

  private func row(_ step: LiteChecklistStep) -> some View {
    HStack(spacing: LiteTokens.Space.s3) {
      Image(systemName: step.isDone ? "checkmark.circle.fill" : "circle")
        .font(.title3)
        .foregroundStyle(step.isDone ? LiteTokens.Color.success : LiteTokens.Color.fgMuted)
        .accessibilityHidden(true)
      VStack(alignment: .leading, spacing: 2) {
        Text(step.title).font(.subheadline.weight(.semibold)).foregroundStyle(LiteTokens.Color.fg)
        Text(step.isDone ? content.done : step.text).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      .multilineTextAlignment(.leading)
      Spacer(minLength: 0)
      if !step.isDone {
        Image(systemName: "chevron.right")
          .font(.footnote.weight(.semibold))
          .foregroundStyle(LiteTokens.Color.fgMuted)
          .accessibilityHidden(true)
      }
    }
    .padding(LiteTokens.Space.s3)
    .frame(minHeight: LiteTokens.Platform.sizeTarget)
    .contentShape(Rectangle())
    .overlay(
      RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous)
        .strokeBorder(step.isDone ? .clear : LiteTokens.Color.line, lineWidth: LiteTokens.Border.default)
    )
  }
}
#endif
