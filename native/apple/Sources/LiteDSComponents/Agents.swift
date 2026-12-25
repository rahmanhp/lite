import LiteDS
import SwiftUI

/// The state of one piece of work an agent does.
public enum LiteWorkStatus: Sendable {
  /// Has not started.
  case pending
  case running
  /// Stopped until people answer.
  case waiting
  case done
  case error
  case skipped
}

/// The words the components for AI agents and media say by themselves. Change the ones you need once, on the view around them,
/// for another language or tone: `.liteAgentLabels(labels)`. Words they share with the chat, such as Copy and Try again, come
/// from ``LiteChatLabels``.
public struct LiteAgentLabels: Sendable {
  public var pending = "Not started"
  public var running = "Working"
  public var waiting = "Needs you"
  public var done = "Done"
  public var failed = "Failed"
  public var skipped = "Skipped"
  public var idle = "Idle"
  public var stopped = "Stopped"
  public var start = "Start"
  public var editPlan = "Edit plan"
  public var writingPlan = "Writing the plan"
  public var planReady = "The plan is ready"
  public var planApproved = "Plan approved"
  public var tasks = "Tasks"
  public var tasksDone: @Sendable (_ done: Int, _ total: Int) -> String = { "\($0) of \($1) tasks done" }
  public var restore = "Restore"
  public var restoreQuestion = "Go back to this point?"
  public var goBack = "Go back"
  public var cancel = "Cancel"
  public var restored = "Restored"
  public var queue = "Up next"
  public var queued: @Sendable (_ count: Int) -> String = { $0 == 1 ? "1 message waiting" : "\($0) messages waiting" }
  public var moveUp = "Move up"
  public var moveDown = "Move down"
  public var moved: @Sendable (_ place: Int, _ count: Int) -> String = { "Moved to \($0) of \($1)" }
  public var sendNow = "Send now"
  public var edit = "Edit"
  public var remove = "Remove"
  public var tools = "Tools"
  public var agents = "Agents"
  public var run = "Run timeline"
  public var model = "Model"
  public var tool = "Tool"
  public var agent = "Agent"
  public var wait = "Waiting for you"
  public var total = "Total"
  public var preview = "Preview"
  public var code = "Code"
  public var writing = "Writing"
  public var download = "Download"
  public var fullScreen = "Full screen"
  public var exitFullScreen = "Exit full screen"
  public var close = "Close"
  public var linesAdded: @Sendable (_ count: Int) -> String = { $0 == 1 ? "1 line added" : "\($0) lines added" }
  public var linesRemoved: @Sendable (_ count: Int) -> String = { $0 == 1 ? "1 line removed" : "\($0) lines removed" }
  public var added = "Added"
  public var removed = "Removed"
  public var hiddenLines: @Sendable (_ count: Int) -> String = {
    $0 == 1 ? "Show 1 line without changes" : "Show \($0) lines without changes"
  }
  public var oneColumn = "Show in one column"
  public var sideBySide = "Show side by side"
  public var accept = "Accept"
  public var reject = "Reject"
  public var accepted = "Accepted"
  public var rejected = "Rejected"
  public var noChanges = "No changes"
  public var terminal = "Terminal"
  public var finished: @Sendable (_ exitCode: Int) -> String = { $0 == 0 ? "Finished" : "Stopped with exit code \($0)" }
  public var calls = "Where it happened"
  public var libraryCalls: @Sendable (_ count: Int) -> String = { $0 == 1 ? "1 library call" : "\($0) library calls" }
  public var anonymous = "anonymous"
  public var all = "All"
  public var passed = "Passed"
  public var runFailedAgain = "Run failed tests again"
  public var testSummary: @Sendable (_ failed: Int, _ running: Int, _ total: Int) -> String = { failed, running, total in
    if running > 0 { return "Running, \(total - running) of \(total) done" }
    if failed > 0 { return "\(failed) of \(total) tests failed" }
    return total == 1 ? "1 test passed" : "All \(total) tests passed"
  }
  public var back = "Back"
  public var forward = "Forward"
  public var reload = "Reload"
  public var address = "Address"
  public var openInBrowser = "Open in the browser"
  public var desktop = "Desktop"
  public var tablet = "Tablet"
  public var phone = "Phone"
  public var loading = "Loading the page"
  public var pageFailed = "The page did not load"
  public var pageFailedHint = "Check that it is running, then reload."
  public var startTalking = "Start talking"
  public var cancelRecording = "Cancel recording"
  public var finishRecording = "Finish recording"
  public var listening = "Listening"
  public var writingDown = "Writing down what you said"
  public var microphoneOff = "The microphone is off. Allow it in Settings."
  public var ready = "Ready"
  public var thinking = "Thinking"
  public var speaking = "Speaking"
  public var transcript = "Transcript"
  public var backToNow = "Back to now"
  public var playFrom: @Sendable (_ time: String) -> String = { "Play from \($0)" }
  public var inQueue = "Waiting"
  public var creating: @Sendable (_ percent: Int?) -> String = { percent in percent.map { "Creating \($0)%" } ?? "Creating" }
  public var imagesReady: @Sendable (_ count: Int) -> String = { $0 == 1 ? "The image is ready" : "\($0) images are ready" }
  public var imageFailed = "This image could not be made"
  public var chooseImage: @Sendable (_ name: String) -> String = { "Choose \($0)" }
  public var downloadImage: @Sendable (_ name: String) -> String = { "Download \($0)" }
  public var workflow = "Workflow"
  public var leadsTo: @Sendable (_ names: [String]) -> String = { "leads to \($0.joined(separator: " and "))" }
  public var zoomIn = "Zoom in"
  public var zoomOut = "Zoom out"
  public var showEverything = "Show everything"

