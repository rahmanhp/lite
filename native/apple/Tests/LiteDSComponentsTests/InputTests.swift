import SwiftUI
import XCTest

@testable import LiteDSComponents

final class InputTests: XCTestCase {
  private let people = [LitePerson(id: "1", name: "Maya Putri", details: "Design"), LitePerson(id: "2", name: "Tom Baker")]

  func testCountriesAreKnownByTheirNumber() {
    XCTAssertEqual(Country.of(number: "+62812")?.id, "ID")
    XCTAssertEqual(Country.of(number: "+1202")?.id, "US")
    XCTAssertNil(Country.of(number: "+"))
    XCTAssertGreaterThan(Country.all.count, 200)
    XCTAssertEqual(Country.with("ID")?.flag, "🇮🇩")
    XCTAssertEqual(Country.with("ID")?.grouped("81234567890"), "812 3456 7890")
  }

  func testMoneyFollowsTheLanguage() {
    let dollars = MoneyStyle(currency: "USD", decimals: nil, locale: Locale(identifier: "en_US"))
    XCTAssertEqual(dollars.show("1250000.5"), "1,250,000.5")
    XCTAssertEqual(dollars.read("1,250", allowsNegative: false), "1250")
    XCTAssertEqual(dollars.read("1,250.505", allowsNegative: false), "1250.50")
    XCTAssertEqual(dollars.read("007", allowsNegative: false), "7")
    XCTAssertTrue(dollars.isSymbolFirst)
    let euros = MoneyStyle(currency: "EUR", decimals: nil, locale: Locale(identifier: "de_DE"))
    XCTAssertEqual(euros.show("1250.5"), "1.250,5")
    XCTAssertEqual(euros.read("1.250,5", allowsNegative: false), "1250.5")
    XCTAssertFalse(euros.isSymbolFirst)
  }

  func testNumbersAddWithoutRounding() {
    XCTAssertEqual(sum(0.1, 0.2), 0.3)
    XCTAssertEqual(plainText(2), "2")
    XCTAssertEqual(LiteNumberInput.number("1,5"), 1.5)
  }

  func testPasswordBars() {
    XCTAssertEqual(LitePasswordInput.bars(met: 0, of: 3, isEmpty: true), 0)
    XCTAssertEqual(LitePasswordInput.bars(met: 0, of: 3, isEmpty: false), 1)
    XCTAssertEqual(LitePasswordInput.bars(met: 3, of: 3, isEmpty: false), 4)
  }

  func testTagsAreAddedOnce() {
    let (tags, twice) = LiteTagInput.adding("shop, News; travel", to: ["news"], max: 3)
    XCTAssertEqual(tags, ["news", "shop", "travel"])
    XCTAssertEqual(twice, "news")
    XCTAssertEqual(LiteTagInput.adding("a,b,c", to: [], max: 2).tags, ["a", "b"])
  }

  func testColorsAreReadAndWritten() {
    XCTAssertEqual(PickedColor(hex: "1955ff", allowsOpacity: false)?.hex, "#1955FF")
    XCTAssertEqual(PickedColor(hex: "#fff", allowsOpacity: false)?.hex, "#FFFFFF")
    XCTAssertEqual(PickedColor(hex: "#1955ff80", allowsOpacity: true)?.hex, "#1955FF80")
    XCTAssertNil(PickedColor(hex: "#1955ff80", allowsOpacity: false))
    XCTAssertNil(PickedColor(hex: "blue", allowsOpacity: false))
    XCTAssertEqual(PickedColor(Color(.sRGB, red: 0, green: 132 / 255, blue: 59 / 255)).hex, "#00843B")
  }

  func testEmojiAreFoundByName() {
    XCTAssertGreaterThan(LiteEmojiGroup.all.count, 5)
    XCTAssertTrue(LiteEmojiGroup.all.allSatisfy { !$0.emoji.isEmpty })
    XCTAssertFalse(LiteEmojiPicker.found("grinning", in: LiteEmojiGroup.all).isEmpty)
  }

  func testMentionsNeedTheWholeName() {
    XCTAssertEqual(Mentions.ids(in: "Hi @Maya Putri, ask @Tom", people), ["1"])
    XCTAssertEqual(Mentions.word(in: "Hi @May", before: 7), "May")
    XCTAssertNil(Mentions.word(in: "a@b", before: 3))
    XCTAssertEqual(Mentions.found("pu", people).map(\.id), ["1"])
  }

