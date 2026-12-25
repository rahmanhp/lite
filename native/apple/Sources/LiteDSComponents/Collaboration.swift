import LiteDS
import SwiftUI

/// An emoji and how many people chose it.
public struct LiteReaction: Identifiable, Sendable, Hashable {
  public var emoji: String
  public var count: Int
  /// The person who looks is one of them.
  public var isMine: Bool

  public init(_ emoji: String, count: Int, isMine: Bool = false) {
    self.emoji = emoji
    self.count = count
    self.isMine = isMine
  }

  public var id: String { emoji }
}

/// What people think of a message, a comment or a page, in one tap.
public struct LiteReactionBar: View {
  /// The six reactions people use most.
  public static let quick = ["👍", "❤️", "😂", "🎉", "😮", "👀"]

  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteDataLabels) private var labels
  @State private var isOpen = false
  let reactions: [LiteReaction]
  let choices: [String]
  let onChange: (([LiteReaction]) -> Void)?

  /// - Parameters:
  ///   - choices: what the button with the smiley offers.
  ///   - onChange: gets the reactions after a tap. Without it people can only read them.
  public init(_ reactions: [LiteReaction], choices: [String] = LiteReactionBar.quick, onChange: (([LiteReaction]) -> Void)? = nil) {
    self.reactions = reactions
    self.choices = choices
    self.onChange = onChange
  }

  public var body: some View {
    FlowLayout(spacing: 6) {
      ForEach(reactions) { reaction in
        Button { toggle(reaction.emoji) } label: {
          HStack(spacing: 6) {
            Text(reaction.emoji).font(.body)
            LiteRollingNumber("\(reaction.count)")
              .font(ChatMetrics.caption.weight(.medium))
              .foregroundStyle(reaction.isMine ? LiteTokens.Color.link : LiteTokens.Color.fgMuted)
          }
          .padding(.horizontal, 10)
          .frame(height: 32)
          .background(reaction.isMine ? LiteTokens.Color.primarySubtle : LiteTokens.Color.surface, in: Capsule())
          .overlay(Capsule().strokeBorder(reaction.isMine ? LiteTokens.Color.link : LiteTokens.Color.line))
          .contentShape(Capsule())
        }
        .buttonStyle(.plain)
        .disabled(onChange == nil)
        .accessibilityLabel(labels.reactions(reaction.emoji, reaction.count))
        .accessibilityAddTraits(reaction.isMine ? .isSelected : [])
      }
      if onChange != nil {
        Button { isOpen = true } label: {
          Image(systemName: "face.smiling")
            .font(.system(size: 16))
            .foregroundStyle(LiteTokens.Color.fgMuted)
            .frame(width: 36, height: 32)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(labels.addReaction)
        .help(labels.addReaction)
        .panel(isPresented: $isOpen) {
          HStack(spacing: 0) {
            ForEach(choices, id: \.self) { emoji in
              Button {
                isOpen = false
                toggle(emoji)
              } label: {
                Text(emoji).font(.title2).frame(width: 44, height: 44).contentShape(Rectangle())
              }
              .buttonStyle(.plain)
            }
          }
          .padding(LiteTokens.Space.s2)
        }
      }
    }
  }

  private func toggle(_ emoji: String) {
    withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) { onChange?(Self.toggled(reactions, emoji)) }
  }

  static func toggled(_ reactions: [LiteReaction], _ emoji: String) -> [LiteReaction] {
    guard let at = reactions.firstIndex(where: { $0.emoji == emoji }) else { return reactions + [LiteReaction(emoji, count: 1, isMine: true)] }
    var next = reactions
    next[at].count += next[at].isMine ? -1 : 1
    next[at].isMine.toggle()
    if next[at].count < 1 { next.remove(at: at) }
    return next
  }
}

/// Somebody who has the same page open. People who are away are dimmed.
public struct LitePresence: Identifiable, Sendable {
  public var person: LitePerson
  public var isAway: Bool

  public init(_ person: LitePerson, isAway: Bool = false) {
    self.person = person
    self.isAway = isAway
  }

  public var id: String { person.id }
}

/// Who is here now, each with a ring in their own color. A tap shows the names, and lets people follow somebody.
public struct LitePresenceBar: View {
  @Environment(\.liteDataLabels) private var labels
  @State private var isOpen = false
  let people: [LitePresence]
  let max: Int
  let followed: String?
  let onFollow: ((String?) -> Void)?

