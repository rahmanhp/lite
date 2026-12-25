import Foundation

/// What a line of a ``LiteRichText`` is.
public enum LiteTextBlockKind: Sendable, Hashable {
  case paragraph, heading, subheading, bullets, numbers, quote
}

/// How some characters look. `link` is the address they open.
public struct LiteTextStyle: Sendable, Hashable {
  public var isBold: Bool
  public var isItalic: Bool
  public var isUnderlined: Bool
  public var isStruck: Bool
  public var isCode: Bool
  public var link: String?

  public init(
    isBold: Bool = false, isItalic: Bool = false, isUnderlined: Bool = false, isStruck: Bool = false, isCode: Bool = false,
    link: String? = nil
  ) {
    self.isBold = isBold
    self.isItalic = isItalic
    self.isUnderlined = isUnderlined
    self.isStruck = isStruck
    self.isCode = isCode
    self.link = link
  }
}

/// Characters that look the same.
public struct LiteTextRun: Sendable, Hashable {
  public var text: String
  public var style: LiteTextStyle

  public init(_ text: String, style: LiteTextStyle = LiteTextStyle()) {
    self.text = text
    self.style = style
  }
}

/// One line: a paragraph, a heading, an item of a list or a quote.
public struct LiteTextBlock: Sendable, Hashable {
  public var kind: LiteTextBlockKind
  public var runs: [LiteTextRun]

  public init(_ kind: LiteTextBlockKind = .paragraph, runs: [LiteTextRun]) {
    self.kind = kind
    self.runs = runs
  }

  public var text: String { runs.map(\.text).joined() }
}

/// Text with headings, lists, links and emphasis: the value of ``LiteRichTextEditor``. It reads and writes the same HTML as the
/// editors of Lite on the Web, Android and Windows.
public struct LiteRichText: Sendable, Hashable {
  public var blocks: [LiteTextBlock]

  public init(blocks: [LiteTextBlock] = []) {
    self.blocks = blocks
  }

  /// Reads the HTML of `html` and of other editors. Tags it does not know give only their text.
  public init(html: String) {
    var reader = HTMLReader()
    blocks = reader.read(html)
  }

  public var text: String { blocks.map(\.text).joined(separator: "\n") }

  public var isEmpty: Bool { blocks.allSatisfy { $0.kind == .paragraph && $0.text.isEmpty } }

  /// The text as HTML. Empty text gives an empty string.
  public var html: String {
    if isEmpty { return "" }
    var html = ""
    var open: String?
    for block in blocks {
      let group: String?
      switch block.kind {
      case .bullets: group = "ul"
      case .numbers: group = "ol"
      case .quote: group = "blockquote"
      default: group = nil
      }
      if group != open {
        if let open { html += "</\(open)>" }
        if let group { html += "<\(group)>" }
        open = group
      }
      let tag: String
      switch block.kind {
      case .heading: tag = "h2"
      case .subheading: tag = "h3"
      case .bullets, .numbers: tag = "li"
      case .paragraph, .quote: tag = "p"
      }
      html += "<\(tag)>" + block.runs.map(\.html).joined() + "</\(tag)>"
    }
    if let open { html += "</\(open)>" }
    return html
  }
}

private func escaped(_ text: String) -> String {
  text.replacingOccurrences(of: "&", with: "&amp;").replacingOccurrences(of: "<", with: "&lt;")
    .replacingOccurrences(of: ">", with: "&gt;").replacingOccurrences(of: "\"", with: "&quot;")
}

extension LiteTextRun {
  fileprivate var html: String {
    let tags = [
      (style.isBold, "strong"), (style.isItalic, "em"), (style.isUnderlined, "u"), (style.isStruck, "s"), (style.isCode, "code"),
    ].filter { $0.0 }.map { $0.1 }
    let inside = tags.map { "<\($0)>" }.joined() + escaped(text) + tags.reversed().map { "</\($0)>" }.joined()
    guard let link = style.link else { return inside }
    return "<a href=\"\(escaped(link))\">\(inside)</a>"
  }
}

