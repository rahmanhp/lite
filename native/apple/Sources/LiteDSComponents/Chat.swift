import LiteDS
import SwiftUI
#if canImport(UIKit)
import UIKit
#else
import AppKit
#endif

/// The words the AI chat components say by themselves. Change the ones you need once, on the view around the chat, for
/// another language or tone: `.liteChatLabels(labels)`.
public struct LiteChatLabels: Sendable {
  public var you = "You"
  public var assistant = "Assistant"
  public var writing = "Writing"
  public var typing = "Assistant is typing"
  public var retry = "Try again"
  public var copy = "Copy"
  public var copied = "Copied"
  public var goodReply = "Good reply"
  public var badReply = "Bad reply"
  public var previousVersion = "Previous version"
  public var nextVersion = "Next version"
  public var version: @Sendable (_ number: Int, _ count: Int) -> String = { "\($0) of \($1)" }
  public var conversation = "Conversation"
  public var jumpToLatest = "Jump to latest"
  public var newChat = "New chat"
  public var noConversations = "No conversations yet"
  public var noConversationsHint = "Your chats show up here."
  public var today = "Today"
  public var yesterday = "Yesterday"
  public var lastWeek = "Last 7 days"
  public var options: @Sendable (_ title: String) -> String = { "Options for \($0)" }
  public var message = "Message"
  public var placeholder = "Ask anything"
  public var addFiles = "Add files"
  public var send = "Send"
  public var stop = "Stop"
  public var uploading = "Uploading"
  public var uploadFailed = "Upload failed"
  public var remove: @Sendable (_ name: String) -> String = { "Remove \($0)" }
  public var thinking = "Thinking"
  public var thought = "Thought"
  public var thoughtFor: @Sendable (_ seconds: Int) -> String = { $0 == 1 ? "Thought for 1 second" : "Thought for \($0) seconds" }
  public var expanded = "Expanded"
  public var collapsed = "Collapsed"
  public var input = "Input"
  public var output = "Output"
  public var allowOnce = "Allow once"
  public var alwaysAllow = "Always allow"
  public var doNotAllow = "Do not allow"
  public var allowed = "Allowed"
  public var notAllowed = "Not allowed"
  public var skip = "Skip"
  public var skipped = "Skipped"
  public var sources: @Sendable (_ count: Int) -> String = { $0 == 1 ? "1 source" : "\($0) sources" }
  public var source: @Sendable (_ number: Int, _ title: String) -> String = { "Source \($0), \($1)" }
  public var model = "Model"
  public var context = "Context"
  public var contextAmount: @Sendable (_ used: String, _ total: String) -> String = { "\($0) of \($1)" }
  public var contextHigh = "The context is almost full"
  public var contextFull = "The context is full"

  /// The English words.
  public init() {}
}

private struct LiteChatLabelsKey: EnvironmentKey {
  static let defaultValue = LiteChatLabels()
}

extension EnvironmentValues {
  var liteChatLabels: LiteChatLabels {
    get { self[LiteChatLabelsKey.self] }
    set { self[LiteChatLabelsKey.self] = newValue }
  }
}

extension View {
  /// Your own words for the AI chat components inside this view.
  public func liteChatLabels(_ labels: LiteChatLabels) -> some View {
    environment(\.liteChatLabels, labels)
  }
}

// MARK: - Pieces the AI chat components share

enum ChatMetrics {
  #if os(macOS)
  static let caption = Font.subheadline
  static let tile: CGFloat = 32
  static let mark: CGFloat = 24
  static let cardPadding: CGFloat = 12
  static let round: CGFloat = 28
  static let field: CGFloat = 12
  static let bubble: CGFloat = 12
  #else
  static let caption = Font.footnote
  static let tile: CGFloat = 40
  static let mark: CGFloat = 28
  static let cardPadding: CGFloat = 16
  static let round: CGFloat = 36
  static let field: CGFloat = 22
  static let bubble: CGFloat = 18
  #endif
}

/// Reads `text` with VoiceOver when nothing on the screen has the focus for it.
@MainActor
func announce(_ text: String) {
  #if canImport(UIKit)
  UIAccessibility.post(notification: .announcement, argument: text)
  #else
  guard let window = NSApp.mainWindow else { return }
  NSAccessibility.post(
    element: window,
    notification: .announcementRequested,
    userInfo: [.announcement: text, .priority: NSAccessibilityPriorityLevel.medium.rawValue]
  )
  #endif
}

/// The system spinner, small. The words next to it say what is going on.
struct Working: View {
  var body: some View {
    ProgressView().controlSize(.small).tint(LiteTokens.Color.fgMuted).accessibilityHidden(true)
  }
}

