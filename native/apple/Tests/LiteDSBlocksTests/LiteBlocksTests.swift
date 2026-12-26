import SwiftUI
import XCTest

import LiteDSComponents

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

  func testTheStepOfAPlanThatRunsIsATask() {
    let tasks = LiteResearchReportBlock.tasks(LiteResearchReportContent().steps, at: 1)
    XCTAssertEqual(tasks.map(\.status), [.done, .running, .pending, .pending])
    XCTAssertEqual(tasks.map { $0.details != nil }, [false, true, false, false])
  }

  func testAnAgentShowsTheStepsOfTheOnesItStarted() {
    let agents = LiteRunTraceContent().agents
    XCTAssertEqual(LiteRunTraceBlock.ids(of: "lead", in: agents), ["lead", "data", "chart"])
    XCTAssertEqual(LiteRunTraceBlock.ids(of: "chart", in: agents), ["chart"])
    XCTAssertEqual(LiteRunTraceBlock.ids(of: "nobody", in: agents), [])
  }

  func testASuggestionKeepsItsBoldWords() {
    let line = LiteTextBlock(.bullets, runs: [LiteTextRun("On "), LiteTextRun("Friday", style: LiteTextStyle(isBold: true))])
    let words = LiteWritingAssistantBlock.words(line)
    XCTAssertEqual(String(words.characters), "•  On Friday")
    XCTAssertEqual(words.runs.compactMap(\.inlinePresentationIntent).filter { $0 == .stronglyEmphasized }.count, 1)
  }

  func testPeopleAreFoundByEveryFilterTogether() {
    let people = LitePeopleDirectoryContent().people
    XCTAssertEqual(LitePeopleDirectoryBlock.found(people, query: " engineer ").map(\.id), ["citra", "eko"])
    XCTAssertEqual(LitePeopleDirectoryBlock.found(people, query: "", teams: ["Design"], isToday: true).map(\.id), ["ana"])
    XCTAssertEqual(LitePeopleDirectoryBlock.found(people, query: "", teams: ["Design"], cities: ["Surabaya"]).count, 0)
  }

  func testPeopleWithAccessCannotBeAddedAgain() {
    let people = LiteShareDialogContent().people
    let free = LiteShareDialogBlock.free(people, members: [LiteShareMember(people[0], role: nil), LiteShareMember(people[2], role: 1)])
    XCTAssertEqual(free.map(\.id), ["bima", "dina", "eko"])
  }

  func testProductsAreSorted() {
    let products = LiteProductCatalogContent().products
    XCTAssertEqual(LiteProductCatalogBlock.sorted(products, by: .popular).first?.id, "notebook")
    XCTAssertEqual(LiteProductCatalogBlock.sorted(products, by: .low).map(\.price), [12, 18, 34, 48, 86, 240])
    XCTAssertEqual(LiteProductCatalogBlock.sorted(products, by: .high).first?.id, "chair")
  }

  func testACartCountsEveryPiece() {
    XCTAssertEqual(LiteCartBlock.subtotal(of: LiteCartItem.examples), 96)
  }

  func testCardDigitsAreGroupedButKeptPlain() {
    XCTAssertEqual(LiteCheckoutBlock.digits("4242 42a42 / 1", max: 8), "42424242")
    XCTAssertEqual(LiteCheckoutBlock.grouped("4242424", by: 4, separator: " "), "4242 424")
    XCTAssertEqual(LiteCheckoutBlock.grouped("08", by: 2, separator: " / "), "08")
    XCTAssertEqual(LiteCheckoutBlock.grouped("", by: 2, separator: " / "), "")
  }

  func testAnOrderNeedsEveryDetail() {
    var details = LiteCheckoutDetails(
      email: "ana@example.com",
      country: "ID",
      name: "Ana Putri",
      street: "Jalan Contoh 1",
      city: "Jakarta",
      postalCode: "10110",
      cardNumber: "4242424242424242",
      cardEnd: "0828",
      cardCode: "123"
    )
    XCTAssertTrue(LiteCheckoutBlock.isComplete(details))
    details.city = " "
    XCTAssertFalse(LiteCheckoutBlock.isComplete(details))
  }

  func testReviewsAreFilteredAndSorted() {
    let reviews = LiteReview.examples
    XCTAssertEqual(LiteProductReviewsBlock.shown(reviews, only: nil, order: .low).map(\.stars), [2, 4, 5])
    XCTAssertEqual(LiteProductReviewsBlock.shown(reviews, only: 4, order: .newest).map(\.id), ["b"])
    XCTAssertEqual(LiteProductReviewsBlock.shown(reviews, only: 1, order: .newest).count, 0)
  }

  func testTheFoundWordIsMarkedEveryTime() {
    let marked = LiteSearchPageBlock.marked("Launch the launch", "LAUNCH")
    XCTAssertEqual(String(marked.characters), "Launch the launch")
    XCTAssertEqual(marked.runs.filter { $0.backgroundColor != nil }.count, 2)
    XCTAssertEqual(LiteSearchPageBlock.found(LiteSearchPageContent().results, query: "brand").map(\.id), ["4", "6"])
  }

  func testAnEmailForAMeetingNeedsADomain() {
    XCTAssertTrue(LiteBookMeetingBlock.isEmail(" ana@example.com "))
    XCTAssertFalse(LiteBookMeetingBlock.isEmail("ana@example"))
  }

  func testHiddenCardsKeepTheirPlace() {
    let old = ["a", "b", "c", "d"].map { LiteKanbanCard(id: $0, title: $0) }
    let new = [old[3], old[0]]
    let merged = LiteKanbanBoardBlock.merged(new, into: old) { ["a", "d"].contains($0.id) }
    XCTAssertEqual(merged.map(\.id), ["d", "a", "b", "c"])
  }

  func testAFolderIsDeletedWithWhatIsInIt() {
    let files = LiteFileBrowserBlock.removing("design", from: LiteFile.examples)
    XCTAssertEqual(files.map(\.id), ["contracts", "plan", "budget", "film", "old", "harbor"])
  }

  func testAGoalIsMeasuredAgainstTheTime() {
    XCTAssertEqual(LiteGoal.examples.map { $0.state(elapsed: 9 / 13) }, [.onTrack, .behind, .atRisk, .onTrack])
  }

  func testComparedNumbersAreSumsOrAverages() {
    let numbers = LiteComparedNumber.examples
    XCTAssertEqual(numbers[0].total(numbers[0].now), 48_200)
    XCTAssertEqual(numbers[2].total(numbers[2].now), 36.13, accuracy: 0.01)
    XCTAssertEqual(numbers[3].change(since: 0), 0.17, accuracy: 0.01)
  }

  func testTheFunnelFindsItsBiggestLoss() {
    let groups = LiteFunnelGroup.examples
    XCTAssertEqual(LiteConversionFunnelBlock.counts(groups, chosen: nil), [4540, 3630, 3200, 2650, 1990])
    XCTAssertEqual(LiteConversionFunnelBlock.biggestLoss(LiteConversionFunnelBlock.counts(groups, chosen: nil))?.step, 3)
    XCTAssertEqual(LiteConversionFunnelBlock.biggestLoss(LiteConversionFunnelBlock.counts(groups, chosen: "Computer"))?.step, 0)
  }

  func testMailIsFoundOnlyInTheInbox() {
    var mails = LiteMail.examples
    XCTAssertEqual(LiteMailInboxBlock.found(mails, query: " surya ").map(\.id), ["numbers"])
    mails[0].folder = .archive
    XCTAssertEqual(LiteMailInboxBlock.found(mails, query: "").map(\.id), ["venue", "numbers", "thanks"])
  }

  func testAServiceCountsItsBadDays() {
    let uploads = LiteService.examples[2]
    XCTAssertEqual(uploads.count(.slow), 2)
    XCTAssertEqual(uploads.count(.down), 1)
  }

  #if os(macOS)
  func testASavedViewFiltersTheCustomers() {
    func found(_ filter: LiteFilterGroup) -> [String] {
      LiteSavedCustomer.examples.filter { $0.fits(.group(filter)) }.map(\.name)
    }
    let views = LiteSavedView.examples
    XCTAssertEqual(found(views[0].filter).count, 6)
    XCTAssertEqual(found(views[1].filter), ["Harbor Labs", "Lumen Press"])
    XCTAssertEqual(found(views[2].filter), ["Northwind Studio", "Harbor Labs", "Riverbank School"])
    // A rule without a value is not finished yet, so it hides nothing.
    XCTAssertEqual(found(LiteFilterGroup(items: [.rule(LiteFilterRule(field: "seats", comparison: .less))])).count, 6)
    let either = [
      LiteFilterItem.rule(LiteFilterRule(field: "name", comparison: .contains, value: "kopi")),
      .rule(LiteFilterRule(field: "plan", comparison: .is, value: "Starter")),
    ]
    XCTAssertEqual(found(LiteFilterGroup(matchesAll: false, items: either)), ["Kopi Pagi", "Lumen Press"])
  }

  func testABudgetRowSurvivesTheGrid() {
    let rows = LiteBudgetRow.examples
    XCTAssertEqual(rows.map(LiteEditableSheetBlock.cells).map(LiteEditableSheetBlock.row), rows)
    var cells = LiteEditableSheetBlock.cells(rows[0])
    cells.cells["first"] = "1,250"
    XCTAssertEqual(LiteEditableSheetBlock.row(cells).first, 1250)
  }

  func testCohortsCountByTheirPeople() {
    let average = LiteCohortRetentionBlock.average(LiteCohort.examples)
    XCTAssertEqual(average.count, 5)
    XCTAssertEqual(average[0], 1630 / 2435, accuracy: 0.0001)
    XCTAssertEqual(average[4], 144 / 412, accuracy: 0.0001)
  }

  func testTheLogIsSearchedAndFiltered() {
    let entries = LiteAuditEntry.examples
    XCTAssertEqual(LiteAuditLogBlock.found(entries, query: "bandung", kinds: [], people: []).map(\.id), ["2", "6"])
    XCTAssertEqual(LiteAuditLogBlock.found(entries, query: "", kinds: [0], people: ["nadia"]).map(\.id), ["5"])
  }

  func testAPlanKnowsItsSpareDays() {
    var tasks = LiteProjectTimelineBlock.exampleTasks
    let goal = LiteProjectTimelineBlock.exampleDay(2, 26)
    XCTAssertEqual(LiteProjectTimelineBlock.spare(tasks, goal: goal), 2)
    tasks[5].end = LiteProjectTimelineBlock.exampleDay(3, 1)
    XCTAssertEqual(LiteProjectTimelineBlock.spare(tasks, goal: goal), -3)
  }

  func testAPassageIsMarkedUntilItIsResolved() {
    var part = LiteReviewPart.examples[1]
    let fills = { (part: LiteReviewPart) in
      LiteDocumentReviewBlock.marked(part, isActive: false).runs.filter { $0.swiftUI.backgroundColor != nil }.count
    }
    XCTAssertEqual(fills(part), 1)
    part.isResolved = true
    XCTAssertEqual(fills(part), 0)
  }

  func testAStepComesAfterTheChosenOne() {
    let steps = LiteWorkflowItem.examples
    let new = LiteWorkflowItem(id: "new", kind: .tool, title: "")
    XCTAssertEqual(LiteWorkflowBuilderBlock.adding(new, after: "sort", to: steps).map(\.id), ["form", "sort", "new", "ticket", "send"])
    XCTAssertEqual(LiteWorkflowBuilderBlock.adding(new, after: nil, to: steps).last?.id, "new")
  }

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
