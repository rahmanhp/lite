import LiteDS
import SwiftUI

/// Puts words next to each other and starts a new line when the width runs out. Every word brings the space after it.
private struct WordLayout: Layout {
  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    walk(proposal.width ?? .infinity, subviews) { _, _, _ in }
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    _ = walk(bounds.width, subviews) { index, point, size in
      subviews[index].place(at: CGPoint(x: bounds.minX + point.x, y: bounds.minY + point.y), proposal: ProposedViewSize(size))
    }
  }

  private func walk(_ limit: CGFloat, _ subviews: Subviews, _ place: (Int, CGPoint, CGSize) -> Void) -> CGSize {
    var (x, y, line, widest): (CGFloat, CGFloat, CGFloat, CGFloat) = (0, 0, 0, 0)
    for index in subviews.indices {
      let size = subviews[index].sizeThatFits(.unspecified)
      if x > 0, x + size.width > limit + 0.5 {
        x = 0
        y += line
        line = 0
      }
      place(index, CGPoint(x: x, y: y), size)
      x += size.width
      line = max(line, size.height)
      widest = max(widest, x)
    }
    return CGSize(width: widest, height: y + line)
  }
}

private func split(_ text: String) -> [String] { text.split(whereSeparator: \.isWhitespace).map(String.init) }

/// The space between two words keeps its width at the end of a text.
private func spaced(_ words: [String], _ index: Int) -> String { index == words.count - 1 ? words[index] : words[index] + "\u{00a0}" }

/// Moves something down by a share of its own height.
private struct Sunk: GeometryEffect {
  var animatableData: Double

  func effectValue(size: CGSize) -> ProjectionTransform {
    ProjectionTransform(CGAffineTransform(translationX: 0, y: size.height * animatableData))
  }
}

/// Text that shows up word by word, once it is on the screen. VoiceOver reads the whole text at once.
public struct LiteTextReveal: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @State private var isShown = false
  let text: String
  let stagger: Double
  let progress: Double?

  /// - Parameters:
  ///   - stagger: Seconds between two words.
  ///   - progress: From 0 to 1, to give the words their color with something else, such as how far people scrolled. They are
  ///     then there from the start, a little lighter.
  public init(_ text: String, stagger: Double = 0.05, progress: Double? = nil) {
    self.text = text
    self.stagger = stagger
    self.progress = progress
  }

  public var body: some View {
    let words = split(text)
    WordLayout {
      ForEach(words.indices, id: \.self) { index in
        let word = Text(spaced(words, index))
        if let progress {
          // Starts at 0.6, so that the words that still wait are easy to read.
          word.opacity(0.6 + 0.4 * (reduceMotion ? 1 : min(1, max(0, progress * Double(words.count) - Double(index)))))
        } else {
          let isUp = isShown || reduceMotion
          word
            .modifier(Sunk(animatableData: isUp ? 0 : 1))
            .opacity(isUp ? 1 : 0)
            .animation(reduceMotion ? nil : LiteTokens.Spring.gentle.delay(Double(index) * stagger), value: isUp)
            .clipped()
        }
      }
    }
    .onSeen { if $0 { isShown = true } }
    .reads(text)
  }
}

/// Text with a band of light that passes over it, for something that is being worked on.
public struct LiteTextShimmer: View {
  let text: String
  let duration: Double

  /// - Parameter duration: Seconds for one pass of the light.
  public init(_ text: String, duration: Double = 2.4) {
    self.text = text
    self.duration = duration
  }

  public var body: some View {
    Text(text)
      .foregroundStyle(LiteTokens.Color.fgMuted)
      .overlay {
        Moving { seconds in
          GeometryReader { room in
            let band = max(room.size.width * 0.5, room.size.height * 2)
            LinearGradient(colors: [.clear, LiteTokens.Color.fg, .clear], startPoint: .leading, endPoint: .trailing)
              .frame(width: band)
              .offset(x: -band * 1.25 + share(seconds / duration) * (room.size.width + band * 1.5))
          }
        }
        .mask(alignment: .topLeading) { Text(text) }
        .decorative()
      }
      .reads(text)
  }
}