  /// The English words.
  public init() {}

  func text(for status: LiteWorkStatus) -> String {
    switch status {
    case .pending: return pending
    case .running: return running
    case .waiting: return waiting
    case .done: return done
    case .error: return failed
    case .skipped: return skipped
    }
  }
}

private struct LiteAgentLabelsKey: EnvironmentKey {
  static let defaultValue = LiteAgentLabels()
}

extension EnvironmentValues {
  var liteAgentLabels: LiteAgentLabels {
    get { self[LiteAgentLabelsKey.self] }
    set { self[LiteAgentLabelsKey.self] = newValue }
  }
}

extension View {
  /// Your own words for the components for AI agents and media inside this view.
  public func liteAgentLabels(_ labels: LiteAgentLabels) -> some View {
    environment(\.liteAgentLabels, labels)
  }
}

// MARK: - Pieces the components for AI agents share

extension ChatMetrics {
  #if os(macOS)
  static let code = Font.system(size: 12, design: .monospaced)
  static let codeSmall = Font.system(size: 11, design: .monospaced)
  static let status: CGFloat = 18
  #else
  static let code = Font.footnote.monospaced()
  static let codeSmall = Font.caption.monospaced()
  static let status: CGFloat = 22
  #endif
}

/// Turns a view around and around, or keeps it still with Reduce Motion.
private struct Turning: ViewModifier {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @State private var isTurned = false
  let seconds: Double

  func body(content: Content) -> some View {
    content
      .rotationEffect(.degrees(isTurned ? 360 : 0))
      .animation(reduceMotion ? nil : .linear(duration: seconds).repeatForever(autoreverses: false), value: isTurned)
      .onAppear { if !reduceMotion { isTurned = true } }
  }
}

/// Fades a view out and in, for things that wait.
private struct Pulsing: ViewModifier {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @State private var isLight = false

  func body(content: Content) -> some View {
    content
      .opacity(isLight ? 0.4 : 1)
      .animation(reduceMotion ? nil : .easeInOut(duration: LiteTokens.Platform.motionLoop / 2).repeatForever(), value: isLight)
      .onAppear { if !reduceMotion { isLight = true } }
  }
}

