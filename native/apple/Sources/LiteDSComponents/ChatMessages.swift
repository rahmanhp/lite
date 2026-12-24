import LiteDS
import SwiftUI
#if canImport(UIKit)
import UIKit
#else
import AppKit
#endif

public enum LiteMessageSender: Sendable {
  case user
  case assistant
}

public enum LiteMessageStatus: Sendable {
  case done
  /// The reply is still growing.
  case writing
  /// The reply stopped, or the message was not sent. What is there stays.
  case error
}

/// One turn in a conversation: a bubble for people, plain text for the assistant.
public struct LiteMessage<Content: View, Actions: View>: View {
  @Environment(\.liteChatLabels) private var labels
  let sender: LiteMessageSender
  let status: LiteMessageStatus
  let error: String?
  let onRetry: (() -> Void)?
  let content: Content
  let actions: Actions

  /// Any content: text, code, images, a `LiteToolCall`.
  ///
  /// - Parameters:
  ///   - error: what went wrong, in one sentence.
  ///   - onRetry: shows Try again after an error.
  ///   - actions: under a finished message, such as `LiteMessageActions` and `LiteBranchSwitcher`.
  public init(
    from sender: LiteMessageSender = .assistant,
    status: LiteMessageStatus = .done,
    error: String? = nil,
    onRetry: (() -> Void)? = nil,
    @ViewBuilder content: () -> Content,
    @ViewBuilder actions: () -> Actions = { EmptyView() }
  ) {
    self.sender = sender
    self.status = status
    self.error = error
    self.onRetry = onRetry
    self.content = content()
    self.actions = actions()
  }

  public var body: some View {
    Group {
      switch sender {
      case .user: user
      case .assistant: assistant
      }
    }
    .accessibilityElement(children: .contain)
    .onChange(of: status) { status in
      if status == .error { announce(error ?? labels.retry) }
    }
  }

  private var user: some View {
    VStack(alignment: .trailing, spacing: LiteTokens.Space.s1) {
      content
        .foregroundStyle(LiteTokens.Color.fg)
        .padding(.horizontal, LiteTokens.Space.s3)
        .padding(.vertical, LiteTokens.Space.s2)
        .background(LiteTokens.Color.muted, in: RoundedRectangle(cornerRadius: ChatMetrics.bubble, style: .continuous))
        .accessibilityElement(children: .contain)
        .accessibilityLabel(labels.you)
      failure
      if status == .done { HStack(spacing: 0) { actions } }
    }
    .padding(.leading, LiteTokens.Space.s12)
    .frame(maxWidth: .infinity, alignment: .trailing)
  }

  private var assistant: some View {
    HStack(alignment: .top, spacing: LiteTokens.Space.s3) {
      Image(systemName: "sparkles")
        .font(.system(size: ChatMetrics.mark * 0.5))
        .foregroundStyle(LiteTokens.Color.link)
        .frame(width: ChatMetrics.mark, height: ChatMetrics.mark)
        .background(LiteTokens.Color.primarySubtle, in: Circle())
        .accessibilityLabel(status == .writing ? "\(labels.assistant), \(labels.writing)" : labels.assistant)
      VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
        content.foregroundStyle(LiteTokens.Color.fg)
        failure
        // The first icon, not its touch target, lines up with the text.
        if status == .done {
          HStack(spacing: 0) { actions }
            .padding(.leading, (LiteTokens.Platform.iconInline - LiteTokens.Platform.sizeTarget) / 2)
        }
      }
      .padding(.top, LiteTokens.Space.s1)
      .frame(maxWidth: .infinity, alignment: .leading)
    }
  }

  @ViewBuilder
  private var failure: some View {
    if status == .error {
      if let error { Text(error).font(ChatMetrics.caption).foregroundStyle(LiteTokens.Color.danger) }
      if let onRetry { Button(labels.retry, action: onRetry).buttonStyle(.lite(.bordered)) }
    }
  }
}

/// The text of a `LiteMessage`, with a dot at the end while it is being written.
public struct LiteMessageText: View {
  let text: AttributedString
  let writing: Bool

  public var body: some View {
    Group {
      if writing {
        Text(text) + Text(" ") + Text(Image(systemName: "circle.fill")).font(.system(size: 8)).baselineOffset(2)
      } else {
        Text(text)
      }
    }
    .font(.body)
    .textSelection(.enabled)
  }
}

extension LiteMessage where Content == LiteMessageText {
  /// A message with plain text.
  public init(
    _ text: String,
    from sender: LiteMessageSender = .assistant,
    status: LiteMessageStatus = .done,
    error: String? = nil,
    onRetry: (() -> Void)? = nil,
    @ViewBuilder actions: () -> Actions = { EmptyView() }
  ) {
    self.init(AttributedString(text), from: sender, status: status, error: error, onRetry: onRetry, actions: actions)
  }

  /// A message with links and styles, such as `AttributedString(markdown:)`.
  public init(
    _ text: AttributedString,
    from sender: LiteMessageSender = .assistant,
    status: LiteMessageStatus = .done,
    error: String? = nil,
    onRetry: (() -> Void)? = nil,
    @ViewBuilder actions: () -> Actions = { EmptyView() }
  ) {
    self.init(
      from: sender,
      status: status,
      error: error,
      onRetry: onRetry,
      content: { LiteMessageText(text: text, writing: status == .writing) },
      actions: actions
    )
  }
}

