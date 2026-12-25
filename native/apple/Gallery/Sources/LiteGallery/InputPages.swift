import LiteDS
import LiteDSComponents
import SwiftUI

private let maya = LitePerson(id: "maya", name: "Maya Putri", details: "Design")
private let tom = LitePerson(id: "tom", name: "Tom Baker", details: "Engineering")
private let ana = LitePerson(id: "ana", name: "Ana Silva", details: "Support")

struct InputPage: View {
  static let names = [
    "input-fields", "input-tags", "input-pickers", "input-color", "input-emoji", "input-small", "input-sign", "input-keypad", "input-lists",
    "input-transfer", "input-rich-text",
  ]
  let name: String
  @State private var guests: Double? = 2
  @State private var price: Double? = 1250
  @State private var phone = "+6281234567890"
  @State private var password = "Kyoto2026"
  @State private var empty = ""
  @State private var tags = ["design", "tokens", "release"]
  @State private var comment = "Hi @Maya Putri, can you look at this?"
  @State private var reviewers = [maya, tom]
  @State private var time: LiteTime? = LiteTime(hour: 9, minute: 30)
  @State private var noTime: LiteTime?
  @State private var country: String? = "ID"
  @State private var noCountry: String?
  @State private var color = LiteTokens.Primitive.blue600
  @State private var stars = 3
  @State private var hearts = 2
  @State private var open = true
  @State private var status: Set<Int> = [1]
  @State private var dates: Set<Int> = []
  @State private var code = "482"
  @State private var checked: Set<String> = ["news"]
  @State private var noVote: Set<String> = []
  @State private var vote: Set<String> = ["a"]
  @State private var chosen = ["2"]
  @State private var note = LiteRichText(
    html: "<h2>Trip to Kyoto</h2><p>We leave on <strong>Monday</strong>. See the <a href=\"https://example.com\">plan</a> and <em>pack light</em>.</p>"
      + "<ul><li>Train tickets</li><li>Hotel near the river</li></ul><h3>Day one</h3><ol><li>Temples in the east</li><li>Lunch at <code>12:30</code></li></ol>"
      + "<blockquote><p>Go early. The gardens are quiet before eight.</p></blockquote>"
  )
  @State private var noNote = LiteRichText()

  private let answers = [
    LitePollOption(id: "a", label: "Kyoto", votes: 12), LitePollOption(id: "b", label: "Osaka", votes: 5), LitePollOption(id: "c", label: "Nara", votes: 3),
  ]

  var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      switch name {
      case "input-tags":
        LiteTagInput("Tags", tags: $tags, placeholder: "Add a tag")
        LiteMentionInput("Comment", text: $comment, people: [maya, tom, ana])
        LitePeoplePicker("Reviewers", people: [maya, tom, ana], selection: $reviewers, placeholder: "Add people")
      case "input-pickers":
        LiteTimePicker("Start", time: $time)
        LiteTimePicker("End", time: $noTime)
        LiteCountryPicker("Country", country: $country)
        LiteCountryPicker("Country", country: $noCountry, supportingText: "Where you live")
      case "input-color":
        LiteColorPicker(
          color: $color, presets: [LiteTokens.Primitive.blue600, LiteTokens.Primitive.green600, LiteTokens.Primitive.amber400, LiteTokens.Primitive.red600],
          allowsOpacity: true
        )
      case "input-emoji": LiteEmojiPicker { _ in }
      case "input-small": small
      case "input-sign": LiteSignaturePad { _ in }
      case "input-keypad": LiteKeypad(value: $code, length: 6).frame(maxWidth: .infinity)
      case "input-lists":
        LiteCheckboxTree(
          [
            LiteTreeItem(
              id: "mail", label: "Email",
              children: [LiteTreeItem(id: "news", label: "News", details: "Once a week"), LiteTreeItem(id: "offers", label: "Offers")]
            ),
            LiteTreeItem(id: "phone", label: "Phone", children: [LiteTreeItem(id: "call", label: "Calls")]),
          ],
          checked: $checked, initiallyOpen: ["mail"]
        )
        LitePoll("Where shall we go?", options: answers, voted: $noVote)
        LitePoll("Where shall we go?", options: answers, voted: $vote, note: "2 days left")
      case "input-transfer":
        LiteTransferList(
          [
            LiteTransferItem(id: "1", label: "Name"), LiteTransferItem(id: "2", label: "Email", details: "Required"),
            LiteTransferItem(id: "3", label: "Phone"), LiteTransferItem(id: "4", label: "City"),
          ],
          chosen: $chosen
        )
      case "input-rich-text":
        LiteRichTextEditor("Note", text: $note)
        LiteRichTextEditor("Note", text: $noNote, placeholder: "Write a note")
      default: fields
      }
    }
    .padding(LiteTokens.Space.s4)
  }

  @ViewBuilder
  private var fields: some View {
    LiteNumberInput("Guests", value: $guests, in: 1...8, supportingText: "Up to 8 people")
    LiteCurrencyInput("Price", value: $price, currency: "USD")
    LitePhoneInput("Phone number", value: $phone)
    LitePasswordInput(
      "Password", password: $password,
      rules: [
        LitePasswordRule("At least 8 characters") { $0.count >= 8 }, LitePasswordRule("A number") { $0.contains(where: \.isNumber) },
        LitePasswordRule("A symbol") { $0.contains { !$0.isLetter && !$0.isNumber } },
      ]
    )
    LitePasswordInput("Password", password: $empty, supportingText: "Enter your password", isInvalid: true)
  }

  @ViewBuilder
  private var small: some View {
    LiteRating(rating: $stars)
    LiteRating(value: 4.5)
    LiteRating(rating: $hearts, icon: .heart)
    LiteInlineEdit("Name", text: "Trip to Kyoto") { _ in true }
    LiteCopyField("Invite link", value: "https://example.com/i/8f2k")
    LiteCopyField("Key", value: "sk_live_1234567890", isSecret: true, supportingText: "Keep it to yourself")
    LiteFilterChips(onClear: {}) {
      LiteFilterChip("Open now", isOn: $open)
      LiteFilterChipMenu("Status", options: ["Open", "Paid"], selection: $status)
      LiteFilterChipMenu("Date", options: ["Today", "This week"], selection: $dates)
    }
    HStack(spacing: LiteTokens.Space.s3) {
      LiteSplitButton("Save", action: {}) { Button("Save as a copy") {} }
      LiteSplitButton("Export", variant: .bordered, action: {}) { Button("Export as PDF") {} }
    }
  }
}
