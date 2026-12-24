import SwiftUI
import XCTest

@testable import LiteDSComponents

@MainActor
final class ChatTests: XCTestCase {
  private struct Message: Identifiable {
    let id: String
  }

  func testATurnIsAQuestionWithItsReplies() {
    let result = turns(of: ["a", "q1", "b", "c", "q2"].map(Message.init)) { $0.id.hasPrefix("q") }
    XCTAssertEqual(result.map { $0.messages.map(\.id) }, [["a"], ["q1", "b", "c"], ["q2"]])
  }

  func testConversationsAreGroupedByDate() throws {
    var calendar = Calendar(identifier: .gregorian)
    calendar.timeZone = try XCTUnwrap(TimeZone(identifier: "UTC"))
    let now = try XCTUnwrap(calendar.date(from: DateComponents(year: 2026, month: 3, day: 20, hour: 12)))
    let items = [40, 3, 0, 1, 7].map { LiteConversationItem(id: "\($0)", title: "Chat", date: now.addingTimeInterval(-Double($0) * 86_400)) }
    let groups = groupByDate(items, now: now, labels: LiteChatLabels(), calendar: calendar)
    XCTAssertEqual(groups.prefix(3).map(\.title), ["Today", "Yesterday", "Last 7 days"])
    XCTAssertEqual(groups.map { $0.items.map(\.id) }, [["0"], ["1"], ["3", "7"], ["40"]])
  }

  func testAnswersKeepTheirOwnOrder() {
    XCTAssertEqual(LiteClarifyingQuestion.picked([2, 0], from: ["Monday", "Tuesday", "Friday"]), ["Monday", "Friday"])
  }

  func testTheContextWarnsBeforeItIsFull() {
    XCTAssertEqual(LiteContextMeter(used: 79, total: 100).level, .normal)
    XCTAssertEqual(LiteContextMeter(used: 80, total: 100).level, .high)
    XCTAssertEqual(LiteContextMeter(used: 300, total: 200).level, .full)
    XCTAssertEqual(LiteContextMeter(used: 1, total: 0).fraction, 0)
  }

  func testSendNeedsText() {
    func canSend(_ text: String) -> Bool { LitePromptInput(text: .constant(text), onSend: {}).canSend }
    XCTAssertFalse(canSend(" \n"))
    XCTAssertTrue(canSend("Hello"))
  }

  func testASourceShowsItsSite() throws {
    let url = try XCTUnwrap(URL(string: "https://www.example.com/plans"))
    XCTAssertEqual(LiteSource("Plans", url: url).address, "example.com/plans")
  }
}