  /// - Parameters:
  ///   - followed: the id of the person who is followed.
  ///   - onFollow: gets the id of the chosen person, or nil to stop. Without it, the list only shows who is here.
  public init(_ people: [LitePresence], max: Int = 4, followed: String? = nil, onFollow: ((String?) -> Void)? = nil) {
    self.people = people
    self.max = max
    self.followed = followed
    self.onFollow = onFollow
  }

  public var body: some View {
    let shown = Array(people.count > max ? people.prefix(Swift.max(1, max - 1)) : people.prefix(max))
    Button { isOpen = true } label: {
      HStack(spacing: -6) {
        ForEach(shown.indices, id: \.self) { i in
          PersonMark(person: shown[i].person, size: 36, ring: shown[i].isAway ? LiteTokens.Color.lineStrong : personColors[i % personColors.count])
            .opacity(shown[i].isAway ? 0.55 : 1)
            .background(LiteTokens.Color.bg, in: Circle())
        }
        if shown.count < people.count {
          Text("+\(people.count - shown.count)")
            .font(ChatMetrics.caption.weight(.medium))
            .foregroundStyle(LiteTokens.Color.fgMuted)
            .frame(width: 32, height: 32)
            .background(LiteTokens.Color.muted, in: Circle())
            .padding(2)
            .background(LiteTokens.Color.bg, in: Circle())
        }
      }
      .frame(minHeight: LiteTokens.Platform.sizeTarget)
      .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(labels.here(people.count))
    .accessibilityAddTraits(.isButton)
    .accessibilityAction { isOpen = true }
    .panel(isPresented: $isOpen) {
      VStack(alignment: .leading, spacing: 0) { ForEach(people) { row($0) } }
        .padding(LiteTokens.Space.s2)
        .frame(minWidth: 240)
    }
  }

  private func row(_ one: LitePresence) -> some View {
    let follows = one.id == followed
    return HStack(spacing: LiteTokens.Space.s3) {
      PersonMark(person: one.person, size: 32)
      VStack(alignment: .leading, spacing: 2) {
        Text(one.person.name).font(.body).foregroundStyle(LiteTokens.Color.fg)
        Text(follows ? labels.following : one.isAway ? labels.away : one.person.details ?? labels.active)
          .small(follows ? LiteTokens.Color.link : LiteTokens.Color.fgMuted)
      }
      Spacer(minLength: LiteTokens.Space.s4)
      if follows { Image(systemName: "checkmark").foregroundStyle(LiteTokens.Color.link).accessibilityHidden(true) }
    }
    .padding(.horizontal, LiteTokens.Space.s2)
    .frame(minHeight: 48)
    .opens(
      onFollow.map { follow in
        {
          isOpen = false
          follow(follows ? nil : one.id)
        }
      }
    )
    .accessibilityElement(children: .combine)
    .accessibilityHint(onFollow == nil || follows ? "" : labels.follow)
  }
}

/// Where somebody points. `x` and `y` go from 0 to 1 over the area.
public struct LiteLiveCursor: Identifiable, Sendable, Hashable {
  public let id: String
  public var name: String
  public var x: Double
  public var y: Double
  /// Something they say next to the cursor.
  public var message: String?

  public init(id: String, name: String, x: Double, y: Double, message: String? = nil) {
    self.id = id
    self.name = name
    self.x = x
    self.y = y
    self.message = message
  }
}

/// The cursors of other people over your content, each in its own color. Send new places a few times per second: the cursors
/// glide between them. VoiceOver skips them.
public struct LiteLiveCursors<Content: View>: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  let cursors: [LiteLiveCursor]
  let content: Content

  public init(_ cursors: [LiteLiveCursor], @ViewBuilder content: () -> Content) {
    self.cursors = cursors
    self.content = content()
  }

  public var body: some View {
    content
      .overlay(alignment: .topLeading) {
        GeometryReader { box in
          ForEach(Array(cursors.enumerated()), id: \.element.id) { i, cursor in
            CursorMark(cursor: cursor, color: personColors[i % personColors.count])
              .fixedSize()
              .offset(x: box.size.width * min(1, Swift.max(0, cursor.x)), y: box.size.height * min(1, Swift.max(0, cursor.y)))
              .animation(reduceMotion ? nil : .linear(duration: LiteTokens.Platform.motionSlow), value: cursor)
          }
        }
        .allowsHitTesting(false)
        .accessibilityHidden(true)
      }
      .clipped()
  }
}

private struct CursorMark: View {
  let cursor: LiteLiveCursor
  let color: Color

