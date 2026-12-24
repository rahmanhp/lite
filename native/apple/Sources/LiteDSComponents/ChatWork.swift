import LiteDS
import SwiftUI

private struct Chevron: View {
  let isOpen: Bool

  var body: some View {
    Image(systemName: "chevron.down")
      .font(.system(size: LiteTokens.Platform.iconInline * 0.75, weight: .semibold))
      .foregroundStyle(LiteTokens.Color.fgMuted)
      .rotationEffect(.degrees(isOpen ? 180 : 0))
      .accessibilityHidden(true)
  }
}

public enum LiteReasoningStatus: Sendable {
  case thinking
  case done
}

/// What the assistant thinks before it replies. The steps close by themselves when it is done, unless people opened them.
public struct LiteReasoning<Content: View>: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteChatLabels) private var labels
  @State private var isOpen: Bool
  @State private var isChosen = false
  let status: LiteReasoningStatus
  let seconds: Int?
  let content: Content

  /// - Parameters:
  ///   - seconds: how long it took, for the label once it is done.
  ///   - content: a clear summary of the thinking, one `Text` per step.
  public init(
    _ status: LiteReasoningStatus,
    seconds: Int? = nil,
    initiallyOpen: Bool = false,
    @ViewBuilder content: () -> Content
  ) {
    self.status = status
    self.seconds = seconds
    self.content = content()
    _isOpen = State(initialValue: initiallyOpen)
  }

  private var title: String {
    if status == .thinking { return labels.thinking }
    return seconds.map { labels.thoughtFor($0) } ?? labels.thought
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
      Button {
        isChosen = true
        withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) { isOpen.toggle() }
      } label: {
        HStack(spacing: LiteTokens.Space.s2) {
          if status == .thinking {
            Working()
          } else {
            Image(systemName: "brain").font(.system(size: LiteTokens.Platform.iconInline)).accessibilityHidden(true)
          }
          Text(title).font(.body)
          Chevron(isOpen: isOpen)
        }
        .foregroundStyle(LiteTokens.Color.fgMuted)
        .frame(minHeight: LiteTokens.Platform.sizeTarget)
        .contentShape(Rectangle())
      }
      .buttonStyle(.plain)
      .accessibilityLabel(title)
      .accessibilityValue(isOpen ? labels.expanded : labels.collapsed)
      if isOpen {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s2) { content }
          .font(ChatMetrics.reasoning)
          .foregroundStyle(LiteTokens.Color.fgMuted)
          .padding(.leading, LiteTokens.Space.s4)
          .overlay(alignment: .leading) { Rectangle().fill(LiteTokens.Color.line).frame(width: LiteTokens.Border.strong) }
          .transition(.opacity)
      }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .onChange(of: status) { status in
      guard status == .done else { return }
      announce(title)
      if !isChosen { withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) { isOpen = false } }
    }
  }
}

public enum LiteToolCallStatus: Sendable {
  case running
  case done
  case error
}

