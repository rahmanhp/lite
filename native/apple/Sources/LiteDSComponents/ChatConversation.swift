import LiteDS
import SwiftUI

/// The scrolling list of messages. A new question moves to the top, so the reply has room to grow under it. The list
/// follows a growing reply until people scroll up, and then offers a button back to the end.
public struct LiteConversation<Message: Identifiable, Row: View, Empty: View>: View {
  /// Where the content is in the list. `minY` goes up when people scroll back.
  private struct Position: Equatable {
    var minY: CGFloat = 0
    var height: CGFloat = 0
    var viewport: CGFloat = 0
    /// How much there is below what people see.
    var rest: CGFloat { height + minY - viewport }
  }

  /// Kept outside the view's state: it changes on every frame of a scroll and draws nothing.
  private final class Memory {
    var position = Position()
    var isAtStart = false
    /// Until when the list glides to its end.
    var gliding = Date.distantPast
  }

  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteChatLabels) private var labels
  @State private var memory = Memory()
  @State private var isFollowing = true
  let messages: [Message]
  let isQuestion: (Message) -> Bool
  let onReachStart: (() -> Void)?
  let row: (Message) -> Row
  let empty: Empty

  /// - Parameters:
  ///   - messages: the oldest first.
  ///   - isQuestion: true for a message from the person.
  ///   - onReachStart: load older messages. They appear above without a jump.
  ///   - row: draws one message, usually a `LiteMessage`.
  ///   - empty: shown when there are no messages: a short question and `LiteSuggestions`.
  public init(
    _ messages: [Message],
    isQuestion: @escaping (Message) -> Bool,
    onReachStart: (() -> Void)? = nil,
    @ViewBuilder row: @escaping (Message) -> Row,
    @ViewBuilder empty: () -> Empty = { EmptyView() }
  ) {
    self.messages = messages
    self.isQuestion = isQuestion
    self.onReachStart = onReachStart
    self.row = row
    self.empty = empty()
  }

  private let margin = LiteTokens.Space.s4
  private let space = "liteConversation"

  public var body: some View {
    if messages.isEmpty {
      empty.padding(margin).frame(maxWidth: .infinity, maxHeight: .infinity)
    } else {
      GeometryReader { viewport in
        ScrollViewReader { scroll in
          list(turns(of: messages, isQuestion: isQuestion), viewport: viewport.size.height, scroll: scroll)
        }
      }
      .accessibilityElement(children: .contain)
      .accessibilityLabel(labels.conversation)
    }
  }

  private func list(_ turns: [Turn<Message>], viewport: CGFloat, scroll: ScrollViewProxy) -> some View {
    let question = turns.last.flatMap { isQuestion($0.messages[0]) ? $0.id : nil }
    return ScrollView {
      LazyVStack(alignment: .leading, spacing: LiteTokens.Space.s5) {
        ForEach(turns) { turn in
          VStack(alignment: .leading, spacing: LiteTokens.Space.s5) { ForEach(turn.messages) { row($0) } }
            // As high as the list, so its end is also the place where the last question is on top.
            .frame(maxWidth: .infinity, minHeight: turn.id == question ? max(viewport - margin * 2, 0) : 0, alignment: .topLeading)
        }
      }
      .padding(margin)
      .background(
        GeometryReader { content in
          let frame = content.frame(in: .named(space))
          let position = Position(minY: frame.minY, height: frame.height, viewport: viewport)
          Color.clear
            .onAppear {
              memory.position = position
              toEnd(turns, scroll, animated: false)
            }
            .onChange(of: position) { moved(to: $0, turns, scroll) }
        }
      )
    }
    .coordinateSpace(name: space)
    .overlay(alignment: .bottom) {
      if !isFollowing {
        Button {
          glide(turns, scroll)
        } label: {
          Label(labels.jumpToLatest, systemImage: "arrow.down")
            .labelStyle(.iconOnly)
            .font(.system(size: LiteTokens.Platform.iconInline))
            .foregroundStyle(LiteTokens.Color.fg)
            .frame(width: LiteTokens.Space.s10, height: LiteTokens.Space.s10)
            .background(LiteTokens.Color.bg, in: Circle())
            .overlay(Circle().strokeBorder(LiteTokens.Color.line, lineWidth: LiteTokens.Border.default))
            .shadow(color: .black.opacity(0.12), radius: 6, y: 2)
            .contentShape(Circle())
        }
        .buttonStyle(.plain)
        .help(labels.jumpToLatest)
        .padding(.bottom, LiteTokens.Space.s3)
        .transition(.opacity)
      }
    }
    .onChange(of: question) { if $0 != nil { glide(turns, scroll) } }
    .onChange(of: turns.first?.id) { [first = turns.first?.id] _ in
      // Older messages came in above: stay where people were reading.
      if !isFollowing, let first { scroll.scrollTo(first, anchor: .top) }
    }
  }

  private func moved(to position: Position, _ turns: [Turn<Message>], _ scroll: ScrollViewProxy) {
    let before = memory.position
    memory.position = position
    if position.rest <= 8 {
      if !isFollowing { withAnimation(.easeOut(duration: LiteTokens.Platform.motionFast)) { isFollowing = true } }
    } else if position.minY > before.minY + 1 {
      if isFollowing { withAnimation(.easeOut(duration: LiteTokens.Platform.motionFast)) { isFollowing = false } }
    } else if isFollowing, position.height != before.height || position.viewport != before.viewport {
      // A new question changes the height while the list glides to it: go on to the new end instead of jumping there.
      toEnd(turns, scroll, animated: Date() < memory.gliding)
    }
    let isAtStart = position.minY > -8 && !isFollowing
    if isAtStart && !memory.isAtStart { onReachStart?() }
    memory.isAtStart = isAtStart
  }

  private func glide(_ turns: [Turn<Message>], _ scroll: ScrollViewProxy) {
    memory.gliding = Date().addingTimeInterval(0.6)
    toEnd(turns, scroll, animated: true)
  }

  private func toEnd(_ turns: [Turn<Message>], _ scroll: ScrollViewProxy, animated: Bool) {
    guard let last = turns.last?.id else { return }
    isFollowing = true
    // After the new content has its size.
    DispatchQueue.main.async {
      withAnimation(animated && !reduceMotion ? LiteTokens.Spring.gentle : nil) { scroll.scrollTo(last, anchor: .bottom) }
    }
  }
}