  var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      Arrow().fill(color).overlay(Arrow().stroke(.white, style: StrokeStyle(lineWidth: 1.5, lineJoin: .round))).frame(width: 20, height: 20)
      VStack(alignment: .leading, spacing: 2) {
        Text(cursor.name).font(.caption.weight(.semibold)).lineLimit(1)
        if let message = cursor.message { Text(message).font(ChatMetrics.caption).lineLimit(2).frame(maxWidth: 180, alignment: .leading) }
      }
      .foregroundStyle(.white)
      .padding(.horizontal, LiteTokens.Space.s2)
      .padding(.vertical, LiteTokens.Space.s1)
      .background(color, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
      .padding(.leading, LiteTokens.Space.s3)
    }
  }
}

private struct Arrow: Shape {
  func path(in rect: CGRect) -> Path {
    let points = [(2, 1.5), (17, 8), (10.5, 10.5), (8, 17)].map { CGPoint(x: $0.0 * rect.width / 20, y: $0.1 * rect.height / 20) }
    return Path {
      $0.addLines(points)
      $0.closeSubpath()
    }
  }
}

/// One comment, or a reply to it.
public struct LiteComment: Identifiable, Sendable {
  public let id: String
  public var author: LitePerson
  public var text: String
  /// As people read it: "2 hours ago".
  public var time: String
  public var isEdited: Bool
  /// Written by the person who looks: it can be edited and deleted.
  public var isMine: Bool
  public var reactions: [LiteReaction]

  public init(
    id: String, author: LitePerson, text: String, time: String, isEdited: Bool = false, isMine: Bool = false, reactions: [LiteReaction] = []
  ) {
    self.id = id
    self.author = author
    self.text = text
    self.time = time
    self.isEdited = isEdited
    self.isMine = isMine
    self.reactions = reactions
  }
}

/// What people can do in a ``LiteCommentThread``. Leave out what they can't.
public struct LiteCommentActions {
  public var onReply: ((String) -> Void)?
  public var onEdit: ((_ comment: LiteComment, _ text: String) -> Void)?
  public var onDelete: ((LiteComment) -> Void)?
  public var onReact: ((_ comment: LiteComment, _ reactions: [LiteReaction]) -> Void)?
  public var onResolve: ((_ isResolved: Bool) -> Void)?

  public init(
    onReply: ((String) -> Void)? = nil, onEdit: ((LiteComment, String) -> Void)? = nil, onDelete: ((LiteComment) -> Void)? = nil,
    onReact: ((LiteComment, [LiteReaction]) -> Void)? = nil, onResolve: ((Bool) -> Void)? = nil
  ) {
    self.onReply = onReply
    self.onEdit = onEdit
    self.onDelete = onDelete
    self.onReact = onReact
    self.onResolve = onResolve
  }
}

