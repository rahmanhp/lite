import LiteDS
import SwiftUI

public enum LiteDiffView: Sendable {
  /// Removed and added lines under each other. For phones.
  case oneColumn
  /// Before on the left and after on the right, where there is room.
  case sideBySide
}

public enum LiteDiffStatus: Sendable {
  case waiting
  case accepted
  case rejected
}

extension DiffLine {
  func background(on empty: Color = .clear) -> Color {
    switch kind {
    case .add: return LiteTokens.Color.successSubtle
    case .remove: return LiteTokens.Color.dangerSubtle
    case .same: return empty
    }
  }

  /// The text with the changed part darker.
  var marked: AttributedString {
    var result = AttributedString(text.isEmpty ? " " : text)
    guard let mark, !mark.isEmpty else { return result }
    let from = result.index(result.startIndex, offsetByCharacters: mark.lowerBound)
    let to = result.index(from, offsetByCharacters: mark.count)
    result[from..<to].backgroundColor = (kind == .add ? LiteTokens.Color.success : LiteTokens.Color.danger).opacity(0.2)
    return result
  }

  func spoken(_ labels: LiteAgentLabels) -> String {
    switch kind {
    case .add: return "\(labels.added): \(text)"
    case .remove: return "\(labels.removed): \(text)"
    case .same: return text
    }
  }
}

private struct Divide: View {
  var body: some View { Rectangle().fill(LiteTokens.Color.line).frame(height: LiteTokens.Border.default) }
}

private struct LineNumber: View {
  let number: Int?
  var color = LiteTokens.Color.fgMuted

  var body: some View {
    Text(number.map(String.init) ?? "")
      .font(ChatMetrics.codeSmall)
      .foregroundStyle(color)
      .lineLimit(1)
      .frame(width: LiteTokens.Space.s8, alignment: .trailing)
      .padding(.trailing, LiteTokens.Space.s1)
      .accessibilityHidden(true)
  }
}

/// What changed in a file. It compares two texts line by line and marks the changed part of a line; long stretches without
/// changes are folded.
public struct LiteDiffViewer: View {
  @Environment(\.liteAgentLabels) private var labels
  @State private var open: Set<Int> = []
  let name: String
  let lines: [DiffLine]
  let parts: [DiffPart]
  let view: LiteDiffView
  let onViewChange: ((LiteDiffView) -> Void)?
  let status: LiteDiffStatus?
  let onAccept: () -> Void
  let onReject: () -> Void

  /// - Parameters:
  ///   - name: path of the file.
  ///   - onViewChange: shows the switch between the two views.
  ///   - context: lines without changes that stay visible around a change.
  ///   - status: shows Accept and Reject while it waits. After an answer, the last line says which one.
  public init(
    _ name: String,
    before: String,
    after: String,
    view: LiteDiffView = .oneColumn,
    onViewChange: ((LiteDiffView) -> Void)? = nil,
    context: Int = 3,
    status: LiteDiffStatus? = nil,
    onAccept: @escaping () -> Void = {},
    onReject: @escaping () -> Void = {}
  ) {
    self.name = name
    lines = diffLines(before, after)
    parts = foldLines(lines, context: context)
    self.view = view
    self.onViewChange = onViewChange
    self.status = status
    self.onAccept = onAccept
    self.onReject = onReject
  }

