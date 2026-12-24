import SwiftUI
import XCTest

@testable import LiteDSComponents

final class LiteComponentsTests: XCTestCase {
  func testBadgesStopAtTheirMaximum() {
    XCTAssertEqual(LiteBadge.text(for: 99, max: 99), "99")
    XCTAssertEqual(LiteBadge.text(for: 100, max: 99), "99+")
  }

  func testATypedNumberStaysInTheRange() {
    XCTAssertEqual(LiteStepperField.clamp(0, to: 1...10), 1)
    XCTAssertEqual(LiteStepperField.clamp(4, to: 1...10), 4)
    XCTAssertEqual(LiteStepperField.clamp(40, to: 1...10), 10)
  }
}
