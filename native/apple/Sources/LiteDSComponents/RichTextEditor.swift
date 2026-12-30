import LiteDS
import SwiftUI
#if canImport(UIKit)
import UIKit
#else
import AppKit
#endif

/// Text with headings, lists, links and emphasis. "- " and "## " at the start of a line work while people type.
///
/// Save ``LiteRichText/html`` and read it back with ``LiteRichText/init(html:)``. Clean the HTML on your server before others see it.
public struct LiteRichTextEditor: View {
  @Environment(\.liteInputLabels) private var labels
  @Environment(\.isEnabled) private var isEnabled
  @Environment(\.colorScheme) private var colorScheme
  @Environment(\.dynamicTypeSize) private var typeSize
  @State private var draft: RichDraft
  @State private var selection: NSRange
  /// The style chosen in the toolbar for what comes next, until the caret moves.
  @State private var typed: LiteTextStyle?
  @State private var undo: [Step] = []
  @State private var redo: [Step] = []
  @State private var isTyping = false
  @State private var isFocused = false
  @State private var isAskingLink = false
  @State private var address = ""
  let label: String
  @Binding var text: LiteRichText
  let placeholder: String

  private struct Step {
    let draft: RichDraft
    let selection: NSRange
  }

  public init(_ label: String, text: Binding<LiteRichText>, placeholder: String = "") {
    self.label = label
    _text = text
    self.placeholder = placeholder
    let draft = RichDraft(text.wrappedValue)
    _draft = State(initialValue: draft)
    _selection = State(initialValue: NSRange(location: draft.text.count, length: 0))
  }

  public var body: some View {
    VStack(spacing: 0) {
      tools
      Line()
      editor
    }
    .fieldBox(isFocused: isFocused)
    .onChange(of: text) { new in
      // Somebody else set another text, such as a cleared form.
      guard new != draft.rich else { return }
      draft = RichDraft(new)
      selection = NSRange(location: draft.text.count, length: 0)
      undo = []
      redo = []
    }
    .alert(labels.link, isPresented: $isAskingLink) {
      TextField(labels.webAddress, text: $address, prompt: Text(verbatim: "https://")).keyboard(.email)
      Button(labels.apply) { if let link = safeLink(address) { set(link) } }
      if currentLink != nil { Button(labels.removeLink, role: .destructive) { set(nil) } }
      Button(labels.cancel, role: .cancel) {}
    }
  }

  private var editor: some View {
    let draft = self.draft
    let numbers = Self.numbers(of: draft.kinds)
    return StyledTextView(
      label: label,
      text: draft.string,
      selection: selection,
      look: [AnyHashable(draft), AnyHashable(colorScheme), AnyHashable(typeSize)] as [AnyHashable],
      isFocused: $isFocused,
      isEnabled: isEnabled,
      marks: { line in
        guard draft.kinds.indices.contains(line) else { return nil }
        switch draft.kinds[line] {
        case .bullets: return .text("•")
        case .numbers: return .text("\(numbers[line]).")
        case .quote: return .bar
        default: return nil
        }
      },
      style: { RichLook.apply(draft, to: $0) },
      onEdit: edit,
      onSelect: {
        selection = $0
        typed = nil
        isTyping = false
      }
    )
    .overlay(alignment: .topLeading) {
      if draft.rich.isEmpty {
        Text(placeholder).foregroundStyle(LiteTokens.Color.fgSubtle).allowsHitTesting(false).accessibilityHidden(true)
      }
    }
    .frame(minHeight: 112, alignment: .top)
    .padding(LiteTokens.Space.s3)
    .contentShape(Rectangle())
    .onTapGesture { isFocused = true }
  }

  static func numbers(of kinds: [LiteTextBlockKind]) -> [Int] {
    var number = 0
    return kinds.map {
      number = $0 == .numbers ? number + 1 : 0
      return number
    }
  }

  // MARK: Changes

  private var range: Range<Int> {
    let start = min(selection.location, draft.text.count)
    return start..<min(start + selection.length, draft.text.count)
  }