  public var body: some View {
    let added = lines.filter { $0.kind == .add }.count
    let removed = lines.filter { $0.kind == .remove }.count
    VStack(spacing: 0) {
      header(added: added, removed: removed)
      Divide()
      if added + removed == 0 {
        Text(labels.noChanges).font(.body).foregroundStyle(LiteTokens.Color.fgMuted).padding(LiteTokens.Space.s6)
      } else {
        ForEach(parts, id: \.from) { part in
          if part.isHidden, !open.contains(part.from) {
            Button { open.insert(part.from) } label: {
              Text(labels.hiddenLines(part.lines.count))
                .font(ChatMetrics.caption)
                .foregroundStyle(LiteTokens.Color.fgMuted)
                .frame(maxWidth: .infinity, minHeight: LiteTokens.Platform.sizeTarget)
                .background(LiteTokens.Color.surface)
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
          } else if view == .sideBySide {
            ForEach(Array(pairLines(part.lines).enumerated()), id: \.offset) { _, pair in
              HStack(spacing: 0) {
                half(pair.left, number: pair.left?.old)
                Rectangle().fill(LiteTokens.Color.line).frame(width: LiteTokens.Border.default)
                half(pair.right, number: pair.right?.new)
              }
              .fixedSize(horizontal: false, vertical: true)
            }
          } else {
            ForEach(Array(part.lines.enumerated()), id: \.offset) { _, line in row(line) }
          }
        }
      }
      if let status { answer(status) }
    }
    // As one picture, or every line gets the round corners of the card.
    .compositingGroup()
    .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
    .chatCard()
    .accessibilityElement(children: .contain)
    .onChange(of: status) { status in
      if status == .accepted { announce(labels.accepted) }
      if status == .rejected { announce(labels.rejected) }
    }
  }

  private func header(added: Int, removed: Int) -> some View {
    HStack(spacing: LiteTokens.Space.s2) {
      Image(systemName: "doc.text").foregroundStyle(LiteTokens.Color.fgMuted).accessibilityHidden(true)
      Text(name)
        .font(ChatMetrics.code)
        .foregroundStyle(LiteTokens.Color.fg)
        .lineLimit(1)
        .truncationMode(.head)
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityAddTraits(.isHeader)
      HStack(spacing: 6) {
        Text("+\(added)").foregroundStyle(LiteTokens.Color.success)
        Text("−\(removed)").foregroundStyle(LiteTokens.Color.danger)
      }
      .font(ChatMetrics.code)
      .fixedSize()
      .accessibilityElement(children: .ignore)
      .accessibilityLabel("\(labels.linesAdded(added)), \(labels.linesRemoved(removed))")
      if let onViewChange {
        let isSplit = view == .sideBySide
        ChatIconButton(
          isSplit ? labels.oneColumn : labels.sideBySide,
          systemImage: isSplit ? "rectangle.split.1x2" : "rectangle.split.2x1"
        ) { onViewChange(isSplit ? .oneColumn : .sideBySide) }
      }
    }
    .padding(.leading, LiteTokens.Space.s3)
    .padding(.trailing, onViewChange == nil ? LiteTokens.Space.s3 : LiteTokens.Space.s1)
    .frame(minHeight: LiteTokens.Platform.sizeTarget)
    .background(LiteTokens.Color.surface)
  }

  private func row(_ line: DiffLine) -> some View {
    HStack(alignment: .firstTextBaseline, spacing: 0) {
      LineNumber(number: line.new ?? line.old)
      Text(line.kind == .add ? "+" : line.kind == .remove ? "−" : " ")
        .font(ChatMetrics.code)
        .foregroundStyle(line.kind == .add ? LiteTokens.Color.success : LiteTokens.Color.danger)
        .frame(width: LiteTokens.Space.s5)
      code(line).padding(.trailing, LiteTokens.Space.s3)
    }
    .padding(.vertical, 1)
    .background(line.background())
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(line.spoken(labels))
  }

  private func half(_ line: DiffLine?, number: Int?) -> some View {
    HStack(alignment: .firstTextBaseline, spacing: 0) {
      LineNumber(number: number)
      if let line { code(line).padding(.horizontal, LiteTokens.Space.s2) }
    }
    .padding(.vertical, 1)
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    .background(line?.background() ?? LiteTokens.Color.surface)
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(line?.spoken(labels) ?? "")
    .accessibilityHidden(line == nil)
  }

  private func code(_ line: DiffLine) -> some View {
    Text(line.marked)
      .font(ChatMetrics.code)
      .foregroundStyle(LiteTokens.Color.fg)
      .textSelection(.enabled)
      .frame(maxWidth: .infinity, alignment: .leading)
  }

  private func answer(_ status: LiteDiffStatus) -> some View {
    VStack(spacing: 0) {
      Divide()
      HStack(spacing: LiteTokens.Space.s2) {
        Spacer(minLength: 0)
        switch status {
        case .waiting:
          Button(labels.reject, action: onReject).buttonStyle(.lite(.bordered))
          Button(labels.accept, action: onAccept).buttonStyle(.lite)
        case .accepted: Label(labels.accepted, systemImage: "checkmark").foregroundStyle(LiteTokens.Color.success)
        case .rejected: Text(labels.rejected).foregroundStyle(LiteTokens.Color.fgMuted)
        }
      }
      .font(ChatMetrics.caption.weight(.medium))
      .frame(minHeight: LiteTokens.Platform.sizeTarget)
      .padding(.horizontal, LiteTokens.Space.s3)
      .padding(.vertical, LiteTokens.Space.s1)
    }
  }
}

/// One command of a ``LiteTerminal``.
public struct LiteTerminalEntry: Identifiable, Sendable, Hashable {
  public let id: String
  public var command: String
  /// What the command printed. Colors written as ANSI codes are shown with Lite colors.
  public var output: String
  /// 0 when it worked. Nil while the command runs.
  public var exitCode: Int?