/// A question with everything that follows it. Messages before the first question are a turn of their own.
struct Turn<Message: Identifiable>: Identifiable {
  var messages: [Message]
  var id: Message.ID { messages[0].id }
}

func turns<Message: Identifiable>(of messages: [Message], isQuestion: (Message) -> Bool) -> [Turn<Message>] {
  var turns: [Turn<Message>] = []
  for message in messages {
    if turns.isEmpty || isQuestion(message) {
      turns.append(Turn(messages: [message]))
    } else {
      turns[turns.count - 1].messages.append(message)
    }
  }
  return turns
}

/// An earlier conversation, with when it was last used.
public struct LiteConversationItem: Identifiable, Hashable, Sendable {
  public let id: String
  public let title: String
  public let date: Date

  public init(id: String, title: String, date: Date) {
    self.id = id
    self.title = title
    self.date = date
  }
}

/// Earlier conversations in a system list, grouped by date, newest first. Put it in the first column of a
/// `NavigationSplitView`.
public struct LiteConversationList<Actions: View>: View {
  @Environment(\.liteChatLabels) private var labels
  @Binding var selection: LiteConversationItem.ID?
  let conversations: [LiteConversationItem]
  let onNew: (() -> Void)?
  let actions: (LiteConversationItem) -> Actions

  /// - Parameters:
  ///   - selection: the open conversation.
  ///   - onNew: shows New chat.
  ///   - actions: buttons for the menu of a conversation, such as Rename and Delete.
  public init(
    _ conversations: [LiteConversationItem],
    selection: Binding<LiteConversationItem.ID?>,
    onNew: (() -> Void)? = nil,
    @ViewBuilder actions: @escaping (LiteConversationItem) -> Actions = { _ in EmptyView() }
  ) {
    self.conversations = conversations
    _selection = selection
    self.onNew = onNew
    self.actions = actions
  }