  private var style: LiteTextStyle {
    if let typed { return typed }
    guard range.isEmpty else { return draft.styles[range.lowerBound] }
    var style = draft.style(at: range.lowerBound)
    style.link = nil
    return style
  }

  private var currentLink: String? { draft.styles.indices.contains(range.lowerBound) ? draft.styles[range.lowerBound].link : nil }

  private func change(_ next: RichDraft, _ selection: NSRange, isTyping: Bool = false) {
    // One step of Undo takes back a whole word, not one letter.
    if !isTyping || !self.isTyping { undo.append(Step(draft: draft, selection: self.selection)) }
    if undo.count > 100 { undo.removeFirst() }
    redo = []
    self.isTyping = isTyping
    show(next, selection)
  }

  private func show(_ next: RichDraft, _ selection: NSRange) {
    draft = next
    self.selection = selection
    text = next.rich
  }

  private func goBack(from: inout [Step], to: inout [Step]) {
    guard let step = from.popLast() else { return }
    to.append(Step(draft: draft, selection: selection))
    isTyping = false
    show(step.draft, step.selection)
  }

  private func edit(_ new: String, _ caret: NSRange) {
    let edited = draft.edited(new, caret: NSMaxRange(caret), typed: style)
    if edited.string != new {
      // Return or Backspace changed the kind of the line instead of the text.
      let place = min(selection.location, edited.text.count)
      change(edited, NSRange(location: place, length: 0))
    } else if edited.text.count > draft.text.count, let turned = edited.shortcut(caret: NSMaxRange(caret)) {
      change(turned, NSRange(location: NSMaxRange(caret) - (edited.text.count - turned.text.count), length: 0))
    } else {
      change(edited, caret, isTyping: edited.text.count == draft.text.count + 1 && !new.hasSuffix(" "))
    }
  }

  private func toggle(_ key: WritableKeyPath<LiteTextStyle, Bool>) {
    if range.isEmpty {
      var next = style
      next[keyPath: key].toggle()
      typed = next
    } else {
      // When every letter has it already, the button takes it away.
      let isOn = draft.styles[range].allSatisfy { $0[keyPath: key] }
      change(draft.restyled(range) { $0[keyPath: key] = !isOn }, selection)
    }
  }

  private func set(_ link: String?) {
    var range = self.range
    if range.isEmpty, let now = currentLink {
      while range.lowerBound > 0, draft.styles[range.lowerBound - 1].link == now { range = range.lowerBound - 1..<range.upperBound }
      while range.upperBound < draft.styles.count, draft.styles[range.upperBound].link == now { range = range.lowerBound..<range.upperBound + 1 }
    } else if range.isEmpty, let link {
      // With nothing selected, the address itself becomes the text.
      let words = Array(link.replacingOccurrences(of: "https://", with: "").utf16)
      let next = String(decoding: Array(draft.text[..<range.lowerBound]) + words + Array(draft.text[range.lowerBound...]), as: UTF16.self)
      let caret = range.lowerBound + words.count
      return change(draft.edited(next, caret: caret, typed: LiteTextStyle(link: link)), NSRange(location: caret, length: 0))
    }
    change(draft.restyled(range) { $0.link = link }, selection)
  }

  // MARK: Toolbar

