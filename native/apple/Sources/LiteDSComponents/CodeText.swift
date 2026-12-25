import Foundation

// What the code components read from plain text: changes, ANSI colors and stack traces. No looks here.

enum DiffKind {
  case same
  case add
  case remove
}

/// A line with its number before and after. `mark` is the part of it that changed, in characters.
struct DiffLine {
  var kind: DiffKind
  var text: String
  var old: Int?
  var new: Int?
  var mark: Range<Int>?
}

/// Above this many pairs of lines, a changed block is shown as removed and then added, without looking for equal lines.
private let diffLimit = 4_000_000

private func split(_ text: String) -> [String] {
  if text.isEmpty { return [] }
  let whole = text.hasSuffix("\n") ? String(text.dropLast()) : text
  return whole.components(separatedBy: "\n")
}

/// Line by line, with the longest common run of lines kept.
func diffLines(_ before: String, _ after: String) -> [DiffLine] {
  let a = split(before)
  let b = split(after)
  var start = 0
  while start < a.count, start < b.count, a[start] == b[start] { start += 1 }
  var end = 0
  while end < a.count - start, end < b.count - start, a[a.count - 1 - end] == b[b.count - 1 - end] { end += 1 }
  let n = a.count - start - end
  let m = b.count - start - end
  var lines: [DiffLine] = []
  func same(_ i: Int, _ j: Int) { lines.append(DiffLine(kind: .same, text: a[i], old: i + 1, new: j + 1)) }
  func remove(_ i: Int) { lines.append(DiffLine(kind: .remove, text: a[start + i], old: start + i + 1)) }
  func add(_ j: Int) { lines.append(DiffLine(kind: .add, text: b[start + j], new: start + j + 1)) }
  for i in 0..<start { same(i, i) }
  if n * m <= diffLimit {
    var longest = Array(repeating: Array(repeating: 0, count: m + 1), count: n + 1)
    for i in stride(from: n - 1, through: 0, by: -1) {
      for j in stride(from: m - 1, through: 0, by: -1) {
        longest[i][j] = a[start + i] == b[start + j] ? longest[i + 1][j + 1] + 1 : max(longest[i + 1][j], longest[i][j + 1])
      }
    }
    var i = 0
    var j = 0
    while i < n || j < m {
      if i < n, j < m, a[start + i] == b[start + j] {
        same(start + i, start + j)
        i += 1
        j += 1
      } else if i < n, j == m || longest[i + 1][j] >= longest[i][j + 1] {
        remove(i)
        i += 1
      } else {
        add(j)
        j += 1
      }
    }
  } else {
    for i in 0..<n { remove(i) }
    for j in 0..<m { add(j) }
  }
  for i in 0..<end { same(a.count - end + i, b.count - end + i) }
  return pairUp(lines)
}

/// The changed block that starts at `from`: its removed lines, its added lines and where it ends.
private func block(in lines: [DiffLine], from: Int) -> (removed: [DiffLine], added: [DiffLine], end: Int) {
  let end = lines[from...].firstIndex { $0.kind == .same } ?? lines.endIndex
  let part = lines[from..<end]
  return (part.filter { $0.kind == .remove }, part.filter { $0.kind == .add }, end)
}

/// In a block with as many removed as added lines, marks what changed inside each pair.
private func pairUp(_ lines: [DiffLine]) -> [DiffLine] {
  var result: [DiffLine] = []
  var i = 0
  while i < lines.count {
    if lines[i].kind == .same {
      result.append(lines[i])
      i += 1
      continue
    }
    var (removed, added, end) = block(in: lines, from: i)
    if removed.count == added.count {
      for k in removed.indices { markChange(&removed[k], &added[k]) }
    }
    result += removed + added
    i = end
  }
  return result
}

private func markChange(_ old: inout DiffLine, _ new: inout DiffLine) {
  let a = Array(old.text)
  let b = Array(new.text)
  let shorter = min(a.count, b.count)
  var from = 0
  while from < shorter, a[from] == b[from] { from += 1 }
  var back = 0
  while back < shorter - from, a[a.count - 1 - back] == b[b.count - 1 - back] { back += 1 }
  // Two lines with little in common are simply different lines.
  if (from + back) * 2 < shorter { return }
  old.mark = from..<(a.count - back)
  new.mark = from..<(b.count - back)
}

struct DiffPart {
  let from: Int
  let lines: [DiffLine]
  let isHidden: Bool
}

