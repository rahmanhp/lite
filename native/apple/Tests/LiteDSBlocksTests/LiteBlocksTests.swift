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

  func testEachYearOfInvoicesShowsOnce() {
    XCTAssertEqual(LiteBillingHistoryBlock.years(of: LiteBillingHistoryContent().invoices), ["2026", "2025"])
  }

  func testHelpIsFoundByWord() {
    let articles = LiteHelpCenterContent().articles
    XCTAssertEqual(LiteHelpCenterBlock.found(articles, query: " Plan "), ["Change your plan"])
    XCTAssertEqual(LiteHelpCenterBlock.found(articles, query: ""), articles)
  }

  #if os(macOS)
  func testCSVCellsCanHoldCommasQuotesAndLines() {
    let rows = LiteCsvImportBlock.cells(in: "Name, Email\r\n\"Putri, Ana\",ana@example.com\n\n\"A \"\"B\"\"\",\"one\ntwo\"\n")
    XCTAssertEqual(rows, [["Name", "Email"], ["Putri, Ana", "ana@example.com"], ["A \"B\"", "one\ntwo"]])
  }

  func testAFieldTakesOneColumn() {
    XCTAssertEqual(LiteCsvImportBlock.guess(["Full name", "E-mail", "Job", "Username", "City"]), [.name, .email, .role, nil, nil])
  }

  func testAnOrderAddsUpItsItems() {
    XCTAssertEqual(LiteExpandableTableContent().orders.map(\.total), [68, 35, 54])
  }

  func testChangedPermissionsAreCounted() {
    let old = LiteRolePermission.examples
    var new = old
    new[0].roles.remove("Viewer")
    new[4].roles.insert("Editor")
    XCTAssertEqual(LiteRolesPermissionsBlock.changes(from: old, to: new), 2)
    XCTAssertEqual(LiteRolesPermissionsBlock.changes(from: old, to: old), 0)
  }

  func testAnEmailNeedsADomain() {
    XCTAssertTrue(LiteSignUpBlock.isEmail(" ana@example.com "))
    XCTAssertFalse(LiteSignUpBlock.isEmail("ana@example"))
  }
  #endif
}
