import LiteDS
import SwiftUI

/// The color of a kind of thing: an event, a task, a column. Say in words what it means too.
public enum LiteDataTone: Sendable, CaseIterable {
  case neutral, blue, green, amber, red, cyan

  /// The color itself, for dots, edges and bars without text.
  var solid: Color {
    switch self {
    case .neutral: return LiteTokens.Color.fgMuted
    case .blue: return LiteTokens.Color.link
    case .green: return LiteTokens.Color.success
    case .amber: return LiteTokens.Color.warning
    case .red: return LiteTokens.Color.danger
    case .cyan: return LiteTokens.Color.info
    }
  }

  /// The quiet background for text in the ``solid`` color.
  var soft: Color {
    switch self {
    case .neutral: return LiteTokens.Color.muted
    case .blue: return LiteTokens.Color.primarySubtle
    case .green: return LiteTokens.Color.successSubtle
    case .amber: return LiteTokens.Color.warningSubtle
    case .red: return LiteTokens.Color.dangerSubtle
    case .cyan: return LiteTokens.Color.infoSubtle
    }
  }
}

/// Somebody who takes part. The picture is optional; without it the letters of the name are shown.
public struct LitePerson: Identifiable, Sendable {
  public let id: String
  public var name: String
  public var details: String?
  public var picture: Image?

  public init(id: String, name: String, details: String? = nil, picture: Image? = nil) {
    self.id = id
    self.name = name
    self.details = details
    self.picture = picture
  }
}

