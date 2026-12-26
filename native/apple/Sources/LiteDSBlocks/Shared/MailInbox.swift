import LiteDS
import LiteDSComponents
import SwiftUI

/// Where a ``LiteMail`` is.
public enum LiteMailFolder: Sendable {
  case inbox, archive, trash
}

/// A mail in ``LiteMailInboxBlock``.
public struct LiteMail: Identifiable, Equatable, Sendable {
  public var id: String
  public var from: String
  public var subject: String
  public var time: String
  /// one for each paragraph.
  public var text: [String]
  public var isUnread: Bool
  public var isStarred: Bool
  public var folder: LiteMailFolder

  public init(
    id: String,
    from: String,
    subject: String,
    time: String,
    text: [String],
    isUnread: Bool = false,
    isStarred: Bool = false,
    folder: LiteMailFolder = .inbox
  ) {
    self.id = id
    self.from = from
    self.subject = subject
    self.time = time
    self.text = text
    self.isUnread = isUnread
    self.isStarred = isStarred
    self.folder = folder
  }

  /// The example mails.
  public static let examples = [
    LiteMail(
      id: "press",
      from: "Dina Kusuma",
      subject: "Print proofs for Friday",
      time: "9:41",
      text: [
        "The proofs are in. The blue on page four looks darker than on screen, the rest is fine.",
        "Can you say yes or no before Friday noon? The printer keeps our slot until then.",
      ],
      isUnread: true
    ),
    LiteMail(
      id: "venue",
      from: "Harbor Hall",
      subject: "Your room on 16 January",
      time: "8:15",
      text: [
        "We keep the large room for you from 9:00 to 17:00, with 60 chairs and a screen.",
        "Tell us by 10 January if you also need lunch.",
      ],
      isUnread: true,
      isStarred: true
    ),
    LiteMail(
      id: "numbers",
      from: "Bima Surya",
      subject: "Numbers for the report",
      time: "Yesterday",
      text: [
        "All numbers are in the sheet. The totals are on the second page.",
        "I left a note next to the two that look odd.",
      ]
    ),
    LiteMail(
      id: "thanks",
      from: "Nadia Lestari",
      subject: "Thank you!",
      time: "Monday",
      text: ["The workshop was great, everybody talks about it.", "Shall we do another one in spring?"]
    ),
  ]
}

/// The words of ``LiteMailInboxBlock``. The defaults are an example: replace them with your own.
public struct LiteMailInboxContent {
  public var title = "Mail"
  public var search = "Search mail"
  public var archive = "Archive"
  public var remove = "Delete"
  public var star = "Star"
  public var reply = "Reply"
  public var forward = "Forward"
  public var unread = "Unread"
  public var to = "To you"
  public var archived = "Mail archived"
  public var removed = "Mail deleted"
  public var undo = "Undo"
  public var nothing = "No mail here."
  public var nothingOpen = "Choose a mail to read it here."

  public init() {
    #if os(macOS)
    search = "Search Mail"
    #endif
  }
}

/// A mailbox: search, read and answer. Swipe a mail to archive or delete it, and bring it back when it was a slip. The list and
/// the open mail are side by side on iPad and Mac.
public struct LiteMailInboxBlock: View {
  @State private var query = ""
  /// The mail that was moved last, and what happened to it.
  @State private var moved: (id: String, text: String)?
  @Binding var mails: [LiteMail]
  @State private var openID: String?
  let content: LiteMailInboxContent
  let onReply: (_ mailID: String) -> Void
  let onForward: (_ mailID: String) -> Void

  /// - Parameters:
  ///   - mails: start with ``LiteMail/examples``. Archiving and deleting change the folder of a mail.
  ///   - openID: the mail that is open first.
  public init(
    mails: Binding<[LiteMail]>,
    openID: String? = nil,
    content: LiteMailInboxContent = LiteMailInboxContent(),
    onReply: @escaping (_ mailID: String) -> Void,
    onForward: @escaping (_ mailID: String) -> Void
  ) {
    _mails = mails
    _openID = State(initialValue: openID)
    self.content = content
    self.onReply = onReply
    self.onForward = onForward
  }

  public var body: some View {
    let found = Self.found(mails, query: query)
    NavigationSplitView {
      List(found, selection: $openID) { mail in
        NavigationLink(value: mail.id) { row(mail) }
          .swipeActions(edge: .leading) {
            Button { move(mail.id, to: .archive) } label: { Label(content.archive, systemImage: "archivebox") }
              .tint(LiteTokens.Color.success)
          }
          .swipeActions(edge: .trailing) {
            Button(role: .destructive) { move(mail.id, to: .trash) } label: { Label(content.remove, systemImage: "trash") }
              .tint(LiteTokens.Color.dangerSolid)
          }
      }
      .liteList(.sidebar)
      .overlay {
        if found.isEmpty { Text(content.nothing).foregroundStyle(LiteTokens.Color.fgMuted) }
      }
      .safeAreaInset(edge: .bottom) { undo }
      .searchable(text: $query, placement: .sidebar, prompt: content.search)
      #if os(iOS)
      .liteNavigationBar(content.title)
      #else
      .navigationSplitViewColumnWidth(min: 240, ideal: 280)
      #endif
    } detail: {
      if let mail = mails.first(where: { $0.id == openID && $0.folder == .inbox }) {
        open(mail)
      } else {
        Text(content.nothingOpen)
          .foregroundStyle(LiteTokens.Color.fgMuted)
          .frame(maxWidth: .infinity, maxHeight: .infinity)
          .background(LiteTokens.Color.bg)
          .blockTitle(content.title)
      }
    }
    .navigationSplitViewStyle(.balanced)
    .onChange(of: openID) { id in
      if let id { edit(id) { $0.isUnread = false } }
    }
  }

