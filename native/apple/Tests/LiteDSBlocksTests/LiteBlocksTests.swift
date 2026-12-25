import SwiftUI
import XCTest

@testable import LiteDSBlocks

@MainActor
final class LiteBlocksTests: XCTestCase {
  func testACodeHasOnlyDigitsAndNoMoreThanFit() {
    XCTAssertEqual(LiteTwoStepBlock.digits(in: "48 21-93 7"), "482193")
    XCTAssertEqual(LiteTwoStepBlock.digits(in: "code"), "")
  }

  func testTheTimeUntilANewCodeHasTwoDigits() {
    XCTAssertEqual(LiteTwoStepContent().resendIn(65), "Resend code in 1:05")
  }

  func testTheListIsFilteredByTextAndGroup() {
    let customers = LiteFilteredListContent().customers
    func names(_ query: String, _ filter: String?) -> [String] {
      LiteFilteredListBlock.found(customers, query: query, filter: filter).map(\.name)
    }
    XCTAssertEqual(names("", nil).count, customers.count)
    XCTAssertEqual(names(" jakarta ", nil), ["Andi Pratama", "Citra Lestari", "Eko Saputra"])
    XCTAssertEqual(names("jakarta", "Archived"), ["Citra Lestari"])
    XCTAssertEqual(names("nobody", nil), [])
  }

  func testAWorkEmailHasADomain() {
    XCTAssertEqual(LiteSingleSignOnBlock.domain(of: " Ana@Example.com "), "example.com")
    XCTAssertNil(LiteSingleSignOnBlock.domain(of: "ana@example"))
    XCTAssertNil(LiteSingleSignOnBlock.domain(of: "ana@example."))
    XCTAssertNil(LiteSingleSignOnBlock.domain(of: "@example.com"))
  }

  func testAThemeBecomesTheColorSchemeOfTheApp() {
    XCTAssertNil(LiteThemeChoice.system.colorScheme)
    XCTAssertEqual(LiteThemeChoice.dark.colorScheme, .dark)
  }

  #if os(macOS)
  func testAnEmailNeedsADomain() {
    XCTAssertTrue(LiteSignUpBlock.isEmail(" ana@example.com "))
    XCTAssertFalse(LiteSignUpBlock.isEmail("ana@example"))
  }
  #endif
}