  private var tools: some View {
    ScrollView(.horizontal, showsIndicators: false) {
      HStack(spacing: 2) {
        kind(labels.heading, "textformat.size.larger", .heading)
        kind(labels.subheading, "textformat.size.smaller", .subheading)
        gap
        mark(labels.bold, "bold", \.isBold, "b")
        mark(labels.italic, "italic", \.isItalic, "i")
        mark(labels.underline, "underline", \.isUnderlined, "u")
        mark(labels.strikethrough, "strikethrough", \.isStruck)
        gap
        kind(labels.bulletedList, "list.bullet", .bullets)
        kind(labels.numberedList, "list.number", .numbers)
        kind(labels.quote, "text.quote", .quote)
        mark(labels.code, "chevron.left.forwardslash.chevron.right", \.isCode)
        tool(labels.link, "link", isOn: currentLink != nil, "k") {
          address = currentLink ?? ""
          isAskingLink = true
        }
        gap
        ChatIconButton(labels.undo, systemImage: "arrow.uturn.backward") { goBack(from: &undo, to: &redo) }
          .disabled(undo.isEmpty)
          .keyboardShortcut(isFocused ? KeyboardShortcut("z", modifiers: .command) : nil)
        ChatIconButton(labels.redo, systemImage: "arrow.uturn.forward") { goBack(from: &redo, to: &undo) }
          .disabled(redo.isEmpty)
          .keyboardShortcut(isFocused ? KeyboardShortcut("z", modifiers: [.command, .shift]) : nil)
      }
      .padding(LiteTokens.Space.s1)
    }
  }

  private var gap: some View {
    Rectangle().fill(LiteTokens.Color.line).frame(width: LiteTokens.Border.default, height: 20).padding(.horizontal, LiteTokens.Space.s1)
  }

  private func kind(_ title: String, _ systemImage: String, _ kind: LiteTextBlockKind) -> some View {
    let lines = draft.line(at: range.lowerBound)...draft.line(at: range.upperBound)
    return tool(title, systemImage, isOn: lines.allSatisfy { draft.kinds[$0] == kind }) {
      change(draft.turned(range, into: kind), selection)
    }
  }

  private func mark(
    _ title: String, _ systemImage: String, _ key: WritableKeyPath<LiteTextStyle, Bool>, _ shortcut: KeyEquivalent? = nil
  ) -> some View {
    tool(title, systemImage, isOn: style[keyPath: key], shortcut) { toggle(key) }
  }

  private func tool(
    _ title: String, _ systemImage: String, isOn: Bool, _ shortcut: KeyEquivalent? = nil, action: @escaping () -> Void
  ) -> some View {
    ChatIconButton(title, systemImage: systemImage, color: isOn ? LiteTokens.Color.link : LiteTokens.Color.fgMuted, action: action)
      .background(isOn ? LiteTokens.Color.primarySubtle : .clear, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
      .accessibilityAddTraits(isOn ? .isSelected : [])
      .keyboardShortcut(isFocused ? shortcut.map { KeyboardShortcut($0, modifiers: .command) } : nil)
  }
}

/// Turns the styles of a draft into the attributes of the system's text.
private enum RichLook {
  static func apply(_ draft: RichDraft, to storage: NSTextStorage) {
    storage.setAttributes([.font: font(.paragraph, LiteTextStyle()), .foregroundColor: SystemColor(LiteTokens.Color.fg)], range: NSRange(location: 0, length: storage.length))
    for (line, kind) in zip(draft.lines, draft.kinds) {
      // The break at the end belongs to the line.
      let whole = NSRange(location: line.lowerBound, length: min(line.count + 1, storage.length - line.lowerBound))
      storage.addAttributes([.paragraphStyle: paragraph(kind), .font: font(kind, LiteTextStyle())], range: whole)
      if kind == .quote { storage.addAttribute(.foregroundColor, value: SystemColor(LiteTokens.Color.fgMuted), range: whole) }
      var start = line.lowerBound
      while start < line.upperBound {
        let style = draft.styles[start]
        var end = start + 1
        while end < line.upperBound, draft.styles[end] == style { end += 1 }
        if style != LiteTextStyle() { storage.addAttributes(attributes(kind, style), range: NSRange(location: start, length: end - start)) }
        start = end
      }
    }
  }

