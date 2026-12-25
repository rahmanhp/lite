import LiteDS
import LiteDSComponents
import SwiftUI

/// What one buyer wrote in ``LiteProductReviewsBlock``.
public struct LiteReview: Identifiable {
  public var id: String
  public var name: String
  public var date: String
  public var stars: Int
  public var text: String

  public init(id: String, name: String, date: String, stars: Int, text: String) {
    self.id = id
    self.name = name
    self.date = date
    self.stars = stars
    self.text = text
  }

  /// Reviews to look at. They are an example: replace them with your own.
  public static let examples = [
    LiteReview(
      id: "a",
      name: "Dina K.",
      date: "12 December 2026",
      stars: 5,
      text: "Warm light, and it stays where you put it. I read under it every evening."
    ),
    LiteReview(
      id: "b",
      name: "Eko W.",
      date: "3 December 2026",
      stars: 4,
      text: "Good lamp for a small desk. The cable could be longer."
    ),
    LiteReview(
      id: "c",
      name: "Nadia R.",
      date: "20 November 2026",
      stars: 2,
      text: "Mine came with a scratch. The shop sent a new one within two days."
    ),
  ]
}

/// The words of ``LiteProductReviewsBlock``. The defaults are an example: replace them with your own.
public struct LiteProductReviewsContent {
  public var title = "Reviews of the desk lamp"
  public var average = 4.6
  public var based: (_ count: Int) -> String = { "From \($0) buyers" }
  public var counts = [152, 41, 12, 4, 3]
  public var stars: (_ stars: Int) -> String = { $0 == 1 ? "1 star" : "\($0) stars" }
  public var only: (_ stars: String) -> String = { "Only \($0)" }
  public var all = "Show all"
  public var write = "Write a review"
  public var score = "Your score"
  public var text = "Your review"
  public var prompt = "What do you use it for? What would you change?"
  public var send = "Post review"
  public var cancel = "Cancel"
  public var sort = "Sort by"
  public var newest = "Newest"
  public var high = "Highest score"
  public var low = "Lowest score"
  public var none = "No one wrote a review with this score yet."

  public init() {
    #if os(macOS)
    title = "Reviews of the Desk Lamp"
    all = "Show All"
    write = "Write a Review"
    send = "Post Review"
    high = "Highest Score"
    low = "Lowest Score"
    #endif
  }
}

/// What buyers think: the average, how the scores are spread (choose a row to filter), and a short form to add your own.
public struct LiteProductReviewsBlock: View {
  /// The order of the reviews.
  enum Order { case newest, high, low }

  @State private var only: Int?
  @State private var order = Order.newest
  @State private var stars = 0
  @State private var text = ""
  @State private var isWriting: Bool
  let reviews: [LiteReview]
  let content: LiteProductReviewsContent
  let onPost: (_ stars: Int, _ text: String) -> Void

  /// - Parameters:
  ///   - reviews: from new to old; start with ``LiteReview/examples``.
  ///   - isWriting: the form is open first.
  ///   - onPost: save the review and add it to the start of `reviews`.
  public init(
    reviews: [LiteReview],
    isWriting: Bool = false,
    content: LiteProductReviewsContent = LiteProductReviewsContent(),
    onPost: @escaping (_ stars: Int, _ text: String) -> Void
  ) {
    self.reviews = reviews
    _isWriting = State(initialValue: isWriting)
    self.content = content
    self.onPost = onPost
  }

  /// The reviews to show. They keep their order when they have the same score.
  static func shown(_ reviews: [LiteReview], only: Int?, order: Order) -> [LiteReview] {
    let found = reviews.filter { only == nil || $0.stars == only }
    switch order {
    case .newest: return found
    case .high: return (1...5).reversed().flatMap { score in found.filter { $0.stars == score } }
    case .low: return (1...5).flatMap { score in found.filter { $0.stars == score } }
    }
  }