/// One thing the assistant does with a tool.
public struct LiteToolCall: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteChatLabels) private var labels
  @State private var isOpen: Bool
  let name: String
  let status: LiteToolCallStatus
  let details: String?
  let input: String?
  let output: String?
  let onRetry: (() -> Void)?

  /// - Parameters:
  ///   - name: what it does in plain words, such as "Search files".
  ///   - details: what it is doing, what came out, or what went wrong.
  ///   - input: the exact data, for people who want to check it. Opens under the name, with `output`.
  ///   - onRetry: shows Try again after an error.
  public init(
    _ name: String,
    status: LiteToolCallStatus = .running,
    details: String? = nil,
    input: String? = nil,
    output: String? = nil,
    initiallyOpen: Bool = false,
    onRetry: (() -> Void)? = nil
  ) {
    self.name = name
    self.status = status
    self.details = details
    self.input = input
    self.output = output
    self.onRetry = onRetry
    _isOpen = State(initialValue: initiallyOpen)
  }

  private var hasMore: Bool { input != nil || output != nil }

  public var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      HStack(spacing: LiteTokens.Space.s2) {
        if hasMore {
          Button {
            withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) { isOpen.toggle() }
          } label: {
            HStack(spacing: LiteTokens.Space.s2) {
              summary
              if status != .error || onRetry == nil { Chevron(isOpen: isOpen) }
            }
            .contentShape(Rectangle())
          }
          .buttonStyle(.plain)
          .accessibilityValue(isOpen ? labels.expanded : labels.collapsed)
        } else {
          summary.accessibilityElement(children: .combine)
        }
        if status == .error, let onRetry { Button(labels.retry, action: onRetry).buttonStyle(.lite(.bordered)) }
      }
      if hasMore && isOpen {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
          if let input { data(labels.input, input) }
          if let output { data(labels.output, output) }
        }
        .padding(.top, LiteTokens.Space.s3)
        .transition(.opacity)
      }
    }
    .padding(LiteTokens.Space.s3)
    .chatCard()
    .onChange(of: status) { _ in announce([name, details].compactMap { $0 }.joined(separator: ", ")) }
  }

  private var summary: some View {
    HStack(spacing: LiteTokens.Space.s3) {
      switch status {
      case .running: IconTile(systemImage: nil)
      case .done: IconTile(systemImage: "wrench.and.screwdriver")
      case .error:
        IconTile(systemImage: "exclamationmark.circle", background: LiteTokens.Color.dangerSubtle, color: LiteTokens.Color.danger)
      }
      NameAndDetails(name: name, details: details, detailsColor: status == .error ? LiteTokens.Color.danger : LiteTokens.Color.fgMuted)
        .frame(maxWidth: .infinity, alignment: .leading)
    }
  }

  private func data(_ title: String, _ text: String) -> some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
      Text(title).font(ChatMetrics.caption).foregroundStyle(LiteTokens.Color.fgMuted)
      ScrollView(.horizontal, showsIndicators: false) {
        Text(text)
          .font(ChatMetrics.reasoning.monospaced())
          .foregroundStyle(LiteTokens.Color.fg)
          .textSelection(.enabled)
          .padding(.horizontal, 10)
          .padding(.vertical, LiteTokens.Space.s2)
      }
      .frame(maxWidth: .infinity, alignment: .leading)
      .background(LiteTokens.Color.surface, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
    }
  }
}

extension ChatMetrics {
  #if os(macOS)
  static let reasoning = Font.callout
  #else
  static let reasoning = Font.subheadline
  #endif
}

public enum LiteApprovalStatus: Sendable {
  /// The assistant stops until there is an answer.
  case waiting
  case approved
  case denied
}

public enum LiteApprovalScope: Sendable {
  case once
  case always
}

/// Asks for a yes before the assistant does something that matters. The buttons go away once `status` has the answer.
public struct LiteApproval: View {
  @Environment(\.liteChatLabels) private var labels
  let title: String
  let details: String?
  let status: LiteApprovalStatus
  let result: String?
  let allowsAlways: Bool
  let onAllow: (LiteApprovalScope) -> Void
  let onDeny: () -> Void

  /// - Parameters:
  ///   - title: the action as a short question, such as "Send this email?".
  ///   - details: who or what it touches, and if it can be undone.
  ///   - result: what was chosen, such as "Allowed once, at 9:41".
  ///   - allowsAlways: false for actions that need a yes every time, such as a payment.
  public init(
    _ title: String,
    details: String? = nil,
    status: LiteApprovalStatus = .waiting,
    result: String? = nil,
    allowsAlways: Bool = true,
    onAllow: @escaping (LiteApprovalScope) -> Void,
    onDeny: @escaping () -> Void
  ) {
    self.title = title
    self.details = details
    self.status = status
    self.result = result
    self.allowsAlways = allowsAlways
    self.onAllow = onAllow
    self.onDeny = onDeny
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: ChatMetrics.cardPadding) {
      HStack(alignment: status == .waiting ? .top : .center, spacing: LiteTokens.Space.s3) {
        switch status {
        case .waiting:
          IconTile(systemImage: "checkmark.shield", background: LiteTokens.Color.warningSubtle, color: LiteTokens.Color.warning)
          NameAndDetails(name: title, details: details)
        case .approved:
          IconTile(systemImage: "checkmark", background: LiteTokens.Color.successSubtle, color: LiteTokens.Color.success)
          NameAndDetails(name: title, details: result ?? labels.allowed)
        case .denied:
          IconTile(systemImage: "xmark")
          NameAndDetails(name: title, details: result ?? labels.notAllowed)
        }
      }
      .accessibilityElement(children: .combine)
      if status == .waiting { buttons }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .padding(ChatMetrics.cardPadding)
    .chatCard()
    .accessibilityElement(children: .contain)
    .onAppear {
      if status == .waiting { announce([title, details].compactMap { $0 }.joined(separator: ", ")) }
    }
  }

