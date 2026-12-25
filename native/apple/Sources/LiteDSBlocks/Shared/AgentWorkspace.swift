import LiteDS
import LiteDSComponents
import SwiftUI

/// A version of the page in ``LiteAgentWorkspaceBlock``. Replace it with what your agent makes.
public struct LitePageDraft {
  public var title: String
  public var date: String
  public var text: String

  public init(title: String, date: String, text: String) {
    self.title = title
    self.date = date
    self.text = text
  }
}

/// The words of ``LiteAgentWorkspaceBlock``. The defaults are an example: replace them with your own.
public struct LiteAgentWorkspaceContent {
  public var title = "Agent workspace"
  public var view = "View"
  public var work = "Work"
  public var result = "Result"
  public var turns = [
    LiteChatTurn(id: "ask", text: "Make a page for our open day on 16 January.", isFromUser: true),
    LiteChatTurn(id: "answer", text: "The page is ready to look at."),
  ]
  public var tasks = [
    LiteTask(id: "read", title: "Read the notes", status: .done),
    LiteTask(id: "write", title: "Write the page", status: .done),
    LiteTask(id: "check", title: "Check it on a phone", status: .done),
    LiteTask(id: "publish", title: "Put it online", status: .waiting),
  ]
  public var publish = "Put this page online?"
  public var publishDetails = "Anyone with the link can see it."
  public var online = "The page is online"
  public var kept = "The page stays private"
  public var change = "Ask for a change"
  public var pageTitle = "Open day page"
  public var pageType = "Web page"
  public var versions = [
    LitePageDraft(
      title: "Come and see the studio",
      date: "16 January, 10:00 to 16:00",
      text: "Meet the team, try the tools and take a print home."
    ),
    LitePageDraft(
      title: "An open day for everyone",
      date: "16 January, 10:00 to 16:00",
      text: "Meet the team, try the tools and take a print home. Children are welcome."
    ),
  ]

  public init() {
    #if os(macOS)
    title = "Agent Workspace"
    #endif
  }
}

/// An agent at work: the conversation with its tasks, and what it makes. A narrow screen switches between the two, a wide one
/// shows both.
public struct LiteAgentWorkspaceBlock: View {
  @State private var draft = ""
  @Binding var version: Int
  @State private var showsResult: Bool
  let turns: [LiteChatTurn]
  let tasks: [LiteTask]
  let publish: LiteApprovalStatus
  let versions: Int
  let isWriting: Bool
  let content: LiteAgentWorkspaceContent
  let onPublish: (_ isAllowed: Bool) -> Void
  let onSend: (_ text: String) -> Void
  let onStop: () -> Void

  /// - Parameters:
  ///   - turns: the conversation. The tasks follow the first turn, the question to publish follows the second.
  ///   - publish: whether the page may go online. `onPublish` gets the answer.
  ///   - versions: how many versions there are so far.
  ///   - isWriting: the agent works on the page: Send becomes Stop.
  public init(
    turns: [LiteChatTurn],
    tasks: [LiteTask],
    publish: LiteApprovalStatus,
    version: Binding<Int>,
    versions: Int,
    isWriting: Bool = false,
    showsResult: Bool = false,
    content: LiteAgentWorkspaceContent = LiteAgentWorkspaceContent(),
    onPublish: @escaping (_ isAllowed: Bool) -> Void,
    onSend: @escaping (_ text: String) -> Void,
    onStop: @escaping () -> Void
  ) {
    self.turns = turns
    self.tasks = tasks
    self.publish = publish
    _version = version
    self.versions = versions
    self.isWriting = isWriting
    _showsResult = State(initialValue: showsResult)
    self.content = content
    self.onPublish = onPublish
    self.onSend = onSend
    self.onStop = onStop
  }

  public var body: some View {
    GeometryReader { space in
      if space.size.width >= 640 {
        HStack(spacing: 0) {
          work.frame(width: space.size.width >= 900 ? 360 : 300)
          Divider().overlay(LiteTokens.Color.line)
          result
        }
      } else {
        VStack(spacing: 0) {
          Picker(content.view, selection: $showsResult) {
            Text(content.work).tag(false)
            Text(content.result).tag(true)
          }
          .labelsHidden()
          .litePicker(.segmented)
          .padding(.horizontal, LiteTokens.Space.s4)
          .padding(.vertical, LiteTokens.Space.s2)
          if showsResult { result } else { work }
        }
      }
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  private var work: some View {
    VStack(spacing: 0) {
      LiteConversation(turns, isQuestion: \.isFromUser) { turn in
        VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
          LiteMessage(turn.text, from: turn.isFromUser ? .user : .assistant)
          if turn.id == turns.first?.id { LiteTaskList(tasks) }
          if turn.id == turns.dropFirst().first?.id { question }
        }
      }
      LitePromptInput(
        text: $draft,
        placeholder: content.change,
        isWriting: isWriting,
        onSend: {
          onSend(draft.trimmingCharacters(in: .whitespacesAndNewlines))
          draft = ""
        },
        onStop: onStop
      )
      .padding(LiteTokens.Space.s3)
    }
  }

  private var question: some View {
    LiteApproval(
      content.publish,
      details: content.publishDetails,
      status: publish,
      result: publish == .waiting ? nil : publish == .approved ? content.online : content.kept,
      allowsAlways: false,
      onAllow: { _ in onPublish(true) },
      onDeny: { onPublish(false) }
    )
  }

  private var result: some View {
    let page = content.versions[version]
    return LiteArtifactPanel(
      content.pageTitle,
      details: content.pageType,
      systemImage: "globe",
      code: "<main>\n  <p>\(page.date)</p>\n  <h1>\(page.title)</h1>\n  <p>\(page.text)</p>\n</main>",
      isWriting: isWriting,
      version: $version,
      versions: versions
    ) {
      VStack(spacing: LiteTokens.Space.s3) {
        StatusPill(text: page.date, color: LiteTokens.Color.link, background: LiteTokens.Color.primarySubtle)
        Text(page.title).font(.title.weight(.semibold))
        Text(page.text).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      .multilineTextAlignment(.center)
      .padding(.horizontal, LiteTokens.Space.s6)
      .padding(.vertical, LiteTokens.Space.s12)
      .frame(maxWidth: .infinity)
    }
    .padding(LiteTokens.Space.s3)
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