/// A talk about one thing on the page: the first comment, the replies, and a way to close it when it is settled.
public struct LiteCommentThread: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteDataLabels) private var labels
  @Environment(\.liteChatLabels) private var chat
  @State private var showsAll = false
  @State private var draft = ""
  let comments: [LiteComment]
  let me: LitePerson?
  let quote: String?
  let isResolved: Bool
  let maxReplies: Int
  let actions: LiteCommentActions

  /// - Parameters:
  ///   - comments: the first comment and its replies, oldest first.
  ///   - me: the person who writes, next to the reply field.
  ///   - quote: the part of the page the comment is about.
  ///   - maxReplies: replies in the middle fold away when there are more than this.
  public init(
    _ comments: [LiteComment], me: LitePerson? = nil, quote: String? = nil, isResolved: Bool = false, maxReplies: Int = 4,
    actions: LiteCommentActions = LiteCommentActions()
  ) {
    self.comments = comments
    self.me = me
    self.quote = quote
    self.isResolved = isResolved
    self.maxReplies = maxReplies
    self.actions = actions
  }

  public var body: some View {
    let replies = Array(comments.dropFirst())
    // The newest replies stay: the middle folds away.
    let folded = showsAll || replies.count <= maxReplies ? 0 : replies.count - max(1, maxReplies - 1)
    let names = Array(Set(comments.map(\.author.name)))
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      if let quote {
        Text(quote)
          .font(.callout)
          .foregroundStyle(LiteTokens.Color.fgMuted)
          .padding(.leading, LiteTokens.Space.s3)
          .padding(.vertical, 2)
          .overlay(alignment: .leading) { Capsule().fill(LiteTokens.Color.warning).frame(width: 2) }
      }
      if isResolved || actions.onResolve != nil {
        HStack {
          if isResolved {
            Label(labels.resolved, systemImage: "checkmark.circle").font(.body.weight(.medium)).foregroundStyle(LiteTokens.Color.success)
          }
          Spacer()
          if let onResolve = actions.onResolve {
            Button { onResolve(!isResolved) } label: {
              Label(isResolved ? labels.openAgain : labels.resolve, systemImage: isResolved ? "arrow.uturn.backward" : "checkmark.circle")
            }
            .buttonStyle(.borderless)
            .tint(LiteTokens.Color.link)
          }
        }
      }
      if let first = comments.first { CommentRow(comment: first, names: names, actions: actions) }
      if folded > 0 {
        Button(labels.moreReplies(folded)) { withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) { showsAll = true } }
          .buttonStyle(.borderless)
          .tint(LiteTokens.Color.link)
          .padding(.leading, 44)
      }
      ForEach(replies.dropFirst(folded)) { CommentRow(comment: $0, names: names, actions: actions) }
      if let onReply = actions.onReply, !isResolved {
        Line()
        HStack(alignment: .bottom, spacing: LiteTokens.Space.s3) {
          if let me { PersonMark(person: me, size: 32).padding(.bottom, 4) }
          TextField(labels.writeReply, text: $draft, axis: .vertical)
            .lineLimit(1...5)
            .liteTextField()
            .accessibilityLabel(labels.reply)
          if !draft.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            Button {
              onReply(draft.trimmingCharacters(in: .whitespacesAndNewlines))
              draft = ""
            } label: {
              Image(systemName: "arrow.up").font(.system(size: 15, weight: .semibold)).foregroundStyle(LiteTokens.Color.primaryFg)
                .frame(width: 32, height: 32).background(LiteTokens.Color.primary, in: Circle())
            }
            .buttonStyle(.plain)
            .keyboardShortcut(.return, modifiers: .command)
            .accessibilityLabel(chat.send)
            .padding(.bottom, 4)
          }
        }
      }
    }
    .padding(ChatMetrics.cardPadding)
    .chatCard()
  }
}

private struct CommentRow: View {
  @Environment(\.liteDataLabels) private var labels
  @Environment(\.liteChatLabels) private var chat
  @State private var editing: String?
  let comment: LiteComment
  let names: [String]
  let actions: LiteCommentActions

  var body: some View {
    HStack(alignment: .top, spacing: LiteTokens.Space.s3) {
      PersonMark(person: comment.author, size: 32)
      VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
        HStack(alignment: .firstTextBaseline, spacing: LiteTokens.Space.s2) {
          Text(comment.author.name).font(.body.weight(.semibold)).foregroundStyle(LiteTokens.Color.fg)
          Text([comment.time, comment.isEdited ? labels.edited : nil].compactMap { $0 }.joined(separator: " · ")).small()
          Spacer(minLength: 0)
        }
        .accessibilityElement(children: .combine)
        .padding(.trailing, hasMenu ? 28 : 0)
        .overlay(alignment: .trailing) {
          if hasMenu {
            MoreMenu(label: chat.options(comment.author.name)) {
              if actions.onEdit != nil { Button { editing = comment.text } label: { Label(labels.edit, systemImage: "pencil") } }
              if let onDelete = actions.onDelete {
                Button(role: .destructive) { onDelete(comment) } label: { Label(labels.delete, systemImage: "trash") }
              }
            }
          }
        }
        if let editing {
          TextField(labels.edit, text: Binding { editing } set: { self.editing = $0 }, axis: .vertical).liteTextField()
          HStack {
            Spacer()
            Button(labels.cancel) { self.editing = nil }.buttonStyle(.borderless)
            Button(labels.save) {
              actions.onEdit?(comment, editing.trimmingCharacters(in: .whitespacesAndNewlines))
              self.editing = nil
            }
            .buttonStyle(.borderless)
            .disabled(editing.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
          }
          .tint(LiteTokens.Color.link)
        } else {
          Text(marked).font(.body).foregroundStyle(LiteTokens.Color.fg).fixedSize(horizontal: false, vertical: true)
        }
        if !comment.reactions.isEmpty || actions.onReact != nil {
          LiteReactionBar(comment.reactions, onChange: actions.onReact.map { react in { react(comment, $0) } })
            // Without reactions, the smiley lines up with the text.
            .padding(.leading, comment.reactions.isEmpty ? -8 : 0)
        }
      }
    }
  }