  public var body: some View {
    let shown = Self.shown(reviews, only: only, order: order)
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        scores
        if isWriting {
          form
        } else {
          Button(content.write) { isWriting = true }.buttonStyle(.lite(.tinted, fullWidth: fillsWidth))
        }
        HStack {
          if let only {
            Text(content.only(content.stars(only))).accessibilityAddTraits(.updatesFrequently)
            Button(content.all) { self.only = nil }.buttonStyle(.lite(.plain))
          }
          Spacer()
          Picker(content.sort, selection: $order) {
            Text(content.newest).tag(Order.newest)
            Text(content.high).tag(Order.high)
            Text(content.low).tag(Order.low)
          }
          .labelsHidden()
          .litePicker(.menu)
          .fixedSize()
        }
        if shown.isEmpty { Text(content.none).foregroundStyle(LiteTokens.Color.fgMuted) }
        ForEach(shown, content: review)
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: 560)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  private var scores: some View {
    let total = content.counts.reduce(0, +)
    return VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
      HStack(spacing: LiteTokens.Space.s3) {
        Text(content.average.formatted(.number.precision(.fractionLength(1)))).font(.largeTitle.weight(.semibold))
        VStack(alignment: .leading, spacing: 2) {
          LiteRating(value: content.average)
          Text(content.based(total)).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
        }
      }
      .accessibilityElement(children: .combine)
      .padding(.bottom, LiteTokens.Space.s2)
      ForEach(content.counts.indices, id: \.self) { index in
        scoreRow(5 - index, count: content.counts[index], total: total)
      }
    }
  }

  private func scoreRow(_ score: Int, count: Int, total: Int) -> some View {
    Button {
      only = only == score ? nil : score
    } label: {
      HStack(spacing: LiteTokens.Space.s3) {
        Text(content.stars(score)).frame(minWidth: 52, alignment: .leading)
        Capsule()
          .fill(LiteTokens.Color.muted)
          .overlay(alignment: .leading) {
            GeometryReader { space in
              Capsule().fill(LiteTokens.Color.link).frame(width: space.size.width * CGFloat(count) / CGFloat(max(total, 1)))
            }
          }
          .frame(height: 8)
          .accessibilityHidden(true)
        Text("\(count)").monospacedDigit().frame(minWidth: 32, alignment: .trailing)
      }
      .font(.callout)
      .padding(.horizontal, LiteTokens.Space.s2)
      .frame(minHeight: LiteTokens.Platform.sizeTarget)
      .background(
        only == score ? LiteTokens.Color.primarySubtle : .clear,
        in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous)
      )
      .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .accessibilityAddTraits(only == score ? .isSelected : [])
  }

  private var form: some View {
    let words = text.trimmingCharacters(in: .whitespacesAndNewlines)
    return VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      Text(content.score).font(.callout.weight(.medium)).accessibilityHidden(true)
      LiteRating(rating: $stars).accessibilityLabel(content.score)
      Field(label: content.text, text: $text, prompt: content.prompt, lines: 3...6)
      HStack(spacing: LiteTokens.Space.s2) {
        Spacer()
        Button(content.cancel) { isWriting = false }.buttonStyle(.lite(.plain))
        Button(content.send) {
          onPost(stars, words)
          isWriting = false
          stars = 0
          text = ""
          only = nil
          order = .newest
        }
        .buttonStyle(.lite)
        .disabled(stars == 0 || words.isEmpty)
      }
    }
    .padding(LiteTokens.Space.s4)
    .outlined()
  }

  @ViewBuilder
  private func review(_ review: LiteReview) -> some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
      HStack {
        LiteRating(value: Double(review.stars))
        Spacer()
        Text(review.date).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      Text(review.text).fixedSize(horizontal: false, vertical: true)
      Text(review.name).font(.callout.weight(.medium)).foregroundStyle(LiteTokens.Color.fgMuted)
    }
    Divider().overlay(LiteTokens.Color.line)
  }
}

extension View {
  /// The title of a screen on iOS, of the window on macOS.
  fileprivate func blockTitle(_ title: String) -> some View {
    #if os(iOS)
    liteNavigationBar(title, largeTitle: false)
    #else
    navigationTitle(title)
    #endif
  }
}

/// Buttons fill the width of an iPhone screen, not of a window.
#if os(iOS)
private let fillsWidth = true
#else
private let fillsWidth = false
#endif

/// A text field with its name above it.
private struct Field: View {
  let label: String
  @Binding var text: String
  var prompt = ""
  var lines = 1...1

  var body: some View {
    let isLong = lines.upperBound > 1
    VStack(alignment: .leading, spacing: 6) {
      Text(label).font(.callout.weight(.medium)).foregroundStyle(LiteTokens.Color.fg).accessibilityHidden(true)
      TextField(label, text: $text, prompt: Text(prompt), axis: isLong ? .vertical : .horizontal)
        .lineLimit(lines)
        .labelsHidden()
        .padding(.vertical, isLong ? LiteTokens.Space.s2 : 0)
        .liteTextField()
    }
    .frame(maxWidth: .infinity, alignment: .leading)
  }
}

extension View {
  /// A box with a thin border.
  fileprivate func outlined(_ color: Color = LiteTokens.Color.line) -> some View {
    overlay(
      RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
        .strokeBorder(color, lineWidth: LiteTokens.Border.default)
    )
  }
}