  public var body: some View {
    List(selection: $selection) {
      if let onNew {
        Button(action: onNew) { Label(labels.newChat, systemImage: "square.and.pencil") }
          .buttonStyle(.borderless)
          .tint(LiteTokens.Color.link)
      }
      ForEach(groupByDate(conversations, now: Date(), labels: labels), id: \.title) { group in
        Section(group.title) {
          ForEach(group.items) { item in row(item).tag(item.id) }
        }
      }
    }
    .liteList(.sidebar)
    .overlay {
      if conversations.isEmpty {
        VStack(spacing: LiteTokens.Space.s1) {
          Text(labels.noConversations).font(.headline).foregroundStyle(LiteTokens.Color.fg)
          Text(labels.noConversationsHint).font(ChatMetrics.caption).foregroundStyle(LiteTokens.Color.fgMuted)
        }
        .multilineTextAlignment(.center)
        .padding(LiteTokens.Space.s4)
      }
    }
  }

  @ViewBuilder
  private func row(_ item: LiteConversationItem) -> some View {
    let title = Text(item.title).lineLimit(1).frame(maxWidth: .infinity, alignment: .leading)
    if Actions.self == EmptyView.self {
      title
    } else {
      HStack(spacing: LiteTokens.Space.s1) {
        title
        Menu {
          actions(item)
        } label: {
          Label(labels.options(item.title), systemImage: "ellipsis").labelStyle(.iconOnly).contentShape(Rectangle())
        }
        .menuStyle(.button)
        .buttonStyle(.borderless)
        .menuIndicator(.hidden)
        .tint(LiteTokens.Color.fgMuted)
        .fixedSize()
      }
      .contextMenu { actions(item) }
    }
  }
}

/// Today, Yesterday, Last 7 days, then months.
func groupByDate(
  _ items: [LiteConversationItem], now: Date, labels: LiteChatLabels, calendar: Calendar = .current
) -> [(title: String, items: [LiteConversationItem])] {
  let today = calendar.startOfDay(for: now)
  func days(_ count: Int) -> Date { calendar.date(byAdding: .day, value: -count, to: today) ?? today }
  var groups: [(title: String, items: [LiteConversationItem])] = []
  for item in items.sorted(by: { $0.date > $1.date }) {
    let title: String
    if item.date >= today {
      title = labels.today
    } else if item.date >= days(1) {
      title = labels.yesterday
    } else if item.date >= days(7) {
      title = labels.lastWeek
    } else {
      title = item.date.formatted(.dateTime.month(.wide).year())
    }
    if groups.last?.title == title {
      groups[groups.count - 1].items.append(item)
    } else {
      groups.append((title, [item]))
    }
  }
  return groups
}

/// A page or file a reply is based on.
public struct LiteSource: Identifiable, Hashable, Sendable {
  public let title: String
  public let url: URL?
  public let address: String?
  public var id: String { "\(title) \(address ?? "")" }

  /// - Parameters:
  ///   - url: opens in the browser. For a file, leave it out and pass `onOpen` to `LiteSources`.
  ///   - address: where it lives, such as "brief.pdf, page 4"; the site of the `url` when left out.
  public init(_ title: String, url: URL? = nil, address: String? = nil) {
    self.title = title
    self.url = url
    self.address = address ?? url.map(Self.address)
  }

  private static func address(_ url: URL) -> String {
    let host = url.host ?? ""
    let site = host.hasPrefix("www.") ? String(host.dropFirst(4)) : host
    return url.path == "/" ? site : site + url.path
  }
}

/// How many sources a reply has. Opens all of them: in a sheet on iOS, in a popover on macOS.
public struct LiteSources: View {
  @Environment(\.liteChatLabels) private var labels
  @State private var isOpen = false
  let sources: [LiteSource]
  let onOpen: ((LiteSource) -> Void)?