  @ViewBuilder
  private var buttons: some View {
    #if os(macOS)
    HStack(spacing: LiteTokens.Space.s2) {
      Spacer()
      Button(labels.doNotAllow, action: onDeny).buttonStyle(.lite(.bordered))
      if allowsAlways { Button(labels.alwaysAllow) { onAllow(.always) }.buttonStyle(.lite(.bordered)) }
      Button(labels.allowOnce) { onAllow(.once) }.buttonStyle(.lite)
    }
    #else
    VStack(spacing: LiteTokens.Space.s2) {
      Button(labels.allowOnce) { onAllow(.once) }.buttonStyle(.lite(.filled, fullWidth: true))
      if allowsAlways { Button(labels.alwaysAllow) { onAllow(.always) }.buttonStyle(.lite(.bordered, fullWidth: true)) }
      Button(labels.doNotAllow, action: onDeny).buttonStyle(.lite(.plain, fullWidth: true))
    }
    #endif
  }
}

/// A question from the assistant with ready answers. After the answer only the question and what was chosen stay.
public struct LiteClarifyingQuestion: View {
  @Environment(\.liteChatLabels) private var labels
  @State private var chosen: Set<Int> = []
  @State private var sent: [String]?
  let question: String
  let answers: [String]
  let allowsMultiple: Bool
  let answered: [String]?
  let onSend: ([String]) -> Void
  let onSkip: (() -> Void)?

  /// - Parameters:
  ///   - answers: two to four, with the one you recommend first.
  ///   - answered: the answers of a question that was answered before; empty when it was skipped.
  ///   - onSkip: shows Skip, which lets the assistant choose.
  public init(
    _ question: String,
    answers: [String],
    allowsMultiple: Bool = false,
    answered: [String]? = nil,
    onSend: @escaping ([String]) -> Void,
    onSkip: (() -> Void)? = nil
  ) {
    self.question = question
    self.answers = answers
    self.allowsMultiple = allowsMultiple
    self.answered = answered
    self.onSend = onSend
    self.onSkip = onSkip
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      Text(question).font(.headline).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
      if let result = answered ?? sent {
        HStack(spacing: LiteTokens.Space.s2) {
          if !result.isEmpty {
            Image(systemName: "checkmark").foregroundStyle(LiteTokens.Color.success).accessibilityHidden(true)
          }
          Text(result.isEmpty ? labels.skipped : result.joined(separator: ", ")).foregroundStyle(LiteTokens.Color.fgMuted)
        }
        .font(.body)
      } else {
        VStack(spacing: LiteTokens.Space.s2) {
          ForEach(answers.indices, id: \.self) { answer($0) }
        }
        HStack {
          if let onSkip {
            Button(labels.skip) {
              sent = []
              onSkip()
            }
            .buttonStyle(.lite(.plain))
          }
          Spacer()
          Button(labels.send) {
            let picked = Self.picked(chosen, from: answers)
            sent = picked
            onSend(picked)
          }
          .buttonStyle(.lite)
          .disabled(chosen.isEmpty)
        }
      }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .padding(ChatMetrics.cardPadding)
    .chatCard()
    .accessibilityElement(children: .contain)
  }

  /// In the order of the answers, not of the taps.
  static func picked(_ chosen: Set<Int>, from answers: [String]) -> [String] {
    chosen.sorted().map { answers[$0] }
  }

  private func answer(_ index: Int) -> some View {
    let isOn = chosen.contains(index)
    let shape = RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusControl, style: .continuous)
    return Button {
      if allowsMultiple {
        chosen.formSymmetricDifference([index])
      } else {
        chosen = [index]
      }
    } label: {
      HStack(spacing: LiteTokens.Space.s2) {
        Text(answers[index]).font(.body).foregroundStyle(LiteTokens.Color.fg).multilineTextAlignment(.leading)
        Spacer(minLength: 0)
        if isOn { Image(systemName: "checkmark").foregroundStyle(LiteTokens.Color.link).accessibilityHidden(true) }
      }
      .padding(.horizontal, LiteTokens.Space.s3)
      .padding(.vertical, LiteTokens.Space.s2)
      .frame(minHeight: LiteTokens.Platform.sizeTarget)
      .background(isOn ? LiteTokens.Color.primarySubtle : LiteTokens.Color.bg, in: shape)
      .overlay(shape.strokeBorder(isOn ? LiteTokens.Color.link : LiteTokens.Color.line, lineWidth: LiteTokens.Border.default))
      .contentShape(shape)
    }
    .buttonStyle(.plain)
    .accessibilityAddTraits(isOn ? .isSelected : [])
  }
}