private struct HTMLReader {
  private var blocks: [LiteTextBlock] = []
  private var lists: [LiteTextBlockKind] = []
  private var styles: [(tag: String, style: LiteTextStyle)] = []
  private var quotes = 0
  private var kind: LiteTextBlockKind?
  private var runs: [LiteTextRun] = []

  private var around: LiteTextBlockKind { lists.last ?? (quotes > 0 ? .quote : .paragraph) }

  mutating func read(_ html: String) -> [LiteTextBlock] {
    var rest = Substring(html)
    while !rest.isEmpty {
      if rest.hasPrefix("<!--") {
        rest = rest.range(of: "-->").map { rest[$0.upperBound...] } ?? ""
      } else if rest.first == "<", let end = rest.firstIndex(of: ">") {
        tag(rest[rest.index(after: rest.startIndex)..<end])
        rest = rest[rest.index(after: end)...]
      } else {
        let end = rest.dropFirst().firstIndex(of: "<") ?? rest.endIndex
        words(rest[..<end])
        rest = rest[end...]
      }
    }
    end(keepsEmpty: false)
    return blocks
  }

  private mutating func end(keepsEmpty: Bool) {
    guard let kind else { return }
    if let last = runs.last, last.text.hasSuffix(" ") {
      runs[runs.count - 1].text = String(last.text.reversed().drop { $0 == " " }.reversed())
    }
    runs.removeAll { $0.text.isEmpty }
    if keepsEmpty || !runs.isEmpty { blocks.append(LiteTextBlock(kind, runs: runs)) }
    self.kind = nil
    runs = []
  }

  private mutating func begin(_ next: LiteTextBlockKind) {
    end(keepsEmpty: false)
    kind = next
  }

  private mutating func words(_ raw: Substring) {
    var text = ""
    for character in raw {
      let isSpace = character.isWhitespace && character != "\u{A0}"
      if isSpace, text.last == " " || text.isEmpty && (runs.last?.text.hasSuffix(" ") ?? true) { continue }
      text.append(isSpace ? " " : character)
    }
    guard !text.isEmpty else { return }
    text = unescaped(text)
    if kind == nil { kind = around }
    let style = styles.last?.style ?? LiteTextStyle()
    if runs.last?.style == style { runs[runs.count - 1].text += text } else { runs.append(LiteTextRun(text, style: style)) }
  }

  private mutating func tag(_ raw: Substring) {
    let opens = raw.first != "/"
    let name = raw.drop { $0 == "/" }.prefix { $0.isLetter || $0.isNumber }.lowercased()
    switch name {
    case "p", "div", "pre", "li":
      if opens { begin(around) } else { end(keepsEmpty: name != "div") }
    case "h1", "h2":
      if opens { begin(.heading) } else { end(keepsEmpty: true) }
    case "h3", "h4", "h5", "h6":
      if opens { begin(.subheading) } else { end(keepsEmpty: true) }
    case "br":
      let now = kind ?? around
      kind = now
      end(keepsEmpty: true)
      kind = now
    case "ul", "ol":
      end(keepsEmpty: false)
      if opens { lists.append(name == "ul" ? .bullets : .numbers) } else { _ = lists.popLast() }
    case "blockquote":
      end(keepsEmpty: false)
      quotes = max(0, quotes + (opens ? 1 : -1))
    case "b", "strong", "i", "em", "u", "s", "del", "strike", "code", "a":
      guard opens else {
        if let index = styles.lastIndex(where: { $0.tag == name }) { styles.remove(at: index) }
        return
      }
      var style = styles.last?.style ?? LiteTextStyle()
      switch name {
      case "b", "strong": style.isBold = true
      case "i", "em": style.isItalic = true
      case "u": style.isUnderlined = true
      case "code": style.isCode = true
      case "a": style.link = Self.address(raw)
      default: style.isStruck = true
      }
      styles.append((name, style))
    default: break
    }
  }