extension View {
  func turning(seconds: Double = LiteTokens.Platform.motionLoop) -> some View { modifier(Turning(seconds: seconds)) }
  func pulsing() -> some View { modifier(Pulsing()) }
}

/// The round mark of a task, a step or an agent: a dashed ring that has not started, an arc that turns while it runs, then a
/// check, a cross, a dash or a hand. The words for it belong to the row.
struct StatusMark: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  let status: LiteWorkStatus
  var size = ChatMetrics.status

  var body: some View {
    ZStack {
      switch status {
      case .pending:
        Circle()
          .strokeBorder(style: StrokeStyle(lineWidth: 1.5, lineCap: .round, dash: [size * 0.13, size * 0.2]))
          .foregroundStyle(LiteTokens.Color.fgMuted)
      case .running:
        Circle().strokeBorder(LiteTokens.Color.line, lineWidth: 2)
        Circle()
          .inset(by: 1)
          .trim(from: 0, to: 0.25)
          .stroke(LiteTokens.Color.link, style: StrokeStyle(lineWidth: 2, lineCap: .round))
          .turning(seconds: 1)
      case .waiting: mark("hand.raised.fill", LiteTokens.Color.warning, LiteTokens.Color.warningSubtle)
      case .done: mark("checkmark", LiteTokens.Color.success, LiteTokens.Color.successSubtle)
      case .error: mark("xmark", LiteTokens.Color.danger, LiteTokens.Color.dangerSubtle)
      case .skipped: mark("minus", LiteTokens.Color.fgMuted, LiteTokens.Color.muted)
      }
    }
    .frame(width: size, height: size)
    .animation(reduceMotion ? nil : LiteTokens.Spring.gentle, value: status)
    .accessibilityHidden(true)
  }

  private func mark(_ systemImage: String, _ color: Color, _ background: Color) -> some View {
    Image(systemName: systemImage)
      .font(.system(size: size * 0.5, weight: .semibold))
      .foregroundStyle(color)
      .frame(width: size, height: size)
      .background(background, in: Circle())
      .transition(.scale(scale: 0.4).combined(with: .opacity))
  }
}

/// Copies a text and shows a check for two seconds.
struct CopyButton: View {
  @Environment(\.liteChatLabels) private var labels
  @State private var isCopied = false
  let text: String

  var body: some View {
    ChatIconButton(
      isCopied ? labels.copied : labels.copy,
      systemImage: isCopied ? "checkmark" : "doc.on.doc",
      color: isCopied ? LiteTokens.Color.success : LiteTokens.Color.fgMuted
    ) {
      copyToClipboard(text)
      isCopied = true
    }
    .task(id: isCopied) {
      guard isCopied else { return }
      try? await Task.sleep(nanoseconds: 2_000_000_000)
      if !Task.isCancelled { isCopied = false }
    }
  }
}

/// A header that opens and closes what is under it.
struct Disclosure<Label: View>: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteChatLabels) private var labels
  @Binding var isOpen: Bool
  /// Said before Expanded or Collapsed.
  var state: String?
  @ViewBuilder let label: Label

  var body: some View {
    Button {
      withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) { isOpen.toggle() }
    } label: {
      label.contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .accessibilityValue([state, isOpen ? labels.expanded : labels.collapsed].compactMap { $0 }.joined(separator: ", "))
  }
}

private struct ContentHeight: PreferenceKey {
  static let defaultValue: CGFloat = 0
  static func reduce(value: inout CGFloat, nextValue: () -> CGFloat) { value = max(value, nextValue()) }
}

/// As high as its content, up to `maxHeight`; then it scrolls.
struct HugScroll<Content: View>: View {
  @State private var height: CGFloat?
  let maxHeight: CGFloat
  @ViewBuilder let content: Content

  var body: some View {
    ScrollView {
      content.background(GeometryReader { Color.clear.preference(key: ContentHeight.self, value: $0.size.height) })
    }
    .frame(height: min(height ?? maxHeight, maxHeight))
    .onPreferenceChange(ContentHeight.self) { height = $0 }
  }
}