  public init(id: String, command: String, output: String = "", exitCode: Int? = nil) {
    self.id = id
    self.command = command
    self.output = output
    self.exitCode = exitCode
  }
}

/// Where the text of the terminal is inside its scroll view.
private struct ScrollSpot: PreferenceKey, Equatable {
  var bottom: CGFloat = 0
  var height: CGFloat = 0

  static let defaultValue = ScrollSpot()
  static func reduce(value: inout ScrollSpot, nextValue: () -> ScrollSpot) {
    // Views without a place report the default, which must not win.
    let next = nextValue()
    if next.height > 0 { value = next }
  }
}

/// The commands an agent runs and what they print. It follows new lines while the end is in view, and stays where the reader
/// is after scrolling up. A cursor blinks while the last command runs.
public struct LiteTerminal: View {
  @Environment(\.liteAgentLabels) private var labels
  @State private var isFollowing = true
  @State private var height: CGFloat?
  let entries: [LiteTerminalEntry]
  let title: String?
  let prompt: String
  private let maxHeight: CGFloat = 320

  /// - Parameter title: text of the header, such as the folder.
  public init(_ entries: [LiteTerminalEntry], title: String? = nil, prompt: String = "$") {
    self.entries = entries
    self.title = title
    self.prompt = prompt
  }

  var text: String {
    entries.map { entry in
      let output = plainText(entry.output).trimmingCharacters(in: .newlines)
      return "\(prompt) \(entry.command)" + (output.isEmpty ? "" : "\n\(output)")
    }
    .joined(separator: "\n")
  }

  private var isRunning: Bool { entries.last.map { $0.exitCode == nil } ?? false }