/// The colors of a ``LiteGradientText``. They are text colors, so they are easy to read in Light and Dark.
public enum LiteGradientTone: Sendable, CaseIterable {
  case brand, cool, warm, fade

  var colors: [Color] {
    switch self {
    case .brand: return [LiteTokens.Color.link, LiteTokens.Color.info, LiteTokens.Color.link]
    case .cool: return [LiteTokens.Color.info, LiteTokens.Color.success, LiteTokens.Color.info]
    case .warm: return [LiteTokens.Color.danger, LiteTokens.Color.warning, LiteTokens.Color.danger]
    case .fade: return [LiteTokens.Color.fg, LiteTokens.Color.fgMuted, LiteTokens.Color.fg]
    }
  }
}

/// Text in a gradient of two Lite colors, for one word or line in a large heading.
public struct LiteGradientText: View {
  let text: String
  let tone: LiteGradientTone
  let isAnimated: Bool
  let duration: Double

  /// - Parameters:
  ///   - isAnimated: Moves the colors slowly.
  ///   - duration: Seconds for the colors to move there and back.
  public init(_ text: String, tone: LiteGradientTone = .brand, isAnimated: Bool = false, duration: Double = 8) {
    self.text = text
    self.tone = tone
    self.isAnimated = isAnimated
    self.duration = duration
  }

  public var body: some View {
    if isAnimated {
      Moving { seconds in
        let turn = share(seconds / duration) * 2
        let at = easeInOut(turn > 1 ? 2 - turn : turn)
        filled(from: -at, to: 2 - at)
      }
    } else {
      filled(from: 0, to: 1)
    }
  }

  private func filled(from: Double, to: Double) -> some View {
    Text(text).foregroundStyle(LinearGradient(colors: tone.colors, startPoint: UnitPoint(x: from, y: 0.5), endPoint: UnitPoint(x: to, y: 0.5)))
  }
}

/// Text whose letters roll through random signs until they are right, from the first to the last. It starts when it comes on the
/// screen and with every new text. Every letter keeps its own width, so nothing around it moves.
public struct LiteTextScramble: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @State private var start: Date?
  @State private var isSeen = false
  let text: String
  let duration: Double
  let letters: [Character]

  /// - Parameters:
  ///   - duration: Seconds until every letter is right.
  ///   - letters: The signs it picks from.
  public init(_ text: String, duration: Double = 0.9, letters: String = "abcdefghijklmnopqrstuvwxyz0123456789#%&*+=") {
    self.text = text
    self.duration = duration
    self.letters = Array(letters)
  }

  public var body: some View {
    let words = split(text)
    TimelineView(.animation(minimumInterval: 0.045, paused: start == nil)) { time in
      let right = rightLetters(at: time.date)
      WordLayout {
        ForEach(words.indices, id: \.self) { index in
          let before = words[..<index].reduce(0) { $0 + $1.count }
          let signs = Array(spaced(words, index))
          HStack(spacing: 0) {
            ForEach(signs.indices, id: \.self) { place in
              letter(signs[place], isRight: before + place < right || signs[place] == "\u{00a0}")
            }
          }
        }
      }
    }
    .onSeen { if $0 { isSeen = true } }
    .task(id: isSeen ? text : nil) {
      guard isSeen, !reduceMotion else { return }
      start = Date()
      try? await Task.sleep(nanoseconds: UInt64(duration * 1_000_000_000))
      if !Task.isCancelled { start = nil }
    }
    .reads(text)
  }

  private func rightLetters(at time: Date) -> Int {
    guard let start else { return .max }
    return Int(max(0, time.timeIntervalSince(start)) / duration * Double(text.count))
  }

  private func letter(_ letter: Character, isRight: Bool) -> some View {
    Text(String(letter))
      .opacity(isRight ? 1 : 0)
      .overlay {
        if !isRight { Text(String(letters.randomElement() ?? letter)).foregroundStyle(LiteTokens.Color.fgMuted).fixedSize() }
      }
  }
}