  private static func address(_ tag: Substring) -> String? {
    guard let start = tag.range(of: "href=", options: .caseInsensitive)?.upperBound, let mark = tag[start...].first, "\"'".contains(mark)
    else { return nil }
    return safeLink(unescaped(String(tag[start...].dropFirst().prefix { $0 != mark })))
  }
}

private func unescaped(_ text: String) -> String {
  guard text.contains("&") else { return text }
  let names = ["amp": "&", "lt": "<", "gt": ">", "quot": "\"", "apos": "'", "nbsp": "\u{A0}"]
  var out = ""
  var rest = Substring(text)
  while let start = rest.firstIndex(of: "&") {
    out += rest[..<start]
    let after = rest.index(after: start)
    guard let end = rest[after...].prefix(12).firstIndex(of: ";") else {
      out += "&"
      rest = rest[after...]
      continue
    }
    let name = rest[after..<end]
    let number = name.hasPrefix("#x") ? UInt32(name.dropFirst(2), radix: 16) : name.hasPrefix("#") ? UInt32(name.dropFirst()) : nil
    out += number.flatMap(Unicode.Scalar.init).map { String(Character($0)) } ?? names[String(name)] ?? "&\(name);"
    rest = rest[rest.index(after: end)...]
  }
  return out + rest
}

/// "example.com" means a website; only addresses that open a page or a mail are kept.
func safeLink(_ text: String) -> String? {
  let link = text.trimmingCharacters(in: .whitespacesAndNewlines)
  if link.isEmpty || link.contains(where: \.isWhitespace) { return nil }
  let small = link.lowercased()
  if small.hasPrefix("http:") || small.hasPrefix("https:") || small.hasPrefix("mailto:") { return link }
  // Another scheme, such as javascript:. A number after the colon is the port of a website.
  if link.range(of: "^[A-Za-z][A-Za-z0-9+.-]*:(?![0-9])", options: .regularExpression) != nil { return nil }
  return "https://\(link)"
}

/// The text while it is edited: one style for every UTF-16 unit, as text views count, and one kind for every line.
struct RichDraft: Hashable {
  var text: [UInt16]
  var styles: [LiteTextStyle]
  var kinds: [LiteTextBlockKind]

  private static let newline: UInt16 = 10

  init(text: String, styles: [LiteTextStyle], kinds: [LiteTextBlockKind]) {
    self.text = Array(text.utf16)
    self.styles = styles
    self.kinds = kinds
  }

  init(_ rich: LiteRichText) {
    let blocks = rich.blocks.isEmpty ? [LiteTextBlock(runs: [])] : rich.blocks
    self.init(text: blocks.map(\.text).joined(separator: "\n"), styles: [], kinds: blocks.map(\.kind))
    for (index, block) in blocks.enumerated() {
      if index > 0 { styles.append(LiteTextStyle()) }
      for run in block.runs { styles += Array(repeating: run.style, count: run.text.utf16.count) }
    }
  }

  var string: String { String(decoding: text, as: UTF16.self) }

  /// The characters of every line, without the break at its end.
  var lines: [Range<Int>] {
    var lines: [Range<Int>] = []
    var start = 0
    for (index, unit) in text.enumerated() where unit == Self.newline {
      lines.append(start..<index)
      start = index + 1
    }
    return lines + [start..<text.count]
  }

  func line(at place: Int) -> Int { text.prefix(place).filter { $0 == Self.newline }.count }

  /// The style of what people type next.
  func style(at place: Int) -> LiteTextStyle {
    if place > 0, text[place - 1] != Self.newline { return styles[place - 1] }
    return place < text.count && text[place] != Self.newline ? styles[place] : LiteTextStyle()
  }