  public var body: some View {
    VStack(spacing: 0) {
      HStack(spacing: LiteTokens.Space.s2) {
        Image(systemName: "terminal").foregroundStyle(LiteTokens.Color.fgMuted).accessibilityHidden(true)
        Text(title ?? labels.terminal)
          .font(ChatMetrics.caption.weight(.medium))
          .foregroundStyle(LiteTokens.Color.fg)
          .lineLimit(1)
          .frame(maxWidth: .infinity, alignment: .leading)
          .accessibilityAddTraits(.isHeader)
        if let last = entries.last {
          StatusMark(status: last.exitCode.map { $0 == 0 ? .done : .error } ?? .running, size: 16)
          Text(state(last)).font(ChatMetrics.caption).foregroundStyle(LiteTokens.Color.fgMuted).fixedSize()
        }
        CopyButton(text: text)
      }
      .padding(.leading, LiteTokens.Space.s3)
      Divide()
      ScrollViewReader { scroll in
        ScrollView {
          output
            .background(GeometryReader { room in
              let frame = room.frame(in: .named("terminal"))
              Color.clear.preference(key: ScrollSpot.self, value: ScrollSpot(bottom: frame.maxY, height: frame.height))
            })
            .id("output")
        }
        .coordinateSpace(name: "terminal")
        .frame(height: min(height ?? maxHeight, maxHeight))
        .onPreferenceChange(ScrollSpot.self) { spot in
          guard spot.height > 0 else { return }
          if spot.height == height {
            // Only a scroll changes the place and not the height.
            isFollowing = spot.bottom <= min(spot.height, maxHeight) + LiteTokens.Space.s6
          } else {
            height = spot.height
            if isFollowing { DispatchQueue.main.async { scroll.scrollTo("output", anchor: .bottom) } }
          }
        }
      }
    }
    .background(LiteTokens.Color.surface)
    // As one picture, or every line gets the round corners of the card.
    .compositingGroup()
    .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
    .chatCard()
    .accessibilityElement(children: .contain)
    .onChange(of: entries.last?.exitCode) { _ in if let last = entries.last { announce(state(last)) } }
  }

  private func state(_ entry: LiteTerminalEntry) -> String { entry.exitCode.map(labels.finished) ?? labels.running }

  private var output: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      ForEach(entries) { entry in
        VStack(alignment: .leading, spacing: 2) {
          Text("\(Text(prompt).foregroundColor(LiteTokens.Color.link)) \(Text(entry.command).fontWeight(.medium))")
          if !entry.output.isEmpty { Text(Self.colored(entry.output.trimmingCharacters(in: .newlines))) }
        }
        .accessibilityElement(children: .combine)
      }
      if isRunning { Cursor() }
    }
    .font(ChatMetrics.code)
    .foregroundStyle(LiteTokens.Color.fg)
    .textSelection(.enabled)
    .frame(maxWidth: .infinity, alignment: .leading)
    .padding(LiteTokens.Space.s4)
  }

  /// Text with ANSI codes in Lite colors: colors, bold and dim. Every other code is dropped.
  static func colored(_ text: String) -> AttributedString {
    var result = AttributedString()
    for part in ansiParts(text) {
      var piece = AttributedString(part.text)
      piece.foregroundColor = part.isDim ? LiteTokens.Color.fgMuted : color(part.color)
      if part.isBold { piece.inlinePresentationIntent = .stronglyEmphasized }
      result += piece
    }
    return result
  }

  private static func color(_ code: Int) -> Color? {
    switch code {
    case 31: return LiteTokens.Color.danger
    case 32: return LiteTokens.Color.success
    case 33: return LiteTokens.Color.warning
    case 34, 35: return LiteTokens.Color.link
    case 36: return LiteTokens.Color.info
    case 90: return LiteTokens.Color.fgMuted
    default: return nil
    }
  }
}

private struct Cursor: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion

  var body: some View {
    TimelineView(.periodic(from: .now, by: 0.5)) { time in
      Rectangle()
        .fill(LiteTokens.Color.fg)
        .frame(width: LiteTokens.Space.s2, height: LiteTokens.Space.s4)
        .opacity(reduceMotion || Int(time.date.timeIntervalSinceReferenceDate * 2) % 2 == 0 ? 1 : 0)
    }
    .accessibilityHidden(true)
  }
}

/// The code around the place that failed, for a ``LiteStackTrace``.
public struct LiteStackExcerpt: Sendable, Hashable {
  public var code: String
  /// Number of the first line.
  public var start: Int
  /// The line that failed.
  public var line: Int