  private var hasMenu: Bool { comment.isMine && editing == nil && (actions.onEdit != nil || actions.onDelete != nil) }

  /// The names after an @ stand out.
  private var marked: AttributedString {
    var text = AttributedString()
    var rest = comment.text[...]
    while let next = names.compactMap({ rest.range(of: "@" + $0) }).min(by: { $0.lowerBound < $1.lowerBound }) {
      text += AttributedString(rest[..<next.lowerBound])
      var name = AttributedString(rest[next])
      name.foregroundColor = LiteTokens.Color.link
      name.font = Font.body.weight(.medium)
      text += name
      rest = rest[next.upperBound...]
    }
    text += AttributedString(rest)
    return text
  }
}

/// One thing that happened: a person did something to a subject.
public struct LiteFeedItem: Identifiable, Sendable {
  public let id: String
  public var person: LitePerson
  /// What they did, in lower case: "moved".
  public var action: String
  /// What they did it to, such as "Send the offer".
  public var subject: String?
  /// As people read it: "5 min".
  public var time: String
  /// Activities with the same day sit under one heading.
  public var day: String?
  /// What they wrote, in a box under the sentence.
  public var note: String?
  public var systemImage: String?
  public var tone: LiteDataTone
  public var isNew: Bool

  public init(
    id: String, person: LitePerson, action: String, subject: String? = nil, time: String, day: String? = nil, note: String? = nil,
    systemImage: String? = nil, tone: LiteDataTone = .neutral, isNew: Bool = false
  ) {
    self.id = id
    self.person = person
    self.action = action
    self.subject = subject
    self.time = time
    self.day = day
    self.note = note
    self.systemImage = systemImage
    self.tone = tone
    self.isNew = isNew
  }
}

/// What people did, newest first: in a project, a file or a shop.
public struct LiteActivityFeed: View {
  @Environment(\.liteDataLabels) private var labels
  let activities: [LiteFeedItem]
  let onOpen: ((LiteFeedItem) -> Void)?

  /// - Parameter onOpen: makes the rows buttons that open the subject.
  public init(_ activities: [LiteFeedItem], onOpen: ((LiteFeedItem) -> Void)? = nil) {
    self.activities = activities
    self.onOpen = onOpen
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      ForEach(Array(activities.enumerated()), id: \.element.id) { i, one in
        if let day = one.day, i == 0 || activities[i - 1].day != day { DayHeading(day: day, isFirst: i == 0) }
        row(one)
      }
    }
  }

  private func row(_ one: LiteFeedItem) -> some View {
    HStack(alignment: .top, spacing: LiteTokens.Space.s3) {
      PersonMark(person: one.person, size: 36)
        .overlay(alignment: .bottomTrailing) {
          if let systemImage = one.systemImage {
            Image(systemName: systemImage)
              .font(.system(size: 8, weight: .bold))
              .foregroundStyle(one.tone.solid)
              .frame(width: 16, height: 16)
              .background(one.tone.soft, in: Circle())
              .padding(2)
              .background(LiteTokens.Color.bg, in: Circle())
              .offset(x: 6, y: 6)
          }
        }
        .accessibilityHidden(true)
      VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
        sentence(one).font(.body).multilineTextAlignment(.leading)
        if let note = one.note {
          Text(note)
            .font(.callout)
            .foregroundStyle(LiteTokens.Color.fg)
            .multilineTextAlignment(.leading)
            .padding(.horizontal, LiteTokens.Space.s3)
            .padding(.vertical, LiteTokens.Space.s2)
            .background(LiteTokens.Color.surface, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
        }
        Text(one.time).small()
      }
      Spacer(minLength: 0)
      if one.isNew { Dot(color: LiteTokens.Color.link).padding(.top, 6) }
    }
    .padding(LiteTokens.Space.s2)
    .opens(onOpen.map { open in { open(one) } })
    .accessibilityElement(children: .combine)
    .accessibilityValue(one.isNew ? labels.new : "")
  }

  private func sentence(_ one: LiteFeedItem) -> Text {
    let start =
      Text(one.person.name).fontWeight(.semibold).foregroundColor(LiteTokens.Color.fg)
      + Text(" \(one.action)").foregroundColor(LiteTokens.Color.fgMuted)
    guard let subject = one.subject else { return start }
    return start + Text(" \(subject)").fontWeight(.medium).foregroundColor(onOpen == nil ? LiteTokens.Color.fg : LiteTokens.Color.link)
  }
}

