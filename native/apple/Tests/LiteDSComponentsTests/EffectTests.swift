import SwiftUI
import XCTest

@testable import LiteDSComponents

@MainActor
final class EffectTests: XCTestCase {
  func testTheMapHasLandAndSea() {
    func isLand(_ latitude: Double, _ longitude: Double) -> Bool { Land.at(row: Int((90 - latitude) / 2.5), column: Int((longitude + 180) / 2.5)) }
    XCTAssertTrue(isLand(-25, 134), "Australia")
    XCTAssertTrue(isLand(15, 20), "Chad")
    XCTAssertTrue(isLand(40, -100), "United States")
    XCTAssertFalse(isLand(0, -150), "Pacific")
    XCTAssertFalse(isLand(-20, 80), "Indian Ocean")
    XCTAssertGreaterThan(GlobeSpot.land.count, 1000)
  }

  func testAPlaceTurnsToTheFront() {
    let jakarta = GlobeSpot(LiteGlobePlace(latitude: 0, longitude: 106.8)).turned(-106.8 * .pi / 180, 0)
    XCTAssertEqual(jakarta.z, 1, accuracy: 0.001)
    XCTAssertEqual(jakarta.x, 0, accuracy: 0.001)
  }

  func testAnArcStartsAndEndsOnTheGroundAndRisesBetween() throws {
    let arc = GlobeSpot.arc(LiteGlobeArc(from: LiteGlobePlace(latitude: 0, longitude: 0), to: LiteGlobePlace(latitude: 0, longitude: 90)))
    func height(_ spot: GlobeSpot) -> Double { (spot.x * spot.x + spot.y * spot.y + spot.z * spot.z).squareRoot() }
    XCTAssertEqual(height(try XCTUnwrap(arc.first)), 1, accuracy: 0.001)
    XCTAssertEqual(height(try XCTUnwrap(arc.last)), 1, accuracy: 0.001)
    XCTAssertGreaterThan(height(arc[20]), 1.1)
  }

  func testSmallCardsFillTheHolesNextToLargeOnes() {
    let spans = [(columns: 2, rows: 1), (columns: 2, rows: 1), (columns: 1, rows: 1)]
    let wide = BentoPlan(spans, columns: 3)
    XCTAssertEqual(wide.cells.map(\.row), [0, 1, 0])
    XCTAssertEqual(wide.cells.map(\.column), [0, 0, 2])
    XCTAssertEqual(wide.rows, 2)
    let narrow = BentoPlan([(columns: 2, rows: 3), (columns: 1, rows: 1)], columns: 1)
    XCTAssertEqual(narrow.cells.map(\.columns), [1, 1])
    XCTAssertEqual(narrow.rows, 2)
  }

  func testLettersKeepTheirPlaceInTheNextWord() {
    let saving = Set(LiteTextMorph.glyphs("Saving").map(\.id))
    XCTAssertEqual(LiteTextMorph.glyphs("Saved").map(\.id).filter(saving.contains), ["S1", "a1", "v1"])
    XCTAssertEqual(LiteTextMorph.glyphs("see").map(\.id), ["s1", "e1", "e2"])
  }

  func testConfettiComesDownAgain() {
    let bit = ConfettiBit(spread: 0)
    XCTAssertLessThan(bit.place(after: 0.1).y, 0)
    XCTAssertGreaterThan(bit.place(after: 2.6).y, bit.place(after: 1.6).y)
  }

  func testTheShareOfARoundIsNeverBelowZero() {
    XCTAssertEqual(share(2.25), 0.25, accuracy: 0.0001)
    XCTAssertEqual(share(-0.25), 0.75, accuracy: 0.0001)
    XCTAssertEqual(easeInOut(0.5), 0.5, accuracy: 0.0001)
  }
}