/// The words the data and collaboration components say by themselves. Change the ones you need once, on the view around them,
/// for another language or tone: `.liteDataLabels(labels)`. Words they share with the chat, such as Copy and Send, come from
/// ``LiteChatLabels``.
public struct LiteDataLabels: Sendable {
  public var done = "Done"
  public var now = "Now"
  public var later = "Later"
  public var previousSlide = "Previous slide"
  public var nextSlide = "Next slide"
  public var slide: @Sendable (_ number: Int, _ count: Int) -> String = { "Slide \($0) of \($1)" }
  public var moveUp = "Move up"
  public var moveDown = "Move down"
  public var moved: @Sendable (_ name: String, _ place: Int, _ count: Int) -> String = { "\($0) is at position \($1) of \($2)" }
  public var compare = "Compare the images"
  public var before = "Before"
  public var after = "After"
  public var notSet = "Not set"
  public var copyItem: @Sendable (_ name: String) -> String = { "Copy \($0)" }
  public var included = "Included"
  public var notIncluded = "Not included"
  public var json = "JSON"
  public var openAll = "Open all"
  public var closeAll = "Close all"
  public var items: @Sendable (_ count: Int) -> String = { $0 == 1 ? "1 item" : "\($0) items" }
  public var keys: @Sendable (_ count: Int) -> String = { $0 == 1 ? "1 key" : "\($0) keys" }
  public var showMore: @Sendable (_ count: Int) -> String = { "Show \($0) more" }
  public var play = "Play"
  public var pause = "Pause"
  public var back15 = "Back 15 seconds"
  public var forward15 = "Forward 15 seconds"
  public var position = "Position"
  public var speed = "Speed"
  public var mediaFailed = "This can’t be played"
  public var view = "View"
  public var month = "Month"
  public var week = "Week"
  public var list = "List"
  public var today = "Today"
  public var previous = "Previous"
  public var next = "Next"
  public var allDay = "All day"
  public var nothingPlanned = "Nothing planned"
  public var events: @Sendable (_ count: Int) -> String = { $0 == 1 ? "1 event" : "\($0) events" }
  public var schedule = "Schedule"
  public var days = "Days"
  public var weeks = "Weeks"
  public var months = "Months"
  public var percentDone: @Sendable (_ percent: Int) -> String = { "\($0)% done" }
  public var afterTasks: @Sendable (_ names: [String]) -> String = { "after \($0.joined(separator: " and "))" }
  public var dayEarlier = "Move one day earlier"
  public var dayLater = "Move one day later"
  public var endEarlier = "End one day earlier"
  public var endLater = "End one day later"
  public var moveTo = "Move to"
  public var noCards = "No cards"
  public var cards: @Sendable (_ count: Int) -> String = { $0 == 1 ? "1 card" : "\($0) cards" }
  public var overLimit = "Over the limit"
  public var addCard: @Sendable (_ column: String) -> String = { "Add a card to \($0)" }
  public var movedTo: @Sendable (_ name: String, _ column: String, _ place: Int, _ count: Int) -> String = {
    "\($0) is in \($1), at position \($2) of \($3)"
  }
  public var showPeople: @Sendable (_ count: Int, _ name: String) -> String = { "Show the \($0) people under \($1)" }
  public var hidePeople: @Sendable (_ count: Int, _ name: String) -> String = { "Hide the \($0) people under \($1)" }
  public var rank: @Sendable (_ place: Int) -> String = { "Rank \($0)" }
  public var up: @Sendable (_ places: Int) -> String = { "Up \($0)" }
  public var down: @Sendable (_ places: Int) -> String = { "Down \($0)" }
  public var samePlace = "Same place"
  public var you = "You"
  public var allFiles = "All files"
  public var searchFolder = "Search this folder"
  public var showAsGrid = "Show as a grid"
  public var showAsList = "Show as a list"
  public var newFolder = "New folder"
  public var rename = "Rename"
  public var delete = "Delete"
  public var name = "Name"
  public var emptyFolder = "This folder is empty"
  public var nothingFound = "Nothing found"
  public var addRow = "Add a row"
  public var row: @Sendable (_ number: Int) -> String = { "Row \($0)" }
  public var undo = "Undo"
  public var cardsLeft: @Sendable (_ count: Int) -> String = { "\($0) left" }
  public var deckEmpty = "That was the last one"
  public var reply = "Reply"
  public var writeReply = "Write a reply"
  public var save = "Save"
  public var cancel = "Cancel"
  public var edit = "Edit"
  public var edited = "Edited"
  public var resolve = "Resolve"
  public var openAgain = "Open again"
  public var resolved = "Resolved"
  public var moreReplies: @Sendable (_ count: Int) -> String = { $0 == 1 ? "Show 1 more reply" : "Show \($0) more replies" }
  public var new = "New"
  public var addReaction = "Add a reaction"
  public var reactions: @Sendable (_ emoji: String, _ count: Int) -> String = {
    $1 == 1 ? "\($0) 1 reaction" : "\($0) \($1) reactions"
  }
  public var here: @Sendable (_ count: Int) -> String = { $0 == 1 ? "1 person here" : "\($0) people here" }
  public var active = "Active"
  public var away = "Away"
  public var follow = "Follow"
  public var following = "Following"
  public var versions = "Version history"
  public var onlyNamed = "Only named versions"
  public var currentVersion = "Current"
  public var restoreVersion = "Restore this version"
  public var noNamedVersions = "No named versions yet"

  /// The English words.
  public init() {}
}

private struct LiteDataLabelsKey: EnvironmentKey {
  static let defaultValue = LiteDataLabels()
}

extension EnvironmentValues {
  var liteDataLabels: LiteDataLabels {
    get { self[LiteDataLabelsKey.self] }
    set { self[LiteDataLabelsKey.self] = newValue }
  }
}

extension View {
  /// Your own words for the data and collaboration components inside this view.
  public func liteDataLabels(_ labels: LiteDataLabels) -> some View {
    environment(\.liteDataLabels, labels)
  }
}

// MARK: - Pieces the data and collaboration components share

/// Colors that tell people apart: the same in Light and Dark, and dark enough for white text.
let personColors = [
  LiteTokens.Primitive.blue600, LiteTokens.Primitive.red600, LiteTokens.Primitive.green600,
  LiteTokens.Primitive.amber600, LiteTokens.Primitive.cyan600, LiteTokens.Primitive.neutral600,
]

func initials(_ name: String) -> String {
  let words = name.split(separator: " ")
  return ((words.first?.prefix(1) ?? "") + (words.count > 1 ? words[words.count - 1].prefix(1) : "")).uppercased()
}