/// One line of text that turns into the next text: letters that are in both slide to their new place, the others fade in and
/// out. Good for short words, such as Save, Saving and Saved.
public struct LiteTextMorph: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  let text: String

  public init(_ text: String) {
    self.text = text
  }

  struct Glyph: Identifiable, Equatable {
    let id: String
    let letter: String
  }

  /// The second e of a word stays the second e of the next one.
  static func glyphs(_ text: String) -> [Glyph] {
    var count: [Character: Int] = [:]
    return text.map { letter in
      count[letter, default: 0] += 1
      return Glyph(id: "\(letter)\(count[letter] ?? 0)", letter: letter == " " ? "\u{00a0}" : String(letter))
    }
  }

  public var body: some View {
    HStack(spacing: 0) {
      ForEach(Self.glyphs(text)) { glyph in
        Text(glyph.letter).fixedSize().transition(.scale(scale: 0.6).combined(with: .opacity))
      }
    }
    .animation(reduceMotion ? nil : LiteTokens.Spring.snappy, value: text)
    .reads(text)
  }
}

/// Words that are typed and erased, one after the other. VoiceOver reads all of them once, as a list. With Reduce Motion on, the
/// first one is simply there.
public struct LiteTypewriter: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @State private var word = 0
  @State private var length = 0
  let words: [String]
  let letterDuration: Double
  let pause: Double
  let loops: Bool
  let showsCursor: Bool

  /// - Parameters:
  ///   - letterDuration: Seconds for one letter. Erasing takes half of it.
  ///   - pause: Seconds a finished word stays.
  ///   - loops: Starts again after the last one. Without it, the last one stays.
  public init(_ words: [String], letterDuration: Double = 0.07, pause: Double = 1.8, loops: Bool = true, showsCursor: Bool = true) {
    self.words = words
    self.letterDuration = letterDuration
    self.pause = pause
    self.loops = loops
    self.showsCursor = showsCursor
  }

  public var body: some View {
    let current = words.indices.contains(word) ? words[word] : ""
    let shown = reduceMotion ? words.first ?? "" : String(current.prefix(length))
    HStack(alignment: .bottom, spacing: 0) {
      // The empty sign keeps the height of the line while nothing is typed.
      Text(shown + "\u{200b}")
      if showsCursor {
        TimelineView(.periodic(from: .now, by: 0.55)) { time in
          let isOn = length < current.count || Int(time.date.timeIntervalSinceReferenceDate / 0.55) % 2 == 0
          Text("|").hidden().overlay { Rectangle().fill(LiteTokens.Color.link).frame(width: 2).padding(.vertical, 2) }.opacity(isOn || reduceMotion ? 1 : 0)
        }
      }
    }
    .reads(words.joined(separator: ", "))
    .task(id: words) { await typeWords() }
  }

  @MainActor
  private func typeWords() async {
    guard !reduceMotion, !words.isEmpty else { return }
    (word, length) = (0, 0)
    while !Task.isCancelled {
      while length < words[word].count {
        await wait(letterDuration)
        if Task.isCancelled { return }
        length += 1
      }
      if words.count < 2 || (!loops && word == words.count - 1) { return }
      await wait(pause)
      while length > 0, !Task.isCancelled {
        await wait(letterDuration / 2)
        length -= 1
      }
      if Task.isCancelled { return }
      word = (word + 1) % words.count
    }
  }

  @MainActor
  private func wait(_ seconds: Double) async { try? await Task.sleep(nanoseconds: UInt64(seconds * 1_000_000_000)) }
}