  var rich: LiteRichText {
    LiteRichText(blocks: zip(lines, kinds).map { line, kind in
      var runs: [LiteTextRun] = []
      var start = line.lowerBound
      while start < line.upperBound {
        let end = line.clamped(to: start..<line.upperBound).first { styles[$0] != styles[start] } ?? line.upperBound
        runs.append(LiteTextRun(String(decoding: text[start..<end], as: UTF16.self), style: styles[start]))
        start = end
      }
      return LiteTextBlock(kind, runs: runs)
    })
  }

  /// The draft after people changed the text to `next`, with the caret at `caret`. New characters get the style `typed`.
  func edited(_ next: String, caret: Int, typed: LiteTextStyle) -> RichDraft {
    let next = Array(next.utf16)
    var suffix = 0
    while suffix < min(text.count, next.count - caret), text[text.count - 1 - suffix] == next[next.count - 1 - suffix] { suffix += 1 }
    var prefix = 0
    while prefix < min(text.count, next.count) - suffix, text[prefix] == next[prefix] { prefix += 1 }
    let removed = text[prefix..<(text.count - suffix)]
    let added = next[prefix..<(next.count - suffix)]
    let line = line(at: prefix)
    let kind = kinds[line]
    let words = lines[line]
    // Return in an empty item ends the list; Backspace in front of an item makes it a paragraph.
    if Array(added) == [Self.newline], removed.isEmpty, words.isEmpty, kind != .paragraph { return turned(line, .paragraph) }
    if Array(removed) == [Self.newline], added.isEmpty, kinds[line + 1] != .paragraph { return turned(line + 1, .paragraph) }
    let after: LiteTextBlockKind = kind == .heading || kind == .subheading ? .paragraph : kind
    let breaks = added.filter { $0 == Self.newline }.count
    let isPushedDown = breaks > 0 && prefix == words.lowerBound && removed.isEmpty && !words.isEmpty
    var draft = self
    draft.text = next
    draft.styles.replaceSubrange(removed.indices, with: Array(repeating: typed, count: added.count))
    let new = Array(repeating: after, count: breaks)
    draft.kinds.replaceSubrange(
      line...(line + removed.filter { $0 == Self.newline }.count), with: isPushedDown ? new + [kind] : [kind] + new
    )
    return draft
  }

  private func turned(_ line: Int, _ kind: LiteTextBlockKind) -> RichDraft {
    var draft = self
    draft.kinds[line] = kind
    return draft
  }

  /// "- " or "## " at the start of a paragraph turns it into a list or a heading. Nil when there is nothing to turn.
  func shortcut(caret: Int) -> RichDraft? {
    let line = line(at: caret)
    let start = lines[line].lowerBound
    guard kinds[line] == .paragraph, start < caret else { return nil }
    let kind: LiteTextBlockKind
    switch String(decoding: text[start..<caret], as: UTF16.self) {
    case "- ", "* ": kind = .bullets
    case "1. ": kind = .numbers
    case "## ": kind = .heading
    case "### ": kind = .subheading
    case "> ": kind = .quote
    default: return nil
    }
    var draft = turned(line, kind)
    draft.text.removeSubrange(start..<caret)
    draft.styles.removeSubrange(start..<caret)
    return draft
  }

  func restyled(_ range: Range<Int>, _ change: (inout LiteTextStyle) -> Void) -> RichDraft {
    var draft = self
    for index in range { change(&draft.styles[index]) }
    return draft
  }

  /// Turns the lines of `range` into `kind`, or back into paragraphs when they all are.
  func turned(_ range: Range<Int>, into kind: LiteTextBlockKind) -> RichDraft {
    let lines = line(at: range.lowerBound)...line(at: range.upperBound)
    let next = lines.allSatisfy { kinds[$0] == kind } ? .paragraph : kind
    var draft = self
    for line in lines { draft.kinds[line] = next }
    return draft
  }
}