  public init(_ sources: [LiteSource], onOpen: ((LiteSource) -> Void)? = nil) {
    self.sources = sources
    self.onOpen = onOpen
  }

  public var body: some View {
    if !sources.isEmpty {
      #if os(macOS)
      button.litePopover(isPresented: $isOpen) { LiteSourceList(sources, onOpen: onOpen).frame(width: 280) }
      #else
      button.liteSheet(isPresented: $isOpen, detents: [.medium, .large]) {
        ScrollView { LiteSourceList(sources, onOpen: onOpen).padding(LiteTokens.Space.s4) }
      }
      #endif
    }
  }

  private var button: some View {
    Button {
      isOpen = true
    } label: {
      HStack(spacing: LiteTokens.Space.s2) {
        HStack(spacing: -6) {
          ForEach(Array(sources.prefix(3).enumerated()), id: \.element.id) { index, source in
            LetterMark(name: source.title, index: index, size: 18).overlay(Circle().stroke(LiteTokens.Color.bg, lineWidth: 1.5))
          }
        }
        Text(labels.sources(sources.count)).font(ChatMetrics.caption).foregroundStyle(LiteTokens.Color.fg)
      }
      .padding(.horizontal, 10)
      .frame(height: ChatMetrics.round)
      .overlay(Capsule().strokeBorder(LiteTokens.Color.line, lineWidth: LiteTokens.Border.default))
      .frame(minHeight: LiteTokens.Platform.sizeTarget)
      .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
  }
}

/// Every source with its title, address and number. `LiteSources` opens it.
public struct LiteSourceList: View {
  @Environment(\.openURL) private var openURL
  let sources: [LiteSource]
  let onOpen: ((LiteSource) -> Void)?

  public init(_ sources: [LiteSource], onOpen: ((LiteSource) -> Void)? = nil) {
    self.sources = sources
    self.onOpen = onOpen
  }

  public var body: some View {
    VStack(spacing: LiteTokens.Space.s1) {
      ForEach(Array(sources.enumerated()), id: \.element.id) { index, source in
        // A file without a link is plain text: a disabled button would look dimmed.
        if source.url == nil && onOpen == nil {
          row(source, index).accessibilityElement(children: .combine)
        } else {
          Button { open(source, onOpen, openURL) } label: { row(source, index).contentShape(Rectangle()) }
            .buttonStyle(.plain)
        }
      }
    }
  }

  private func row(_ source: LiteSource, _ index: Int) -> some View {
    HStack(spacing: LiteTokens.Space.s3) {
      LetterMark(name: source.title, index: index, size: ChatMetrics.mark)
      NameAndDetails(name: source.title, details: source.address)
      Spacer(minLength: 0)
      Text("\(index + 1)").font(ChatMetrics.caption).foregroundStyle(LiteTokens.Color.fgMuted)
    }
    .padding(.vertical, LiteTokens.Space.s2)
  }
}

/// The small number after the sentence a source supports, for replies you lay out yourself.
public struct LiteSourceMark: View {
  @Environment(\.liteChatLabels) private var labels
  @Environment(\.openURL) private var openURL
  let source: LiteSource
  let number: Int
  let onOpen: ((LiteSource) -> Void)?

  public init(_ source: LiteSource, number: Int, onOpen: ((LiteSource) -> Void)? = nil) {
    self.source = source
    self.number = number
    self.onOpen = onOpen
  }

  public var body: some View {
    Button {
      open(source, onOpen, openURL)
    } label: {
      Text("\(number)")
        .font(.caption2.weight(.medium))
        .foregroundStyle(LiteTokens.Color.fgMuted)
        .frame(minWidth: 18, minHeight: 18)
        .background(LiteTokens.Color.muted, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.sm, style: .continuous))
        .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .accessibilityLabel(labels.source(number, source.title))
    .help(source.title)
  }
}

@MainActor
private func open(_ source: LiteSource, _ onOpen: ((LiteSource) -> Void)?, _ openURL: OpenURLAction) {
  if let onOpen {
    onOpen(source)
  } else if let url = source.url {
    openURL(url)
  }
}
