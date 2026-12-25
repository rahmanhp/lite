import SwiftUI
import XCTest

@testable import LiteDSComponents

final class PageTests: XCTestCase {
  func testTheCountdownRoundsUpAndEndsAtZero() {
    let now = Date(timeIntervalSince1970: 1000)
    XCTAssertEqual(LiteCountdown.left(until: now.addingTimeInterval(59.2), at: now), 60)
    XCTAssertEqual(LiteCountdown.left(until: now.addingTimeInterval(-5), at: now), 0)
  }

  func testTheLargestUnitTakesTheRest() {
    XCTAssertEqual(LiteCountdown.values(93_784, [.days, .hours, .minutes, .seconds]), [1, 2, 3, 4])
    XCTAssertEqual(LiteCountdown.values(93_784, [.hours, .minutes]), [26, 3])
    XCTAssertEqual(LiteCountdown.clock([2, 4, 9]), "2:04:09")
    XCTAssertEqual(LiteCountdown.clock([4, 9]), "04:09")
  }

  func testIconsGrowNearThePointer() {
    XCTAssertEqual(LiteDock.scale(at: 24, pointer: nil), 1)
    XCTAssertEqual(LiteDock.scale(at: 24, pointer: 24), 1.4, accuracy: 0.001)
    XCTAssertEqual(LiteDock.scale(at: 24, pointer: 200), 1)
  }

  func testReadingGoesFromZeroToOne() {
    XCTAssertEqual(LiteReadingView<Text>.share(scrolled: 200, height: 900, room: 500), 0.5)
    XCTAssertEqual(LiteReadingView<Text>.share(scrolled: 900, height: 900, room: 500), 1)
    XCTAssertEqual(LiteReadingView<Text>.share(scrolled: 0, height: 300, room: 500), 0)
  }

  func testActionsThatDoNotFitGoIntoTheMenu() {
    XCTAssertEqual(LiteActionBar.shown(3, room: 3), 3)
    XCTAssertEqual(LiteActionBar.shown(5, room: 4), 3)
  }

  func testTheToolbarStaysInsideAndGoesUnderAtTheTop() {
    let bar = CGSize(width: 120, height: 40)
    let selection = CGRect(x: 0, y: 10, width: 40, height: 20)
    XCTAssertEqual(LiteToolbarPlace.origin(bar: bar, selection: selection, width: 300, top: 100), CGPoint(x: 0, y: -38))
    XCTAssertEqual(LiteToolbarPlace.origin(bar: bar, selection: selection, width: 300, top: 0), CGPoint(x: 0, y: 38))
  }

  func testARowStaysOpenPastTheMiddle() {
    XCTAssertEqual(SwipeMath.rest(-90, 2), -160)
    XCTAssertEqual(SwipeMath.rest(-70, 2), 0)
    XCTAssertTrue(SwipeMath.isFull(-250, 400))
    XCTAssertFalse(SwipeMath.isFull(-200, 400))
  }

  func testTheTourStandsUnderItsTargetOrOverIt() {
    let card = CGSize(width: 200, height: 100)
    let room = CGSize(width: 400, height: 600)
    XCTAssertEqual(TourMath.origin(card: card, target: CGRect(x: 0, y: 20, width: 40, height: 40), room: room), CGPoint(x: 12, y: 72))
    XCTAssertEqual(TourMath.origin(card: card, target: CGRect(x: 180, y: 540, width: 40, height: 40), room: room), CGPoint(x: 100, y: 428))
    XCTAssertEqual(TourMath.origin(card: card, target: nil, room: room), CGPoint(x: 100, y: 250))
  }

  @MainActor
  func testTheCropStaysInsideThePicture() throws {
    let context = try XCTUnwrap(
      CGContext(
        data: nil, width: 400, height: 200, bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpaceCreateDeviceRGB(),
        bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
      )
    )
    let state = LiteImageCropperState(try XCTUnwrap(context.makeImage()))
    XCTAssertEqual(state.area, CGRect(x: 100, y: 0, width: 200, height: 200))
    state.move(by: CGSize(width: 500, height: 500))
    XCTAssertEqual(state.area, CGRect(x: 200, y: 0, width: 200, height: 200))
    state.zoom(to: 10)
    XCTAssertEqual(state.zoom, 4)
    XCTAssertEqual(state.crop()?.width, 50)
  }

  func testAnotherFieldKeepsAComparisonThatFits() {
    let name = LiteFilterField(id: "name", label: "Name")
    let status = LiteFilterField(id: "status", label: "Status", type: .select, options: [(id: "open", label: "Open")])
    let total = LiteFilterField(id: "total", label: "Total", type: .number)
    let rule = LiteFilterRule(id: "1", field: "name", comparison: .is, value: "x")
    XCTAssertEqual(rule.moved(to: status), LiteFilterRule(id: "1", field: "status", comparison: .is))
    XCTAssertEqual(rule.moved(to: total).comparison, .equals)
    XCTAssertEqual(LiteFilterRule.first(of: [name]).comparison, .contains)
  }

  func testAFilterCanBeSaved() throws {
    let filter = LiteFilterGroup(
      id: "root", items: [.rule(LiteFilterRule(id: "1", field: "total", comparison: .more, value: "500")), .group(LiteFilterGroup(id: "2", matchesAll: false))]
    )
    XCTAssertEqual(try JSONDecoder().decode(LiteFilterGroup.self, from: JSONEncoder().encode(filter)), filter)
  }

  func testDaysAreThePlainOnes() throws {
    XCTAssertEqual(FilterDay.text(try XCTUnwrap(FilterDay.date("2027-01-31"))), "2027-01-31")
    XCTAssertNil(FilterDay.date(""))
  }

  func testTheWordsCount() {
    let labels = LiteNavigationLabels()
    XCTAssertEqual(labels.days(1), "day")
    XCTAssertEqual(labels.days(2), "days")
    XCTAssertEqual(labels.counter(1, 3), "1 of 3")
    XCTAssertEqual(LiteThemeChoice.system.colorScheme, nil)
  }
}