  private static func attributes(_ kind: LiteTextBlockKind, _ style: LiteTextStyle) -> [NSAttributedString.Key: Any] {
    var attributes: [NSAttributedString.Key: Any] = [.font: font(kind, style)]
    if style.isUnderlined || style.link != nil { attributes[.underlineStyle] = NSUnderlineStyle.single.rawValue }
    if style.isStruck { attributes[.strikethroughStyle] = NSUnderlineStyle.single.rawValue }
    if style.isCode { attributes[.backgroundColor] = SystemColor(LiteTokens.Color.line) }
    if style.link != nil { attributes[.foregroundColor] = SystemColor(LiteTokens.Color.link) }
    return attributes
  }

  private static func paragraph(_ kind: LiteTextBlockKind) -> NSParagraphStyle {
    let style = NSMutableParagraphStyle()
    style.paragraphSpacing = kind == .bullets || kind == .numbers ? 4 : 8
    let indent: CGFloat = kind == .bullets || kind == .numbers ? 26 : kind == .quote ? 14 : 0
    style.firstLineHeadIndent = indent
    style.headIndent = indent
    return style
  }

  private static func font(_ kind: LiteTextBlockKind, _ style: LiteTextStyle) -> SystemFont {
    let base: SystemFont
    switch kind {
    case .heading: base = .preferredFont(forTextStyle: .title2)
    case .subheading: base = .preferredFont(forTextStyle: .title3)
    default: base = .preferredFont(forTextStyle: .body)
    }
    let isBold = style.isBold || kind == .heading || kind == .subheading
    let plain = style.isCode
      ? SystemFont.monospacedSystemFont(ofSize: base.pointSize * 0.92, weight: isBold ? .semibold : .regular)
      : SystemFont.systemFont(ofSize: base.pointSize, weight: isBold ? .semibold : .regular)
    guard style.isItalic else { return plain }
    #if canImport(UIKit)
    let traits = plain.fontDescriptor.symbolicTraits.union(.traitItalic)
    return plain.fontDescriptor.withSymbolicTraits(traits).map { UIFont(descriptor: $0, size: 0) } ?? plain
    #else
    return NSFontManager.shared.convert(plain, toHaveTrait: .italicFontMask)
    #endif
  }
}

/// A text box where an @ opens a list of people. The names stand out in the text.
public struct LiteMentionInput: View {
  @Environment(\.isEnabled) private var isEnabled
  @Environment(\.colorScheme) private var colorScheme
  @Environment(\.dynamicTypeSize) private var typeSize
  @State private var selection: NSRange
  @State private var query: String?
  @State private var isFocused = false
  let label: String
  @Binding var text: String
  let people: [LitePerson]
  let placeholder: String
  let supportingText: String?
  let isInvalid: Bool
  let onMentions: ([String]) -> Void
  let onSearch: (String) -> Void

  /// - Parameters:
  ///   - onMentions: gets the ids of the people whose names are in the text, each time it changes.
  ///   - onSearch: gets what is typed after the @, to load others from a server.
  public init(
    _ label: String,
    text: Binding<String>,
    people: [LitePerson],
    placeholder: String = "",
    supportingText: String? = nil,
    isInvalid: Bool = false,
    onMentions: @escaping (_ ids: [String]) -> Void = { _ in },
    onSearch: @escaping (_ query: String) -> Void = { _ in }
  ) {
    self.label = label
    _text = text
    self.people = people
    self.placeholder = placeholder
    self.supportingText = supportingText
    self.isInvalid = isInvalid
    self.onMentions = onMentions
    self.onSearch = onSearch
    _selection = State(initialValue: NSRange(location: text.wrappedValue.utf16.count, length: 0))
  }