/// A square with an icon that says what a card or row is about. Without an icon: still going on.
struct IconTile: View {
  let systemImage: String?
  var size = ChatMetrics.tile
  var background = LiteTokens.Color.muted
  var color = LiteTokens.Color.fgMuted

  var body: some View {
    ZStack {
      if let systemImage {
        Image(systemName: systemImage).font(.system(size: size * 0.42)).foregroundStyle(color)
      } else {
        Working()
      }
    }
    .frame(width: size, height: size)
    .background(background, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
    .accessibilityHidden(true)
  }
}

/// A name with its details under it.
struct NameAndDetails: View {
  let name: String
  let details: String?
  var detailsColor = LiteTokens.Color.fgMuted

  var body: some View {
    VStack(alignment: .leading, spacing: 2) {
      Text(name).font(.headline).foregroundStyle(LiteTokens.Color.fg)
      if let details { Text(details).font(ChatMetrics.caption).foregroundStyle(detailsColor) }
    }
    .multilineTextAlignment(.leading)
  }
}

extension View {
  /// The card of Tool Call, Approval and Clarifying Question.
  func chatCard(border: Color = LiteTokens.Color.line) -> some View {
    let shape = RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
    return background(LiteTokens.Color.bg, in: shape)
      .overlay(shape.strokeBorder(border, lineWidth: LiteTokens.Border.default))
  }
}

/// An icon with a title only VoiceOver and the pointer show.
struct ChatIconButton: View {
  let title: String
  let systemImage: String
  var color = LiteTokens.Color.fgMuted
  let action: () -> Void

  init(_ title: String, systemImage: String, color: Color = LiteTokens.Color.fgMuted, action: @escaping () -> Void) {
    self.title = title
    self.systemImage = systemImage
    self.color = color
    self.action = action
  }

  var body: some View {
    Button(action: action) {
      Label(title, systemImage: systemImage)
        .labelStyle(.iconOnly)
        .font(.system(size: LiteTokens.Platform.iconInline))
        .frame(width: LiteTokens.Platform.sizeTarget, height: LiteTokens.Platform.sizeTarget)
        .contentShape(Rectangle())
    }
    .buttonStyle(.borderless)
    .tint(color)
    .help(title)
  }
}

/// A round letter in the color of its place in a list, for a site or file without an icon.
struct LetterMark: View {
  let name: String
  let index: Int
  let size: CGFloat

  private var colors: (background: Color, text: Color) {
    switch index % 3 {
    case 0: return (LiteTokens.Color.primarySubtle, LiteTokens.Color.link)
    case 1: return (LiteTokens.Color.successSubtle, LiteTokens.Color.success)
    default: return (LiteTokens.Color.warningSubtle, LiteTokens.Color.warning)
    }
  }

  var body: some View {
    Text(name.prefix(1).uppercased())
      .font(.system(size: size * 0.5, weight: .medium))
      .foregroundStyle(colors.text)
      .frame(width: size, height: size)
      .background(colors.background, in: Circle())
      .accessibilityHidden(true)
  }
}

/// Puts views next to each other and starts a new line when the width runs out.
struct FlowLayout: Layout {
  var spacing = LiteTokens.Space.s2

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    let lines = lines(width: proposal.width ?? .infinity, subviews: subviews)
    let height = lines.reduce(0) { $0 + $1.height } + spacing * CGFloat(max(lines.count - 1, 0))
    return CGSize(width: lines.map(\.width).max() ?? 0, height: height)
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    var y = bounds.minY
    for line in lines(width: bounds.width, subviews: subviews) {
      var x = bounds.minX
      for index in line.indices {
        let size = subviews[index].sizeThatFits(ProposedViewSize(width: bounds.width, height: nil))
        subviews[index].place(at: CGPoint(x: x, y: y), proposal: ProposedViewSize(size))
        x += size.width + spacing
      }
      y += line.height + spacing
    }
  }

  private struct Line {
    var indices: [Int] = []
    var width: CGFloat = 0
    var height: CGFloat = 0
  }

  private func lines(width: CGFloat, subviews: Subviews) -> [Line] {
    var lines: [Line] = []
    for index in subviews.indices {
      let size = subviews[index].sizeThatFits(ProposedViewSize(width: width.isFinite ? width : nil, height: nil))
      if lines.isEmpty || lines[lines.count - 1].width + spacing + size.width > width { lines.append(Line()) }
      var line = lines[lines.count - 1]
      line.width += (line.indices.isEmpty ? 0 : spacing) + size.width
      line.height = max(line.height, size.height)
      line.indices.append(index)
      lines[lines.count - 1] = line
    }
    return lines
  }
}
