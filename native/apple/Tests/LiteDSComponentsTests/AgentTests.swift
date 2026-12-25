import SwiftUI
import XCTest

@testable import LiteDSComponents

@MainActor
final class AgentTests: XCTestCase {
  func testTimesAreShort() {
    XCTAssertEqual([0.85, 4.2, 4, 59.99, 72].map(formatDuration), ["850ms", "4.2s", "4s", "1m", "1m 12s"])
    XCTAssertEqual([75, 3675].map(formatClock), ["1:15", "1:01:15"])
  }

  func testAxisStepsAreRound() {
    XCTAssertEqual(ticks(7.3), [0, 2, 4, 6])
    XCTAssertEqual(ticks(0.001), [0])
  }

  func testDiffKeepsEqualLinesAndMarksTheChangedPart() throws {
    let lines = diffLines("a\nconst x = 1;\nc\n", "a\nconst x = 22;\nc\nd\n")
    XCTAssertEqual(lines.map(\.kind), [.same, .remove, .add, .same, .add])
    XCTAssertEqual(try Array(lines[1].text)[XCTUnwrap(lines[1].mark)], ["1"])
    XCTAssertEqual(try Array(lines[2].text)[XCTUnwrap(lines[2].mark)], ["2", "2"])
    XCTAssertEqual(lines.last?.new, 4)
    XCTAssertNil(lines.last?.old)
    XCTAssertEqual(String(lines[2].marked.characters), "const x = 22;")
  }

  func testDiffFoldsLongRunsWithoutChanges() {
    let before = (1...20).map(String.init).joined(separator: "\n")
    let parts = foldLines(diffLines(before, before + "\nnew"), context: 3)
    XCTAssertEqual(parts.map(\.isHidden), [true, false])
    XCTAssertEqual(parts[0].lines.count, 17)
  }

  func testDiffPairsRemovedAndAddedLines() {
    let rows = pairLines(diffLines("one\ntwo\n", "three\n"))
    XCTAssertEqual(rows.map { $0.left?.text }, ["one", "two"])
    XCTAssertEqual(rows.map { $0.right?.text }, ["three", nil])
  }

  func testAnsiColorsAreRead() {
    let parts = ansiParts("\u{1B}[32mok\u{1B}[0m then \u{1B}[1;91mbad\u{1B}[2K")
    XCTAssertEqual(parts, [AnsiPart(text: "ok", color: 32), AnsiPart(text: " then "), AnsiPart(text: "bad", color: 31, isBold: true)])
    let terminal = LiteTerminal([LiteTerminalEntry(id: "1", command: "test", output: "\u{1B}[32mok\u{1B}[0m then\n")])
    XCTAssertEqual(terminal.text, "$ test\nok then")
  }

  func testStackTracesOfSwiftAreRead() {
    let error = parseStack(
      """
      Fatal error: ShopError: The cart is empty
      0   Shop                0x0000000104a3 $s4Shop4CartV5totalSiyF + 44
      1   libswiftCore.dylib  0x00000001a2f0 swift_task + 88
      """
    )
    XCTAssertEqual(error.name, "ShopError")
    XCTAssertEqual(error.message, "The cart is empty")
    XCTAssertEqual(error.frames.first, LiteStackFrame(name: "$s4Shop4CartV5totalSiyF", file: "Shop"))
    XCTAssertEqual(error.frames.map(\.isFromLibrary), [false, true])
    XCTAssertEqual(FrameGroup.groups(error.frames) { $0.isFromLibrary }.map(\.from), [0, 1])
  }

  func testStackTracesOfJavaScriptAreRead() {
    let error = parseStack(
      "TypeError: x is undefined\n    at total (/app/cart.ts:12:7)\n    at /app/node_modules/react/index.js:9:1\nrun@/app/a.js:3:4"
    )
    XCTAssertEqual(error.name, "TypeError")
    XCTAssertEqual(error.frames[0].place, "/app/cart.ts:12:7")
    XCTAssertNil(error.frames[1].name)
    XCTAssertTrue(error.frames[1].isFromLibrary)
    XCTAssertEqual(error.frames[2], LiteStackFrame(name: "run", file: "/app/a.js", line: 3, column: 4))
  }

  func testAClosedAgentHidesTheAgentsItStarted() {
    let agents = [LiteAgentNode(id: "a", name: "A", children: [LiteAgentNode(id: "b", name: "B"), LiteAgentNode(id: "c", name: "C")])]
    XCTAssertEqual(AgentRow.rows(agents, closed: []).map(\.lines), [[], [true], [false]])
    XCTAssertEqual(AgentRow.rows(agents, closed: ["a"]).map(\.id), ["a"])
  }

  func testWorkflowGoesFromFirstToLastEvenWithALoop() {
    let steps = ["a", "b", "c", "d"].map { LiteWorkflowStep(id: $0, title: $0) }
    let links = [("a", "b"), ("a", "c"), ("b", "d"), ("c", "d")].map { LiteWorkflowLink(from: $0.0, to: $0.1) }
    let spots = workflowLayout(steps, links, direction: .down)
    XCTAssertEqual(spots["a"], .zero)
    XCTAssertEqual(spots["d"], CGPoint(x: 0, y: 240))
    XCTAssertEqual(spots["b"]?.y, spots["c"]?.y)
    XCTAssertEqual(workflowLayout(steps, links + [LiteWorkflowLink(from: "d", to: "a")], direction: .right).count, 4)
  }

  func testQueueMovesWithoutDragging() {
    let items = ["a", "b"].map { LiteQueueItem(id: $0, text: $0) }
    XCTAssertEqual(LiteQueue.moved(items, id: "a", by: 1)?.map(\.id), ["b", "a"])
    XCTAssertNil(LiteQueue.moved(items, id: "a", by: -1))
  }

  func testWordsLightUpAsTheyAreSaid() {
    XCTAssertEqual([10, 10.1, 12].map { saidCharacters("Hello there you", start: 10, end: 12, time: $0) }, [0, 6, 15])
  }

  func testTheTranscriptFollowsTheTime() {
    let lines = [0.0, 5, 11].map { LiteTranscriptSegment(id: "\($0)", speaker: "Maya", start: $0, end: $0 + 4, text: "Hello") }
    XCTAssertEqual([0, 6, 90].map { LiteTranscript(lines, time: $0).now }, [0, 1, 2])
    XCTAssertEqual(LiteTranscript(lines).now, 2)
  }
}