/// The picture of somebody, or the letters of the name.
struct PersonMark: View {
  let person: LitePerson
  let size: CGFloat
  /// A ring around it in this color.
  var ring: Color?

  var body: some View {
    ZStack {
      if let picture = person.picture {
        picture.resizable().scaledToFill()
      } else {
        LiteTokens.Color.primarySubtle
        Text(initials(person.name)).font(.system(size: size * 0.36, weight: .semibold)).foregroundStyle(LiteTokens.Color.link)
      }
    }
    .frame(width: inner, height: inner)
    .clipShape(Circle())
    .padding(ring == nil ? 0 : 3)
    .overlay { if let ring { Circle().strokeBorder(ring, lineWidth: 2) } }
    .accessibilityHidden(true)
  }

  private var inner: CGFloat { ring == nil ? size : size - 6 }
}

struct Dot: View {
  let color: Color
  var size: CGFloat = 8

  var body: some View {
    Circle().fill(color).frame(width: size, height: size).accessibilityHidden(true)
  }
}

struct Line: View {
  var body: some View {
    Rectangle().fill(LiteTokens.Color.line).frame(height: LiteTokens.Border.default)
  }
}

/// A small rounded label, such as Current.
struct Pill: View {
  let text: String
  var color = LiteTokens.Color.link
  var background = LiteTokens.Color.primarySubtle

  var body: some View {
    Text(text)
      .font(.caption.weight(.medium))
      .foregroundStyle(color)
      .lineLimit(1)
      .padding(.horizontal, LiteTokens.Space.s2)
      .padding(.vertical, 2)
      .background(background, in: Capsule())
  }
}

/// Three dots that open a menu.
struct MoreMenu<Items: View>: View {
  let label: String
  @ViewBuilder let items: Items

  var body: some View {
    Menu {
      items
    } label: {
      Image(systemName: "ellipsis")
        .foregroundStyle(LiteTokens.Color.fgMuted)
        .frame(width: LiteTokens.Platform.sizeTarget, height: LiteTokens.Platform.sizeTarget)
        .contentShape(Rectangle())
    }
    .menuStyle(.borderlessButton)
    .menuIndicator(.hidden)
    .fixedSize()
    .accessibilityLabel(label)
  }
}

extension View {
  func small(_ color: Color = LiteTokens.Color.fgMuted) -> some View { font(ChatMetrics.caption).foregroundStyle(color) }

  /// Tappable as a whole when there is something to do.
  @ViewBuilder
  func opens(_ action: (() -> Void)?) -> some View {
    if let action {
      Button(action: action) { contentShape(Rectangle()) }.buttonStyle(.plain)
    } else {
      self
    }
  }

  /// A small panel next to a button, on iPhone too.
  func panel<Content: View>(isPresented: Binding<Bool>, @ViewBuilder content: @escaping () -> Content) -> some View {
    popover(isPresented: isPresented) {
      if #available(iOS 16.4, macOS 13.3, *) {
        content().presentationCompactAdaptation(.popover)
      } else {
        content()
      }
    }
  }

  /// Reads the height of a row, by its id.
  func rowHeight(_ id: String) -> some View {
    background(GeometryReader { Color.clear.preference(key: DataHeights.self, value: [id: $0.size.height]) })
  }

  /// Put on what is inside a horizontal scroll view, to know how far it is scrolled.
  func readsScroll(in space: String) -> some View {
    background(GeometryReader { Color.clear.preference(key: ScrolledBy.self, value: -$0.frame(in: .named(space)).minX) })
  }
}

struct DataHeights: PreferenceKey {
  static let defaultValue: [String: CGFloat] = [:]
  static func reduce(value: inout [String: CGFloat], nextValue: () -> [String: CGFloat]) { value.merge(nextValue()) { $1 } }
}

struct ScrolledBy: PreferenceKey {
  static let defaultValue: CGFloat = 0
  static func reduce(value: inout CGFloat, nextValue: () -> CGFloat) { value = max(value, nextValue()) }
}