  public init(_ code: String, start: Int, line: Int) {
    self.code = code
    self.start = start
    self.line = line
  }
}

/// Calls that follow each other and are all from libraries, or all from the app.
struct FrameGroup {
  let from: Int
  let frames: [LiteStackFrame]
  let isLibrary: Bool

  static func groups(_ frames: [LiteStackFrame], isLibrary: (LiteStackFrame) -> Bool) -> [FrameGroup] {
    var groups: [FrameGroup] = []
    for (i, frame) in frames.enumerated() {
      let library = isLibrary(frame)
      if let last = groups.last, last.isLibrary == library {
        groups[groups.count - 1] = FrameGroup(from: last.from, frames: last.frames + [frame], isLibrary: library)
      } else {
        groups.append(FrameGroup(from: i, frames: [frame], isLibrary: library))
      }
    }
    return groups
  }
}

/// An error people can act on: its name and message, the code that failed, then the calls that led to it. Calls inside
/// libraries are folded, so your own files stand out.
public struct LiteStackTrace: View {
  @Environment(\.liteAgentLabels) private var labels
  @State private var open: Set<Int> = []
  @State private var width: CGFloat = 0
  let stack: String
  let error: StackError
  let excerpt: LiteStackExcerpt?
  let onOpen: ((LiteStackFrame) -> Void)?
  let isLibrary: (LiteStackFrame) -> Bool

