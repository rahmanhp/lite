import LiteDS
import LiteDSComponents
import SwiftUI

/// The answer to a ``LiteApprovalRequest``.
public enum LiteApprovalAnswer: Hashable, Sendable {
  case once, always, denied
}

/// Something an agent asks before it acts, in ``LiteApprovalsInboxBlock``. `preview` is the exact content it wants to use.
public struct LiteApprovalRequest: Identifiable {
  public var id: String
  public var agent: String
  public var time: String
  public var title: String
  public var details: String
  public var preview: String
  public var allowsAlways: Bool

  public init(
    id: String,
    agent: String,
    time: String,
    title: String,
    details: String,
    preview: String,
    allowsAlways: Bool = true
  ) {
    self.id = id
    self.agent = agent
    self.time = time
    self.title = title
    self.details = details
    self.preview = preview
    self.allowsAlways = allowsAlways
  }
}

/// The words of ``LiteApprovalsInboxBlock``. The defaults are an example: replace them with your own.
public struct LiteApprovalsInboxContent {
  public var title = "Waiting for your yes"
  public var lead = "Agents stop here before they do something that others will see or that costs money."
  public var views = "Requests"
  public var waiting: (_ count: Int) -> String = { "Waiting (\($0))" }
  public var answered: (_ count: Int) -> String = { "Answered (\($0))" }
  public var empty = "Nothing waits for you"
  public var emptyText = "Agents go on with their work and ask here when they need you."
  public var none = "Your answers will be listed here."
  public var results: [LiteApprovalAnswer: String] = [
    .once: "Allowed once, just now",
    .always: "Allowed from now on",
    .denied: "Not allowed. The agent was told.",
  ]
  public var requests = [
    LiteApprovalRequest(
      id: "email",
      agent: "Inbox helper",
      time: "2 minutes ago",
      title: "Send this email to Bima Surya?",
      details: "It cannot be taken back after sending.",
      preview: "Hi Bima, the final price list is attached. Could you check it before 15:00? Thank you, Ana"
    ),
    LiteApprovalRequest(
      id: "pay",
      agent: "Bookkeeper",
      time: "20 minutes ago",
      title: "Pay invoice 1042?",
      details: "Rp4.200.000 to Studio Biru, from the main account.",
      preview: "Matches order 318 from 2 December. Due tomorrow.",
      allowsAlways: false
    ),
    LiteApprovalRequest(
      id: "delete",
      agent: "Customer list",
      time: "Yesterday",
      title: "Merge 12 double contacts?",
      details: "You can undo it for 30 days.",
      preview: "Same email address, different spelling of the name. The newest entry stays."
    ),
  ]

  public init() {
    #if os(macOS)
    title = "Waiting for Your Yes"
    #endif
  }
}

/// Everything agents ask before they act, in one place: who asks, what happens, and the exact content they want to send.
public struct LiteApprovalsInboxBlock: View {
  @State private var showsAnswered = false
  let answers: [String: LiteApprovalAnswer]
  let content: LiteApprovalsInboxContent
  let onAnswer: (_ requestID: String, _ answer: LiteApprovalAnswer) -> Void

  /// - Parameter answers: the answers so far, by the id of the request.
  public init(
    answers: [String: LiteApprovalAnswer],
    content: LiteApprovalsInboxContent = LiteApprovalsInboxContent(),
    onAnswer: @escaping (_ requestID: String, _ answer: LiteApprovalAnswer) -> Void
  ) {
    self.answers = answers
    self.content = content
    self.onAnswer = onAnswer
  }

  public var body: some View {
    let answered = content.requests.filter { answers[$0.id] != nil }
    let waiting = content.requests.filter { answers[$0.id] == nil }
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s5) {
        Text(content.lead).foregroundStyle(LiteTokens.Color.fgMuted)
        Picker(content.views, selection: $showsAnswered) {
          Text(content.waiting(waiting.count)).tag(false)
          Text(content.answered(answered.count)).tag(true)
        }
        .labelsHidden()
        .litePicker(.segmented)
        ForEach(showsAnswered ? answered : waiting, content: row)
        if showsAnswered, answered.isEmpty {
          Text(content.none).foregroundStyle(LiteTokens.Color.fgMuted)
        } else if !showsAnswered, waiting.isEmpty {
          allDone
        }
      }
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: 640)
      .frame(maxWidth: .infinity)
    }
    .foregroundStyle(LiteTokens.Color.fg)
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  private func row(_ request: LiteApprovalRequest) -> some View {
    let answer = answers[request.id]
    return VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
      HStack {
        Text(request.agent).font(.callout.weight(.medium))
        Spacer()
        Text(request.time).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      Text(request.preview)
        .font(.callout)
        .textSelection(.enabled)
        .padding(LiteTokens.Space.s4)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(LiteTokens.Color.muted, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.lg, style: .continuous))
      LiteApproval(
        request.title,
        details: request.details,
        status: answer == nil ? .waiting : answer == .denied ? .denied : .approved,
        result: answer.flatMap { content.results[$0] },
        allowsAlways: request.allowsAlways,
        onAllow: { onAnswer(request.id, $0 == .always ? .always : .once) },
        onDeny: { onAnswer(request.id, .denied) }
      )
    }
  }

  private var allDone: some View {
    VStack(spacing: LiteTokens.Space.s2) {
      StateIcon(systemImage: "checkmark.circle", color: LiteTokens.Color.success, background: LiteTokens.Color.successSubtle)
      Text(content.empty).font(.headline)
      Text(content.emptyText).foregroundStyle(LiteTokens.Color.fgMuted).multilineTextAlignment(.center)
    }
    .padding(.vertical, LiteTokens.Space.s10)
    .frame(maxWidth: .infinity)
    .accessibilityElement(children: .combine)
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

private struct StateIcon: View {
  let systemImage: String
  var color = LiteTokens.Color.link
  var background = LiteTokens.Color.primarySubtle

  var body: some View {
    Image(systemName: systemImage)
      .font(.title.weight(.medium))
      .foregroundStyle(color)
      .frame(width: LiteTokens.Space.s16, height: LiteTokens.Space.s16)
      .background(background, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.xl, style: .continuous))
      .accessibilityHidden(true)
  }
}