/// Three dots until the first words of a reply. Replace it with a `LiteMessage` that is `.writing`.
public struct LiteTypingIndicator: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteChatLabels) private var labels
  @State private var isUp = false
  let label: String?

  /// - Parameter label: who is typing, for VoiceOver.
  public init(_ label: String? = nil) {
    self.label = label
  }

  public var body: some View {
    HStack(spacing: 6) {
      ForEach(0..<3, id: \.self) { index in
        Circle()
          .fill(LiteTokens.Color.fgMuted)
          .frame(width: 7, height: 7)
          .opacity(isUp || reduceMotion ? 1 : 0.35)
          .animation(
            reduceMotion
              ? nil
              : .easeInOut(duration: LiteTokens.Platform.motionLoop / 3).repeatForever().delay(Double(index) * LiteTokens.Platform.motionFast),
            value: isUp
          )
      }
    }
    .padding(.horizontal, LiteTokens.Space.s4)
    .frame(height: ChatMetrics.round)
    .background(LiteTokens.Color.muted, in: RoundedRectangle(cornerRadius: ChatMetrics.bubble, style: .continuous))
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(label ?? labels.typing)
    .accessibilityAddTraits(.updatesFrequently)
    .onAppear {
      isUp = true
      announce(label ?? labels.typing)
    }
  }
}

public enum LiteMessageRating: Sendable {
  case good
  case bad
}

/// Copy, rate and try again, under a reply.
public struct LiteMessageActions: View {
  @Environment(\.liteChatLabels) private var labels
  @State private var copies = 0
  @State private var isCopied = false
  let text: String
  let rating: Binding<LiteMessageRating?>?
  let onRetry: (() -> Void)?

  /// - Parameters:
  ///   - text: what Copy puts on the clipboard.
  ///   - rating: shows the thumbs. A second tap takes the rating back.
  ///   - onRetry: shows Try again, for another version of the reply.
  public init(_ text: String, rating: Binding<LiteMessageRating?>? = nil, onRetry: (() -> Void)? = nil) {
    self.text = text
    self.rating = rating
    self.onRetry = onRetry
  }

  public var body: some View {
    HStack(spacing: 0) {
      ChatIconButton(
        isCopied ? labels.copied : labels.copy,
        systemImage: isCopied ? "checkmark" : "doc.on.doc",
        color: isCopied ? LiteTokens.Color.success : LiteTokens.Color.fgMuted
      ) {
        copyToClipboard(text)
        copies += 1
        isCopied = true
        announce(labels.copied)
      }
      if let rating {
        thumb(.good, rating, labels.goodReply, "hand.thumbsup")
        thumb(.bad, rating, labels.badReply, "hand.thumbsdown")
      }
      if let onRetry { ChatIconButton(labels.retry, systemImage: "arrow.clockwise", action: onRetry) }
    }
    .task(id: copies) {
      guard copies > 0 else { return }
      try? await Task.sleep(nanoseconds: 2_000_000_000)
      if !Task.isCancelled { isCopied = false }
    }
  }

  private func thumb(
    _ value: LiteMessageRating, _ rating: Binding<LiteMessageRating?>, _ title: String, _ systemImage: String
  ) -> some View {
    let isOn = rating.wrappedValue == value
    return ChatIconButton(
      title,
      systemImage: isOn ? "\(systemImage).fill" : systemImage,
      color: isOn ? LiteTokens.Color.link : LiteTokens.Color.fgMuted
    ) {
      rating.wrappedValue = isOn ? nil : value
    }
    .accessibilityAddTraits(isOn ? .isSelected : [])
  }
}

private func copyToClipboard(_ text: String) {
  #if canImport(UIKit)
  UIPasteboard.general.string = text
  #else
  NSPasteboard.general.clearContents()
  NSPasteboard.general.setString(text, forType: .string)
  #endif
}

/// Goes through the versions of a message. Shows nothing when there is only one.
public struct LiteBranchSwitcher: View {
  @Environment(\.liteChatLabels) private var labels
  @Binding var index: Int
  let count: Int

  /// - Parameter index: the version that shows, from 0.
  public init(index: Binding<Int>, count: Int) {
    _index = index
    self.count = count
  }

  public var body: some View {
    if count > 1 {
      HStack(spacing: 0) {
        ChatIconButton(labels.previousVersion, systemImage: "chevron.backward") { index -= 1 }.disabled(index <= 0)
        Text(labels.version(index + 1, count))
          .font(ChatMetrics.caption)
          .monospacedDigit()
          .foregroundStyle(LiteTokens.Color.fgMuted)
        ChatIconButton(labels.nextVersion, systemImage: "chevron.forward") { index += 1 }.disabled(index >= count - 1)
      }
      .accessibilityElement(children: .contain)
      .onChange(of: index) { announce(labels.version($0 + 1, count)) }
    }
  }
}