  /// - Parameters:
  ///   - stack: the message of the error and its `callStackSymbols`, or the `stack` of a JavaScript error.
  ///   - onOpen: makes the calls in your own code buttons, for opening them in an editor.
  ///   - isLibrary: which calls are folded. Swift, the frameworks of Apple and packages from npm when left out.
  public init(
    _ stack: String,
    excerpt: LiteStackExcerpt? = nil,
    onOpen: ((LiteStackFrame) -> Void)? = nil,
    isLibrary: @escaping (LiteStackFrame) -> Bool = { $0.isFromLibrary }
  ) {
    self.stack = stack
    error = parseStack(stack)
    self.excerpt = excerpt
    self.onOpen = onOpen
    self.isLibrary = isLibrary
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      HStack(alignment: .top, spacing: LiteTokens.Space.s3) {
        IconTile(systemImage: "exclamationmark.circle", background: LiteTokens.Color.dangerSubtle, color: LiteTokens.Color.danger)
        VStack(alignment: .leading, spacing: 2) {
          Text(error.name).font(ChatMetrics.caption.weight(.medium)).foregroundStyle(LiteTokens.Color.danger)
          if !error.message.isEmpty {
            Text(error.message).font(.headline).foregroundStyle(LiteTokens.Color.fg).textSelection(.enabled)
          }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.isHeader)
        CopyButton(text: stack)
      }
      .padding(.leading, ChatMetrics.cardPadding)
      .padding(.trailing, LiteTokens.Space.s1)
      .padding(.vertical, LiteTokens.Space.s3)
      if let excerpt { code(excerpt) }
      if !error.frames.isEmpty {
        Divide()
        VStack(alignment: .leading, spacing: 0) {
          ForEach(FrameGroup.groups(error.frames, isLibrary: isLibrary), id: \.from) { group in
            if group.isLibrary { library(group) } else { frames(group, onOpen: onOpen) }
          }
        }
        .padding(.vertical, LiteTokens.Space.s1)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(labels.calls)
      }
    }
    // As one picture, or every line gets the round corners of the card.
    .compositingGroup()
    .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
    .chatCard()
    .accessibilityElement(children: .contain)
  }

  private func code(_ excerpt: LiteStackExcerpt) -> some View {
    VStack(spacing: 0) {
      Divide()
      ScrollView(.horizontal) {
        VStack(alignment: .leading, spacing: 0) {
          ForEach(Array(excerpt.code.components(separatedBy: "\n").enumerated()), id: \.offset) { i, text in
            let hasFailed = excerpt.start + i == excerpt.line
            HStack(spacing: 0) {
              LineNumber(number: excerpt.start + i, color: hasFailed ? LiteTokens.Color.danger : LiteTokens.Color.fgMuted)
              Text(text.isEmpty ? " " : text)
                .font(ChatMetrics.code)
                .foregroundStyle(LiteTokens.Color.fg)
                .fixedSize()
                .padding(.horizontal, LiteTokens.Space.s2)
            }
            .padding(.vertical, 1)
            .frame(minWidth: width, maxWidth: .infinity, alignment: .leading)
            .background(hasFailed ? LiteTokens.Color.dangerSubtle : .clear)
          }
        }
        .fixedSize(horizontal: true, vertical: false)
        .padding(.vertical, LiteTokens.Space.s2)
      }
      .background(LiteTokens.Color.surface)
      .background(GeometryReader { room in
        Color.clear.onAppear { width = room.size.width }.onChange(of: room.size.width) { width = $0 }
      })
    }
  }

  @ViewBuilder
  private func library(_ group: FrameGroup) -> some View {
    let isOpen = open.contains(group.from)
    Disclosure(isOpen: Binding(get: { isOpen }, set: { _ in open.formSymmetricDifference([group.from]) })) {
      HStack(spacing: LiteTokens.Space.s1) {
        Text(labels.libraryCalls(group.frames.count)).font(ChatMetrics.caption).foregroundStyle(LiteTokens.Color.fgMuted)
        Chevron(isOpen: isOpen)
        Spacer(minLength: 0)
      }
      .padding(.horizontal, ChatMetrics.cardPadding)
      .frame(minHeight: LiteTokens.Platform.sizeTarget)
    }
    if isOpen { frames(group, onOpen: nil).transition(.opacity) }
  }

  private func frames(_ group: FrameGroup, onOpen: ((LiteStackFrame) -> Void)?) -> some View {
    ForEach(Array(group.frames.enumerated()), id: \.offset) { _, frame in
      if let onOpen {
        Button { onOpen(frame) } label: { row(frame, group.isLibrary, isLink: true).contentShape(Rectangle()) }.buttonStyle(.plain)
      } else {
        row(frame, group.isLibrary, isLink: false)
      }
    }
  }

  private func row(_ frame: LiteStackFrame, _ isLibrary: Bool, isLink: Bool) -> some View {
    VStack(alignment: .leading, spacing: 2) {
      Text(frame.name ?? labels.anonymous)
        .font(isLibrary ? ChatMetrics.code : ChatMetrics.code.weight(.medium))
        .foregroundStyle(isLibrary ? LiteTokens.Color.fgMuted : LiteTokens.Color.fg)
      Text(frame.place).font(ChatMetrics.codeSmall).foregroundStyle(isLink ? LiteTokens.Color.link : LiteTokens.Color.fgMuted)
    }
    .multilineTextAlignment(.leading)
    .frame(maxWidth: .infinity, minHeight: isLink ? LiteTokens.Platform.sizeTarget : nil, alignment: .leading)
    .padding(.horizontal, ChatMetrics.cardPadding)
    .padding(.vertical, LiteTokens.Space.s1)
    .accessibilityElement(children: .combine)
  }
}

public enum LiteTestStatus: CaseIterable, Sendable {
  case passed
  case failed
  case skipped
  case running

  var work: LiteWorkStatus {
    switch self {
    case .passed: return .done
    case .failed: return .error
    case .skipped: return .skipped
    case .running: return .running
    }
  }

  var color: Color {
    switch self {
    case .passed: return LiteTokens.Color.success
    case .failed: return LiteTokens.Color.danger
    case .skipped: return LiteTokens.Color.fgSubtle
    case .running: return LiteTokens.Color.lineStrong
    }
  }