  public var body: some View {
    FieldFrame(label: label, supportingText: supportingText, isInvalid: isInvalid) {
      StyledTextView(
        label: label,
        text: text,
        selection: selection,
        look: [AnyHashable(text), AnyHashable(people.map(\.name)), AnyHashable(colorScheme), AnyHashable(typeSize)] as [AnyHashable],
        isFocused: $isFocused,
        isEnabled: isEnabled,
        style: highlight,
        onEdit: { new, caret in
          text = new
          selection = caret
          onMentions(Mentions.ids(in: new, people))
          let word = caret.length == 0 ? Mentions.word(in: new, before: caret.location) : nil
          if let word, word != query { onSearch(word) }
          query = word
        },
        onSelect: { caret in
          selection = caret
          // Moving the caret closes the list, but only typing opens it.
          if query != nil { query = caret.length == 0 ? Mentions.word(in: text, before: caret.location) : nil }
        }
      )
      .overlay(alignment: .topLeading) {
        if text.isEmpty {
          Text(placeholder).foregroundStyle(LiteTokens.Color.fgSubtle).allowsHitTesting(false).accessibilityHidden(true)
        }
      }
      .frame(minHeight: 66, alignment: .top)
      .padding(LiteTokens.Space.s3)
      .contentShape(Rectangle())
      .onTapGesture { isFocused = true }
      .fieldBox(isFocused: isFocused, isInvalid: isInvalid)
      if let query, case let found = Mentions.found(query, people), !found.isEmpty { PeopleList(people: found, onPick: insert) }
    }
  }

  private func highlight(_ storage: NSTextStorage) {
    storage.setAttributes(
      [.font: SystemFont.preferredFont(forTextStyle: .body), .foregroundColor: SystemColor(LiteTokens.Color.fg)],
      range: NSRange(location: 0, length: storage.length)
    )
    for (range, _) in Mentions.ranges(in: storage.string, people) {
      storage.addAttributes(
        [.foregroundColor: SystemColor(LiteTokens.Color.link), .backgroundColor: SystemColor(LiteTokens.Color.primarySubtle)], range: range
      )
    }
  }

  private func insert(_ person: LitePerson) {
    let whole = text as NSString
    let length = (query ?? "").utf16.count + 1
    let range = NSRange(location: max(0, selection.location - length), length: min(length, selection.location))
    text = whole.replacingCharacters(in: range, with: "@\(person.name) ")
    selection = NSRange(location: range.location + person.name.utf16.count + 2, length: 0)
    query = nil
    onMentions(Mentions.ids(in: text, people))
  }
}

enum Mentions {
  /// Everybody whose name stands after an @. The longest names go first, so "@Ayu Pratama" wins over "@Ayu".
  static func ranges(in text: String, _ people: [LitePerson]) -> [(range: NSRange, person: LitePerson)] {
    guard !people.isEmpty else { return [] }
    let names = people.map(\.name).sorted { $0.count > $1.count }.map(NSRegularExpression.escapedPattern(for:)).joined(separator: "|")
    guard let pattern = try? NSRegularExpression(pattern: "@(\(names))(?![\\p{L}\\p{N}])") else { return [] }
    let whole = text as NSString
    return pattern.matches(in: text, range: NSRange(location: 0, length: whole.length)).compactMap { match in
      let name = whole.substring(with: match.range(at: 1))
      return people.first { $0.name == name }.map { (match.range, $0) }
    }
  }

  static func ids(in text: String, _ people: [LitePerson]) -> [String] {
    ranges(in: text, people).map { $0.person.id }.reduce(into: []) { if !$0.contains($1) { $0.append($1) } }
  }

  /// What stands between an @ and the caret, in at most two words. Nil without an @.
  static func word(in text: String, before caret: Int) -> String? {
    guard let pattern = try? NSRegularExpression(pattern: "(?:^|[\\s(])@([\\p{L}\\p{N}'’.-]*(?: [\\p{L}\\p{N}'’.-]*)?)$") else { return nil }
    let before = (text as NSString).substring(to: min(caret, (text as NSString).length))
    let match = pattern.firstMatch(in: before, range: NSRange(location: 0, length: (before as NSString).length))
    return match.map { (before as NSString).substring(with: $0.range(at: 1)) }
  }

  static func found(_ word: String, _ people: [LitePerson]) -> [LitePerson] {
    let word = forSearch(word)
    return people.filter { person in
      let name = forSearch(person.name)
      return name.hasPrefix(word) || name.split(separator: " ").contains { $0.hasPrefix(word) }
    }
  }
}