  /// The mails in the inbox whose sender or subject has the words people look for.
  static func found(_ mails: [LiteMail], query: String) -> [LiteMail] {
    let query = query.trimmingCharacters(in: .whitespaces)
    return mails.filter { mail in
      mail.folder == .inbox && (query.isEmpty || "\(mail.from) \(mail.subject)".localizedCaseInsensitiveContains(query))
    }
  }

  private func edit(_ id: String, _ change: (inout LiteMail) -> Void) {
    if let index = mails.firstIndex(where: { $0.id == id }) { change(&mails[index]) }
  }

  private func move(_ id: String, to folder: LiteMailFolder) {
    withAnimation { edit(id) { $0.folder = folder } }
    moved = (id, folder == .archive ? content.archived : content.removed)
    if openID == id { openID = nil }
  }

  @ViewBuilder
  private var undo: some View {
    if let moved {
      UndoBar(text: moved.text, button: content.undo) {
        withAnimation { edit(moved.id) { $0.folder = .inbox } }
        self.moved = nil
      }
    }
  }

  private func row(_ mail: LiteMail) -> some View {
    VStack(alignment: .leading, spacing: 2) {
      HStack(alignment: .firstTextBaseline, spacing: LiteTokens.Space.s2) {
        if mail.isUnread {
          Circle()
            .fill(LiteTokens.Color.primary)
            .frame(width: LiteTokens.Space.s2, height: LiteTokens.Space.s2)
            .accessibilityLabel(content.unread)
        }
        Text(mail.from).fontWeight(mail.isUnread ? .semibold : .regular).lineLimit(1)
        Spacer(minLength: LiteTokens.Space.s1)
        Text(mail.time).font(.caption).foregroundStyle(.secondary)
      }
      Text(mail.subject).font(.callout.weight(mail.isUnread ? .semibold : .regular)).lineLimit(1)
      Text(mail.text.first ?? "").font(.footnote).foregroundStyle(.secondary).lineLimit(1)
    }
    .padding(.vertical, LiteTokens.Space.s1)
    .accessibilityElement(children: .combine)
  }

  private func open(_ mail: LiteMail) -> some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        Text(mail.subject).font(.title2.weight(.semibold)).accessibilityAddTraits(.isHeader)
        HStack(spacing: LiteTokens.Space.s3) {
          Initials(name: mail.from)
          RowText(title: mail.from, details: "\(content.to) · \(mail.time)")
        }
        ForEach(mail.text, id: \.self) { Text($0).textSelection(.enabled) }
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .frame(maxWidth: .infinity, alignment: .leading)
      .padding(LiteTokens.Space.s4)
    }
    .safeAreaInset(edge: .bottom) {
      HStack(spacing: LiteTokens.Space.s2) {
        Button { onReply(mail.id) } label: { Label(content.reply, systemImage: "arrowshape.turn.up.left") }
          .buttonStyle(.lite(.tinted))
        Button { onForward(mail.id) } label: { Label(content.forward, systemImage: "arrowshape.turn.up.right") }
          .buttonStyle(.lite(.bordered))
        Spacer(minLength: 0)
      }
      .padding(LiteTokens.Space.s4)
      .background(LiteTokens.Color.bg)
    }
    .background(LiteTokens.Color.bg)
    .toolbar {
      ToolbarItemGroup {
        Button { edit(mail.id) { $0.isStarred.toggle() } } label: {
          Label(content.star, systemImage: mail.isStarred ? "star.fill" : "star")
        }
        .accessibilityAddTraits(mail.isStarred ? .isSelected : [])
        .help(content.star)
        Button { move(mail.id, to: .archive) } label: { Label(content.archive, systemImage: "archivebox") }.help(content.archive)
        Button { move(mail.id, to: .trash) } label: { Label(content.remove, systemImage: "trash") }.help(content.remove)
      }
    }
    .blockTitle(content.title)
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

private struct RowText: View {
  let title: String
  let details: String

  var body: some View {
    VStack(alignment: .leading, spacing: 2) {
      Text(title).foregroundStyle(LiteTokens.Color.fg)
      Text(details).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .accessibilityElement(children: .combine)
  }
}

/// The first letters of a name in a circle. They only repeat the name, so VoiceOver skips them.
private struct Initials: View {
  let name: String
  var size = LiteTokens.Space.s8

  var body: some View {
    Text(name.split(separator: " ").prefix(2).compactMap(\.first).map(String.init).joined())
      .font(size > LiteTokens.Space.s10 ? .title2.weight(.medium) : .footnote.weight(.semibold))
      .foregroundStyle(LiteTokens.Color.link)
      .frame(width: size, height: size)
      .background(LiteTokens.Color.primarySubtle, in: Circle())
      .accessibilityHidden(true)
  }
}

/// Says what just happened, with a way back.
private struct UndoBar: View {
  let text: String
  let button: String
  let action: () -> Void

  var body: some View {
    HStack(spacing: LiteTokens.Space.s3) {
      Text(text).accessibilityAddTraits(.updatesFrequently)
      Spacer()
      Button(button, action: action).buttonStyle(.lite(.plain))
    }
    .foregroundStyle(LiteTokens.Color.fg)
    .padding(.leading, LiteTokens.Space.s4)
    .padding(.trailing, LiteTokens.Space.s2)
    .padding(.vertical, LiteTokens.Space.s1)
    .background(LiteTokens.Color.muted, in: RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
    .frame(maxWidth: 440)
    .padding(LiteTokens.Space.s4)
  }
}
