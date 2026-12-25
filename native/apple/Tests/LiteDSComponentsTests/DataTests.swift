import SwiftUI
import XCTest

@testable import LiteDSComponents

@MainActor
final class DataTests: XCTestCase {
  func testJSONKeepsTheOrderOfTheKeysAndTheWayNumbersAreWritten() throws {
    let part = try XCTUnwrap(JSONPart(#"{"b": 1.50, "a": [true, null, "x\n\u00e9"], "c": {}}"#))
    XCTAssertEqual(part.children.map(\.key), ["b", "a", "c"])
    XCTAssertEqual(part.children[0].value, .word("1.50"))
    XCTAssertEqual(part.children[1].value, .items([.word("true"), .word("null"), .text("x\né")]))
    XCTAssertEqual(part.branches(), ["", "/a", "/c"])
    XCTAssertNil(JSONPart(#"{"a": 1,}"#))
    XCTAssertNil(JSONPart("[1] 2"))
  }

  func testJSONShowsLongBranchesInPages() throws {
    let part = try XCTUnwrap(JSONPart("[1,2,3,4,5]"))
    XCTAssertEqual(LiteJSONViewer.rows(part, open: [:], openLevels: 1, shown: [:], pageSize: 2).count, 5)
    XCTAssertEqual(LiteJSONViewer.rows(part, open: [:], openLevels: 0, shown: [:], pageSize: 2).count, 1)
  }

  func testSortableListStopsAtFixedItems() {
    let items = [
      LiteSortableItem(id: "a", title: "A"), LiteSortableItem(id: "b", title: "B"), LiteSortableItem(id: "c", title: "C", isFixed: true),
    ]
    XCTAssertEqual(LiteSortableList.moved(items, id: "a", by: 1)?.map(\.id), ["b", "a", "c"])
    XCTAssertNil(LiteSortableList.moved(items, id: "b", by: 1))
    XCTAssertNil(LiteSortableList.moved(items, id: "a", by: -1))
  }

  func testTheSameScoreHasTheSamePlace() {
    let entries = [("a", 5.0), ("b", 9), ("c", 5), ("d", 1)].map { LiteLeaderboardEntry(LitePerson(id: $0.0, name: $0.0), score: $0.1) }
    let board = LiteLeaderboard(entries)
    XCTAssertEqual(entries.map(board.place), [2, 1, 2, 4])
  }

  func testCardsMoveInTheirColumnAndToAnother() {
    let columns = [
      LiteKanbanColumn(id: "todo", title: "To do", cards: ["a", "b", "c"].map { LiteKanbanCard(id: $0, title: $0) }),
      LiteKanbanColumn(id: "done", title: "Done"),
    ]
    func order(_ card: String, _ column: String, _ at: Int) -> [[String]]? {
      LiteKanban.moved(columns, card: card, to: column, before: at)?.map { $0.cards.map(\.id) }
    }
    XCTAssertEqual(order("a", "todo", 2), [["b", "a", "c"], []])
    XCTAssertEqual(order("c", "todo", 0), [["c", "a", "b"], []])
    XCTAssertEqual(order("a", "todo", 3), [["b", "c", "a"], []])
    XCTAssertEqual(order("b", "done", 9), [["a", "c"], ["b"]])
    XCTAssertNil(order("x", "done", 0))
  }

  func testThePathOfAFolderStopsWhenFoldersPointAtEachOther() {
    let files = [
      LiteFile(id: "a", name: "A", kind: .folder), LiteFile(id: "b", name: "B", kind: .folder, parent: "a"),
      LiteFile(id: "x", name: "X", kind: .folder, parent: "y"), LiteFile(id: "y", name: "Y", kind: .folder, parent: "x"),
    ]
    XCTAssertEqual(LiteFileManager.path(files, to: "b").map(\.id), ["a", "b"])
    XCTAssertEqual(LiteFileManager.path(files, to: nil).count, 0)
    XCTAssertLessThanOrEqual(LiteFileManager.path(files, to: "x").count, files.count)
  }

  func testAReactionGoesOnAndOff() {
    let start = [LiteReaction("👍", count: 2), LiteReaction("🎉", count: 1, isMine: true)]
    XCTAssertEqual(LiteReactionBar.toggled(start, "👍").first, LiteReaction("👍", count: 3, isMine: true))
    XCTAssertEqual(LiteReactionBar.toggled(start, "🎉"), [LiteReaction("👍", count: 2)])
    XCTAssertEqual(LiteReactionBar.toggled(start, "👀").last, LiteReaction("👀", count: 1, isMine: true))
  }

  func testInitialsUseTheFirstAndTheLastWord() {
    XCTAssertEqual(["Ayu Pratama", "Budi", "Ana Maria de Souza", ""].map(initials), ["AP", "B", "AS", ""])
  }
}