/// Changes with `context` lines around them, and the runs of hidden lines between them.
func foldLines(_ lines: [DiffLine], context: Int) -> [DiffPart] {
  var near = Array(repeating: false, count: lines.count)
  for (i, line) in lines.enumerated() where line.kind != .same {
    for k in max(0, i - context)..<min(lines.count, i + context + 1) { near[k] = true }
  }
  var parts: [DiffPart] = []
  var from = 0
  while from < lines.count {
    let to = near[from...].firstIndex { $0 != near[from] } ?? lines.count
    // One hidden line takes as much room as the button that hides it.
    parts.append(DiffPart(from: from, lines: Array(lines[from..<to]), isHidden: !near[from] && to - from > 1))
    from = to
  }
  return parts
}

/// Rows of the split view: a removed line next to the added line that takes its place.
func pairLines(_ lines: [DiffLine]) -> [(left: DiffLine?, right: DiffLine?)] {
  var rows: [(left: DiffLine?, right: DiffLine?)] = []
  var i = 0
  while i < lines.count {
    if lines[i].kind == .same {
      rows.append((lines[i], lines[i]))
      i += 1
      continue
    }
    let (removed, added, end) = block(in: lines, from: i)
    for k in 0..<max(removed.count, added.count) {
      rows.append((k < removed.count ? removed[k] : nil, k < added.count ? added[k] : nil))
    }
    i = end
  }
  return rows
}

private func matches(_ pattern: String, in text: String) -> [NSTextCheckingResult] {
  let expression = try? NSRegularExpression(pattern: pattern)
  return expression?.matches(in: text, range: NSRange(text.startIndex..., in: text)) ?? []
}

/// The groups of the first match, with nil for a group that is not there.
private func groups(_ pattern: String, in text: String) -> [String?]? {
  guard let match = matches(pattern, in: text).first else { return nil }
  return (1..<match.numberOfRanges).map { Range(match.range(at: $0), in: text).map { String(text[$0]) } }
}

private let ansiCode = "\u{1B}\\[([0-9;?]*)([A-Za-z])"

func plainText(_ text: String) -> String {
  text.replacingOccurrences(of: ansiCode, with: "", options: .regularExpression)
}

/// `color` is an ANSI number from 31 to 36, 90, or 0 for the color of the text around it.
struct AnsiPart: Equatable {
  var text: String
  var color = 0
  var isBold = false
  var isDim = false
}

func ansiParts(_ text: String) -> [AnsiPart] {
  var parts: [AnsiPart] = []
  var style = AnsiPart(text: "")
  var from = text.startIndex
  func push(to: String.Index) {
    guard to > from else { return }
    style.text = String(text[from..<to])
    parts.append(style)
  }
  for match in matches(ansiCode, in: text) {
    guard let range = Range(match.range, in: text), let codes = Range(match.range(at: 1), in: text) else { continue }
    push(to: range.lowerBound)
    from = range.upperBound
    guard text[range].hasSuffix("m") else { continue }
    for code in text[codes].split(separator: ";", omittingEmptySubsequences: false).map({ Int($0) ?? 0 }) {
      switch code {
      case 0: style = AnsiPart(text: "")
      case 1: style.isBold = true
      case 2: style.isDim = true
      case 22:
        style.isBold = false
        style.isDim = false
      case 39: style.color = 0
      case 31...36, 90: style.color = code
      // The bright colors look the same as the normal ones.
      case 91...96: style.color = code - 60
      default: break
      }
    }
  }
  push(to: text.endIndex)
  return parts
}

/// One call of a ``LiteStackTrace``.
public struct LiteStackFrame: Sendable, Hashable {
  /// Nil for a function without a name.
  public var name: String?
  /// The file, or the program or framework when the trace has no files.
  public var file: String
  public var line: Int?
  public var column: Int?

  public init(name: String?, file: String, line: Int? = nil, column: Int? = nil) {
    self.name = name
    self.file = file
    self.line = line
    self.column = column
  }

  var place: String { [file, line.map(String.init), column.map(String.init)].compactMap { $0 }.joined(separator: ":") }

  /// True for Swift, the frameworks of Apple and packages from npm.
  public var isFromLibrary: Bool {
    !matches(
      "^lib.*\\.dylib$|^(dyld|Swift|UIKit|AppKit|Foundation|Core[A-Z]|Quartz|Graphics|HIToolbox|Combine|Security|Network|CFNetwork|SkyLight)\\w*$"
        + "|node_modules|^node:|^internal/|/deps/|<anonymous>|^webpack|\\[native code\\]",
      in: file
    ).isEmpty
  }
}