  func testSignatureIsAnSVG() {
    XCTAssertNil(Signature.svg([]))
    XCTAssertEqual(Signature.svg([[CGPoint(x: 1, y: 2), CGPoint(x: 30, y: 20.55)]])?.contains("M1 2L30 20.6"), true)
    XCTAssertEqual(Signature.svg(name: "A & B")?.contains("A &#38; B"), true)
  }

  func testKeypadKeepsTheText() {
    XCTAssertNil(KeypadMetrics.adding("3", to: "12", length: 2))
    XCTAssertEqual(KeypadMetrics.adding("5", to: "0", length: nil), "5")
    XCTAssertEqual(KeypadMetrics.adding("5", to: "0", length: 4), "05")
    XCTAssertNil(KeypadMetrics.adding(".", to: "1.5", length: nil))
  }

  func testBranchChecksItsItems() {
    let tree = LiteTreeItem(
      id: "a", label: "Email",
      children: [LiteTreeItem(id: "b", label: "News"), LiteTreeItem(id: "c", label: "Offers"), LiteTreeItem(id: "d", label: "Bills", isEnabled: false)]
    )
    XCTAssertEqual(LiteCheckboxTree.toggled(tree, in: ["b"]), ["b", "c"])
    XCTAssertEqual(LiteCheckboxTree.toggled(tree, in: ["b", "c", "d"]), ["d"])
  }

  func testChipSaysWhatIsOn() {
    XCTAssertEqual(LiteFilterChipMenu.text("Status", ["Open", "Paid"], []), "Status")
    XCTAssertEqual(LiteFilterChipMenu.text("Status", ["Open", "Paid"], [1]), "Status: Paid")
    XCTAssertEqual(LiteFilterChipMenu.text("Status", ["Open", "Paid"], [0, 1]), "Status: 2")
  }

  // MARK: Rich text

  private let html =
    "<h2>Trip</h2><p>See <strong>Kyoto</strong> &amp; <a href=\"https://example.com\"><em>more</em></a></p>"
    + "<ul><li>Train</li><li>Hotel</li></ul><ol><li>Pack</li></ol><blockquote><p>Go slow 😀</p></blockquote>"

  private func draft(_ html: String) -> RichDraft { RichDraft(LiteRichText(html: html)) }

  private func type(_ text: String, at place: Int, in draft: RichDraft) -> RichDraft {
    let next = (draft.string as NSString).replacingCharacters(in: NSRange(location: place, length: 0), with: text)
    return draft.edited(next, caret: place + text.utf16.count, typed: draft.style(at: place))
  }

  func testHTMLComesBackTheSame() {
    XCTAssertEqual(LiteRichText(html: html).html, html)
    XCTAssertEqual(draft(html).rich.html, html)
    XCTAssertEqual(LiteRichText().html, "")
  }

  func testHTMLOfOthersIsCleaned() {
    XCTAssertEqual(LiteRichText(html: "<div class=x>Hi\n  there</div><section>You</section>").html, "<p>Hi there</p><p>You</p>")
    XCTAssertEqual(LiteRichText(html: "<a href=\"javascript:alert(1)\">Click</a>").html, "<p>Click</p>")
    XCTAssertEqual(LiteRichText(html: "<ul>\n<li><p>One</p></li>\n</ul>").html, "<ul><li>One</li></ul>")
    XCTAssertEqual(LiteRichText(html: "<p>a<br>b</p>").html, "<p>a</p><p>b</p>")
  }

  func testReturnContinuesAListAndLeavesAHeading() {
    let list = type("\n", at: 3, in: draft("<ul><li>One</li></ul>"))
    XCTAssertEqual(list.kinds, [.bullets, .bullets])
    XCTAssertEqual(type("\n", at: 4, in: list).kinds, [.bullets, .paragraph])
    XCTAssertEqual(type("\n", at: 3, in: draft("<h2>One</h2>")).kinds, [.heading, .paragraph])
    XCTAssertEqual(type("\n", at: 0, in: draft("<h2>One</h2>")).kinds, [.paragraph, .heading])
  }

  func testTypingKeepsTheStyleAndShortcutsWork() {
    XCTAssertEqual(type("e", at: 1, in: draft("<p><strong>Hy</strong></p>")).rich.html, "<p><strong>Hey</strong></p>")
    let dash = RichDraft(text: "- ", styles: [LiteTextStyle(), LiteTextStyle()], kinds: [.paragraph])
    XCTAssertEqual(dash.shortcut(caret: 2)?.rich.html, "<ul><li></li></ul>")
    XCTAssertEqual(LiteRichTextEditor.numbers(of: [.numbers, .numbers, .paragraph, .numbers]), [1, 2, 0, 1])
  }
}