  func title(_ labels: LiteAgentLabels) -> String {
    switch self {
    case .passed: return labels.passed
    case .failed: return labels.failed
    case .skipped: return labels.skipped
    case .running: return labels.running
    }
  }
}

/// One test of a ``LiteTestSuite``.
public struct LiteTestCase: Identifiable, Sendable, Hashable {
  public let id: String
  public var name: String
  public var status: LiteTestStatus
  /// How long it took.
  public var seconds: TimeInterval?
  /// What went wrong. The first failed test opens by itself.
  public var error: String?

  public init(id: String, name: String, status: LiteTestStatus, seconds: TimeInterval? = nil, error: String? = nil) {
    self.id = id
    self.name = name
    self.status = status
    self.seconds = seconds
    self.error = error
  }
}

/// The tests of one file.
public struct LiteTestSuite: Sendable, Hashable {
  public var name: String
  public var tests: [LiteTestCase]

  public init(_ name: String, tests: [LiteTestCase]) {
    self.name = name
    self.tests = tests
  }
}

/// How a test run went: one sentence, a bar with the share of each result, and the tests by file. Failed tests open to their
/// error. The filters only show up for results that exist.
public struct LiteTestResults: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteAgentLabels) private var labels
  @State private var chosen: LiteTestStatus?
  @State private var toggled: Set<String> = []
  let suites: [LiteTestSuite]
  let onRerun: (() -> Void)?

  /// - Parameter onRerun: shows the button after a failed run.
  public init(_ suites: [LiteTestSuite], onRerun: (() -> Void)? = nil) {
    self.suites = suites
    self.onRerun = onRerun
  }

  private var tests: [LiteTestCase] { suites.flatMap(\.tests) }

  private var counts: [(status: LiteTestStatus, count: Int)] {
    LiteTestStatus.allCases.map { status in (status: status, count: tests.filter { $0.status == status }.count) }
      .filter { $0.count > 0 }
  }

  private func count(_ status: LiteTestStatus) -> Int { counts.first { $0.status == status }?.count ?? 0 }

  /// A filter without tests, after a new run, falls back to all.
  private var filter: LiteTestStatus? { chosen.flatMap { count($0) > 0 ? $0 : nil } }

  private var summary: String { labels.testSummary(count(.failed), count(.running), tests.count) }

  public var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
        HStack(spacing: LiteTokens.Space.s3) {
          StatusMark(status: count(.running) > 0 ? .running : count(.failed) > 0 ? .error : .done, size: LiteTokens.Space.s6)
          Text(summary)
            .font(.headline)
            .foregroundStyle(LiteTokens.Color.fg)
            .frame(maxWidth: .infinity, alignment: .leading)
            .accessibilityAddTraits(.isHeader)
          let time = tests.compactMap(\.seconds).reduce(0, +)
          if time > 0 { Text(formatDuration(time)).font(ChatMetrics.caption).foregroundStyle(LiteTokens.Color.fgMuted) }
        }
        bar
        if counts.count > 1 { filters }
        if let onRerun, count(.failed) > 0, count(.running) == 0 {
          Button(labels.runFailedAgain, action: onRerun).buttonStyle(.lite(.bordered))
        }
      }
      .padding(ChatMetrics.cardPadding)
      ForEach(suites, id: \.name) { suite in
        let shown = suite.tests.filter { filter == nil || $0.status == filter }
        if !shown.isEmpty {
          Divide()
          Text(suite.name)
            .font(ChatMetrics.codeSmall)
            .foregroundStyle(LiteTokens.Color.fgMuted)
            .padding(.horizontal, ChatMetrics.cardPadding)
            .padding(.top, LiteTokens.Space.s3)
            .padding(.bottom, LiteTokens.Space.s1)
            .accessibilityAddTraits(.isHeader)
          ForEach(shown) { row($0) }
          Color.clear.frame(height: LiteTokens.Space.s2)
        }
      }
    }
    .chatCard()
    .accessibilityElement(children: .contain)
    .onChange(of: summary) { announce($0) }
  }

  private var bar: some View {
    GeometryReader { room in
      let gap = LiteTokens.Border.strong
      let free = room.size.width - gap * CGFloat(max(counts.count - 1, 0))
      HStack(spacing: gap) {
        ForEach(counts, id: \.status) { item in
          item.status.color.frame(width: max(0, free * CGFloat(item.count) / CGFloat(max(tests.count, 1))))
        }
      }
      .animation(reduceMotion ? nil : .easeOut(duration: LiteTokens.Platform.motionSlower), value: counts.map(\.count))
    }
    .frame(height: 6)
    .clipShape(Capsule())
    .accessibilityHidden(true)
  }

  private var filters: some View {
    FlowLayout {
      chip("\(labels.all) \(tests.count)", nil)
      ForEach(counts, id: \.status) { chip("\($0.status.title(labels)) \($0.count)", $0.status) }
    }
  }

  private func chip(_ title: String, _ status: LiteTestStatus?) -> some View {
    let isOn = filter == status
    return Button { chosen = status } label: {
      Text(title)
        .font(ChatMetrics.caption.weight(.medium))
        .foregroundStyle(isOn ? LiteTokens.Color.link : LiteTokens.Color.fgMuted)
        .padding(.horizontal, LiteTokens.Space.s3)
        .padding(.vertical, 6)
        .background(isOn ? LiteTokens.Color.primarySubtle : .clear, in: Capsule())
        .overlay(Capsule().strokeBorder(isOn ? .clear : LiteTokens.Color.lineStrong, lineWidth: LiteTokens.Border.default))
        .contentShape(Capsule())
    }
    .buttonStyle(.plain)
    .accessibilityAddTraits(isOn ? .isSelected : [])
  }

  @ViewBuilder
  private func row(_ test: LiteTestCase) -> some View {
    // The first failed test starts open, all others closed.
    let isFirst = test.id == tests.first { $0.status == .failed }?.id
    let isOpen = isFirst != toggled.contains(test.id)
    let state = test.status.title(labels)
    if let error = test.error {
      Disclosure(isOpen: Binding(get: { isOpen }, set: { _ in toggled.formSymmetricDifference([test.id]) }), state: state) {
        summary(test, isOpen: isOpen).frame(minHeight: LiteTokens.Platform.sizeTarget)
      }
      if isOpen {
        Text(error)
          .font(ChatMetrics.code)
          .foregroundStyle(LiteTokens.Color.fg)
          .textSelection(.enabled)
          .frame(maxWidth: .infinity, alignment: .leading)
          .padding(.horizontal, LiteTokens.Space.s3)
          .padding(.vertical, LiteTokens.Space.s2)
          .background(LiteTokens.Color.dangerSubtle, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
          .padding(.leading, ChatMetrics.cardPadding + ChatMetrics.status + LiteTokens.Space.s3)
          .padding(.trailing, ChatMetrics.cardPadding)
          .padding(.bottom, LiteTokens.Space.s2)
          .transition(.opacity)
      }
    } else {
      summary(test, isOpen: nil).accessibilityElement(children: .combine).accessibilityValue(state)
    }
  }

  private func summary(_ test: LiteTestCase, isOpen: Bool?) -> some View {
    HStack(spacing: LiteTokens.Space.s3) {
      StatusMark(status: test.status.work)
      Text(test.name)
        .font(.body)
        .foregroundStyle(LiteTokens.Color.fg)
        .multilineTextAlignment(.leading)
        .frame(maxWidth: .infinity, alignment: .leading)
      if let seconds = test.seconds {
        Text(formatDuration(seconds)).font(ChatMetrics.caption).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      if let isOpen { Chevron(isOpen: isOpen) }
    }
    .padding(.horizontal, ChatMetrics.cardPadding)
    .padding(.vertical, LiteTokens.Space.s1)
  }
}