struct StackError {
  var name: String
  var message: String
  var frames: [LiteStackFrame]
}

// "3   Shop   0x00000001 $s4Shop… + 44" from Swift, "at name (file:1:2)" or "at file:1:2" in V8, "name@file:1:2" in Safari.
private let swiftFrame = "^\\d+\\s+(.+?)\\s+0x[0-9a-fA-F]+\\s+(.*?)(?: \\+ \\d+)?$"
private let atFrame = "^at (?:(.*?) ?\\()?(.*?)(?::(\\d+))?(?::(\\d+))?\\)?$"
private let signFrame = "^([^\\s@]*)@(.*?)(?::(\\d+))?(?::(\\d+))?$"
private let head = "^(?:Uncaught |Fatal error: )?(?:[\\w$]+\\.)*([\\w$]*(?:Error|Exception|Warning))(?:\\s\\[.*?\\])?:?\\s*([\\s\\S]*)$"

private func frame(_ text: String) -> LiteStackFrame? {
  if let parts = groups(swiftFrame, in: text) { return LiteStackFrame(name: parts[1], file: parts[0] ?? "") }
  guard let parts = groups(atFrame, in: text) ?? groups(signFrame, in: text) else { return nil }
  let file = parts[1] ?? ""
  return LiteStackFrame(
    name: parts[0].flatMap { $0.isEmpty ? nil : $0 },
    file: file.hasPrefix("file://") ? String(file.dropFirst(7)) : file,
    line: parts[2].flatMap(Int.init),
    column: parts[3].flatMap(Int.init)
  )
}

/// The name and message of an error, and its calls, from the text of a stack trace.
func parseStack(_ stack: String) -> StackError {
  var frames: [LiteStackFrame] = []
  var top: [String] = []
  for row in stack.components(separatedBy: "\n") {
    let text = row.trimmingCharacters(in: .whitespaces)
    if let frame = frame(text) {
      frames.append(frame)
    } else if frames.isEmpty, !text.isEmpty {
      top.append(text)
    }
  }
  let text = top.joined(separator: "\n")
  guard let parts = groups(head, in: text) else { return StackError(name: "Error", message: text, frames: frames) }
  return StackError(name: parts[0] ?? "Error", message: parts[1] ?? "", frames: frames)
}

/// 0.85 as "850ms", 4.2 as "4.2s", 72 as "1m 12s".
func formatDuration(_ seconds: TimeInterval) -> String {
  if seconds < 0.9995 { return "\(Int((seconds * 1000).rounded()))ms" }
  if seconds < 59.95 {
    let tenths = Int((seconds * 10).rounded())
    return tenths % 10 == 0 ? "\(tenths / 10)s" : "\(tenths / 10).\(tenths % 10)s"
  }
  let whole = Int(seconds.rounded())
  return "\(whole / 60)m" + (whole % 60 == 0 ? "" : " \(whole % 60)s")
}

/// 75 as "1:15", 3675 as "1:01:15".
func formatClock(_ seconds: TimeInterval) -> String {
  func two(_ number: Int) -> String { number < 10 ? "0\(number)" : "\(number)" }
  let s = Int(seconds)
  return s < 3600 ? "\(s / 60):\(two(s % 60))" : "\(s / 3600):\(two(s / 60 % 60)):\(two(s % 60))"
}

/// Up to four round steps for the axis of a timeline, in seconds: 1, 2 or 5 times a power of ten.
func ticks(_ total: TimeInterval) -> [TimeInterval] {
  let raw = max(total / 4, 0.001)
  let power = pow(10, floor(log10(raw)))
  let step = [1, 2, 5, 10].map { $0 * power }.first { $0 >= raw * 0.999 } ?? raw
  return Array(stride(from: 0, to: total, by: step))
}

/// How many characters of a text are said at `time`. Each word takes as long as its share of the letters.
func saidCharacters(_ text: String, start: TimeInterval, end: TimeInterval, time: TimeInterval) -> Int {
  let said = (time - start) / max(0.1, end - start) * Double(text.count)
  if said <= 0 { return 0 }
  var at = 0
  for (i, character) in text.enumerated() where character.isWhitespace {
    at = i + 1
    if Double(at) >= said { return at }
  }
  return text.count
}
