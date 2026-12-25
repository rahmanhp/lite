import LiteDS
import LiteDSComponents
import SwiftUI

extension LiteKanbanColumn {
  /// The example board of ``LiteKanbanBoardBlock``. Keep your own in your state.
  public static var examples: [LiteKanbanColumn] {
    let dina = LitePerson(id: "dina", name: "Dina Kusuma")
    let bima = LitePerson(id: "bima", name: "Bima Surya")
    let nadia = LitePerson(id: "nadia", name: "Nadia Lestari")
    return [
      LiteKanbanColumn(
        id: "todo",
        title: "To do",
        cards: [
          .init(
            id: "photos",
            title: "Choose photos for the team page",
            label: "Content",
            tone: .amber,
            person: nadia,
            note: "12 Jan"
          ),
          .init(id: "forms", title: "Test the forms with a screen reader", label: "Quality", tone: .cyan, person: bima),
        ]
      ),
      LiteKanbanColumn(
        id: "doing",
        title: "In progress",
        tone: .blue,
        limit: 3,
        cards: [
          .init(id: "menu", title: "Menu for small phones", label: "Code", tone: .blue, person: bima, note: "6 Jan"),
          .init(id: "pricing", title: "Rewrite the pricing page", label: "Content", tone: .amber, person: dina, note: "8 Jan"),
        ]
      ),
      LiteKanbanColumn(
        id: "review",
        title: "Review",
        tone: .amber,
        cards: [.init(id: "speed", title: "Load the first page in a second", label: "Code", tone: .blue, person: bima)]
      ),
      LiteKanbanColumn(
        id: "done",
        title: "Done",
        tone: .green,
        cards: [.init(id: "colors", title: "Agree on the colors", label: "Design", tone: .red, person: dina)]
      ),
    ]
  }
}

/// The words of ``LiteKanbanBoardBlock``. The defaults are an example: replace them with your own.
public struct LiteKanbanBoardContent {
  public var title = "Website refresh"
  public var progress: (_ done: Int, _ total: Int) -> String = { "\($0) of \($1) done" }

  public init() {
    #if os(macOS)
    title = "Website Refresh"
    #endif
  }
}

/// One project as a board. Cards move between columns, and one press shows the tasks of one person.
public struct LiteKanbanBoardBlock: View {
  /// The person whose tasks are in view, or nil for all.
  @State private var chosen: String?
  @Binding var columns: [LiteKanbanColumn]
  let content: LiteKanbanBoardContent
  let onAdd: (_ columnID: String) -> Void
  let onOpen: (_ cardID: String) -> Void

  /// - Parameter columns: the whole board. The last column holds what is done.
  public init(
    columns: Binding<[LiteKanbanColumn]>,
    content: LiteKanbanBoardContent = LiteKanbanBoardContent(),
    onAdd: @escaping (_ columnID: String) -> Void,
    onOpen: @escaping (_ cardID: String) -> Void
  ) {
    _columns = columns
    self.content = content
    self.onAdd = onAdd
    self.onOpen = onOpen
  }

  private var people: [LitePerson] {
    var seen = Set<String>()
    return columns.flatMap(\.cards).compactMap(\.person).filter { seen.insert($0.id).inserted }.sorted { $0.name < $1.name }
  }

  /// The board with the cards of one person. The hidden cards of other people keep their place.
  private var shown: Binding<[LiteKanbanColumn]> {
    let isShown = { (card: LiteKanbanCard) in chosen == nil || card.person?.id == chosen }
    return Binding(
      get: {
        columns.map { column in
          var column = column
          column.cards = column.cards.filter(isShown)
          return column
        }
      },
      set: { new in
        columns = new.map { column in
          var column = column
          let old = columns.first { $0.id == column.id }?.cards ?? []
          column.cards = Self.merged(column.cards, into: old, isShown: isShown)
          return column
        }
      }
    )
  }

  /// Puts the hidden cards back behind the card they came after.
  static func merged(_ new: [LiteKanbanCard], into old: [LiteKanbanCard], isShown: (LiteKanbanCard) -> Bool) -> [LiteKanbanCard] {
    var cards = new
    for (at, card) in old.enumerated() where !isShown(card) {
      let before = old[..<at].last { one in cards.contains { $0.id == one.id } }
      cards.insert(card, at: before.flatMap { one in cards.firstIndex { $0.id == one.id } }.map { $0 + 1 } ?? 0)
    }
    return cards
  }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        Text(content.progress(columns.last?.cards.count ?? 0, columns.reduce(0) { $0 + $1.cards.count }))
          .foregroundStyle(LiteTokens.Color.fgMuted)
        LiteFilterChips {
          ForEach(people) { person in
            LiteFilterChip(
              String(person.name.prefix { $0 != " " }),
              isOn: Binding(get: { chosen == person.id }, set: { chosen = $0 ? person.id : nil })
            )
          }
        }
        LiteKanban(shown, onAdd: { onAdd($0.id) }, onOpen: { onOpen($0.id) })
      }
      .frame(maxWidth: .infinity, alignment: .leading)
      .padding(LiteTokens.Space.s4)
    }
    .background(LiteTokens.Color.bg)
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