private struct DayHeading: View {
  let day: String
  let isFirst: Bool

  var body: some View {
    Text(day)
      .font(ChatMetrics.caption.weight(.medium))
      .foregroundStyle(LiteTokens.Color.fgMuted)
      .padding(.horizontal, LiteTokens.Space.s2)
      .padding(.top, isFirst ? 0 : LiteTokens.Space.s3)
      .padding(.bottom, LiteTokens.Space.s1)
      .accessibilityAddTraits(.isHeader)
  }
}

/// An earlier version of a document.
public struct LiteVersion: Identifiable, Sendable {
  public let id: String
  /// As people read it: "9:41 AM".
  public var time: String
  /// Versions with the same day sit under one heading.
  public var day: String?
  public var authors: [LitePerson]
  /// A name someone gave it, such as "Sent to the client".
  public var name: String?
  /// What changed, in a few words.
  public var summary: String?

  public init(id: String, time: String, day: String? = nil, authors: [LitePerson], name: String? = nil, summary: String? = nil) {
    self.id = id
    self.time = time
    self.day = day
    self.authors = authors
    self.name = name
    self.summary = summary
  }
}

/// Earlier versions of a document: who changed it and when. People choose one to look at it, then bring it back.
public struct LiteVersionHistory: View {
  @Environment(\.liteDataLabels) private var labels
  @State private var isNamed = false
  @Binding var selection: String?
  let versions: [LiteVersion]
  let onRestore: ((LiteVersion) -> Void)?

  /// - Parameters:
  ///   - versions: newest first. The first one is the current version.
  ///   - selection: the id of the version in view.
  ///   - onRestore: adds a button to the chosen version, unless it is the current one.
  public init(_ versions: [LiteVersion], selection: Binding<String?>, onRestore: ((LiteVersion) -> Void)? = nil) {
    self.versions = versions
    _selection = selection
    self.onRestore = onRestore
  }

  public var body: some View {
    let shown = versions.filter { !isNamed || $0.name != nil }
    VStack(alignment: .leading, spacing: 0) {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
        Text(labels.versions).font(.headline).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
        Toggle(labels.onlyNamed, isOn: $isNamed).toggleStyle(.lite).font(.body)
      }
      .padding(.horizontal, LiteTokens.Space.s4)
      .padding(.vertical, LiteTokens.Space.s3)
      Line()
      VStack(alignment: .leading, spacing: 0) {
        if shown.isEmpty { Text(labels.noNamedVersions).font(.body).foregroundStyle(LiteTokens.Color.fgMuted).padding(LiteTokens.Space.s6) }
        ForEach(Array(shown.enumerated()), id: \.element.id) { i, version in
          if let day = version.day, i == 0 || shown[i - 1].day != day { DayHeading(day: day, isFirst: i == 0) }
          row(version)
        }
      }
      .padding(LiteTokens.Space.s2)
    }
    .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
    .chatCard()
  }

  private func row(_ version: LiteVersion) -> some View {
    let isChosen = version.id == selection
    let isCurrent = version.id == versions.first?.id
    let details = [version.name == nil ? nil : version.time, version.summary].compactMap { $0 }
    return VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
      VStack(alignment: .leading, spacing: 2) {
        HStack(spacing: LiteTokens.Space.s2) {
          Text(version.name ?? version.time).font(.body.weight(.medium)).foregroundStyle(LiteTokens.Color.fg)
          if isCurrent { Pill(text: labels.currentVersion, color: LiteTokens.Color.success, background: LiteTokens.Color.successSubtle) }
          Spacer(minLength: 0)
        }
        if !details.isEmpty { Text(details.joined(separator: " · ")).small() }
        ForEach(version.authors) { author in
          HStack(spacing: 6) {
            PersonMark(person: author, size: 20)
            Text(author.name).small()
          }
        }
      }
      .opens { selection = version.id }
      .accessibilityElement(children: .combine)
      .accessibilityAddTraits(isChosen ? .isSelected : [])
      if isChosen, !isCurrent, let onRestore {
        Button { onRestore(version) } label: { Label(labels.restoreVersion, systemImage: "arrow.uturn.backward") }.buttonStyle(.lite(.bordered))
      }
    }
    .padding(.horizontal, LiteTokens.Space.s3)
    .padding(.vertical, LiteTokens.Space.s2)
    .background(isChosen ? LiteTokens.Color.primarySubtle : .clear, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
  }
}
