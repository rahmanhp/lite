import LiteDS
import LiteDSComponents
import SwiftUI

/// One claim of an answer in ``LiteAnswerWithSourcesBlock``, and the index of the source it comes from.
public struct LiteClaim {
  public var text: String
  public var source: Int

  public init(_ text: String, source: Int) {
    self.text = text
    self.source = source
  }
}

/// The words of ``LiteAnswerWithSourcesBlock``. The defaults are an example: replace them with your own.
public struct LiteAnswerWithSourcesContent {
  public var question = "How many vacation days can I move to next year?"
  public var steps = ["Looked for the leave policy of 2026.", "Checked if the rule is different for your office."]
  public var seconds = 6
  public var answer = [
    LiteClaim("You can move up to 5 unused days to next year.", source: 0),
    LiteClaim("Use them before 31 March, or they expire.", source: 0),
    LiteClaim("In the Jakarta office your manager has to agree by 15 December.", source: 1),
  ]
  public var sources = [
    LiteSource("Leave policy 2026", address: "Handbook, page 12"),
    LiteSource("Jakarta office guide", address: "Handbook, page 4"),
    LiteSource("Leave calendar", address: "People team"),
  ]
  public var more = "Ask next"
  public var suggestions = ["How many days do I have left?", "Who approves my leave?"]

  public init() {}
}

/// An answer people can check: a number after each claim opens its source, with feedback and the next questions.
public struct LiteAnswerWithSourcesBlock: View {
  @Binding var rating: LiteMessageRating?
  let content: LiteAnswerWithSourcesContent
  let onAsk: (_ question: String) -> Void
  let onOpenSource: (_ source: LiteSource) -> Void

  public init(
    rating: Binding<LiteMessageRating?>,
    content: LiteAnswerWithSourcesContent = LiteAnswerWithSourcesContent(),
    onAsk: @escaping (_ question: String) -> Void,
    onOpenSource: @escaping (_ source: LiteSource) -> Void
  ) {
    _rating = rating
    self.content = content
    self.onAsk = onAsk
    self.onOpenSource = onOpenSource
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s5) {
      LiteMessage(content.question, from: .user)
      LiteMessage {
        LiteReasoning(.done, seconds: content.seconds) {
          ForEach(content.steps, id: \.self) { Text($0) }
        }
        ForEach(content.answer, id: \.text, content: row)
      } actions: {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
          LiteSources(content.sources, onOpen: onOpenSource)
          LiteMessageActions(content.answer.map(\.text).joined(separator: " "), rating: $rating)
        }
      }
      Divider().overlay(LiteTokens.Color.line)
      VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
        Text(content.more).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted).accessibilityAddTraits(.isHeader)
        LiteSuggestions(content.suggestions, layout: .list, onSelect: onAsk)
      }
    }
  }

  private func row(_ claim: LiteClaim) -> some View {
    HStack(alignment: .lastTextBaseline, spacing: LiteTokens.Space.s1) {
      Text(claim.text).foregroundStyle(LiteTokens.Color.fg).textSelection(.enabled)
      if content.sources.indices.contains(claim.source) {
        LiteSourceMark(content.sources[claim.source], number: claim.source + 1, onOpen: onOpenSource)
      }
    }
  }
}
