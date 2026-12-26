import LiteDS
import SwiftUI
#if canImport(UIKit)
import UIKit

typealias SystemFont = UIFont
typealias SystemColor = UIColor
typealias SystemTextView = UITextView
#else
import AppKit

typealias SystemFont = NSFont
typealias SystemColor = NSColor
typealias SystemTextView = NSTextView
#endif

/// The text view of the system, for text with more than one look. SwiftUI's own text editor shows only plain text.
struct StyledTextView {
  let label: String
  let text: String
  let selection: NSRange
  /// Changes when the text has to be styled again.
  let look: AnyHashable
  @Binding var isFocused: Bool
  let isEnabled: Bool
  /// Marks to draw in front of lines. Nil for text without lists.
  var marks: ((_ line: Int) -> LineMark?)?
  let style: (NSTextStorage) -> Void
  let onEdit: (_ text: String, _ caret: NSRange) -> Void
  let onSelect: (NSRange) -> Void

  @MainActor
  final class Coordinator: NSObject {
    var parent: StyledTextView
    private var look: AnyHashable?
    private var isApplying = false

    init(_ parent: StyledTextView) {
      self.parent = parent
    }

    func apply(to view: SystemTextView) {
      isApplying = true
      defer { isApplying = false }
      #if canImport(UIKit)
      let storage = view.textStorage
      let isComposing = view.markedTextRange != nil
      let current = view.text ?? ""
      #else
      guard let storage = view.textStorage else { return }
      let isComposing = view.hasMarkedText()
      let current = view.string
      #endif
      // Leave the letters alone while a keyboard for Chinese or Japanese puts them together.
      if isComposing { return }
      if current != parent.text { storage.replaceCharacters(in: NSRange(location: 0, length: storage.length), with: parent.text) }
      if look != parent.look || current != parent.text {
        look = parent.look
        storage.beginEditing()
        parent.style(storage)
        storage.endEditing()
        (view.layoutManager as? MarkingLayoutManager)?.marks = parent.marks
        #if canImport(UIKit)
        view.setNeedsDisplay()
        #else
        view.needsDisplay = true
        #endif
      }
      let length = storage.length
      let start = min(parent.selection.location, length)
      let selection = NSRange(location: start, length: min(parent.selection.length, length - start))
      #if canImport(UIKit)
      if view.selectedRange != selection { view.selectedRange = selection }
      #else
      if view.selectedRange() != selection { view.setSelectedRange(selection) }
      #endif
    }

    private func edited(_ text: String, _ selection: NSRange) {
      guard !isApplying else { return }
      parent.onEdit(text, selection)
    }

    private func selected(_ text: String, _ selection: NSRange) {
      // While people type, the selection moves before the new text arrives.
      guard !isApplying, text == parent.text, selection != parent.selection else { return }
      parent.onSelect(selection)
    }

    private func focused(_ isFocused: Bool) {
      if parent.isFocused != isFocused { parent.isFocused = isFocused }
    }
  }

  @MainActor
  func makeCoordinator() -> Coordinator { Coordinator(self) }

  private static func container() -> (NSTextContainer, MarkingLayoutManager) {
    let container = NSTextContainer(size: CGSize(width: 0, height: CGFloat.greatestFiniteMagnitude))
    container.widthTracksTextView = true
    container.lineFragmentPadding = 0
    let manager = MarkingLayoutManager()
    manager.addTextContainer(container)
    return (container, manager)
  }
}

#if canImport(UIKit)
/// Undo belongs to the editor, which also undoes headings and lists.
private final class PlainTextView: UITextView {
  /// Keeps the storage alive: a text view made from a container does not.
  let storage: NSTextStorage

  init(storage: NSTextStorage, container: NSTextContainer) {
    self.storage = storage
    super.init(frame: .zero, textContainer: container)
  }

  @available(*, unavailable)
  required init?(coder: NSCoder) { nil }

  override var undoManager: UndoManager? { nil }
}

extension StyledTextView: UIViewRepresentable {
  func makeUIView(context: Context) -> UITextView {
    let (container, manager) = Self.container()
    let storage = NSTextStorage()
    storage.addLayoutManager(manager)
    let view = PlainTextView(storage: storage, container: container)
    view.delegate = context.coordinator
    view.backgroundColor = .clear
    view.isScrollEnabled = false
    view.textContainerInset = .zero
    view.adjustsFontForContentSizeCategory = false
    view.font = .preferredFont(forTextStyle: .body)
    view.tintColor = UIColor(LiteTokens.Color.link)
    view.setContentCompressionResistancePriority(.defaultLow, for: .horizontal)
    return view
  }

  func updateUIView(_ view: UITextView, context: Context) {
    context.coordinator.parent = self
    view.accessibilityLabel = label
    view.isEditable = isEnabled
    context.coordinator.apply(to: view)
    if isFocused, !view.isFirstResponder, view.window != nil { DispatchQueue.main.async { view.becomeFirstResponder() } }
  }

  func sizeThatFits(_ proposal: ProposedViewSize, uiView view: UITextView, context: Context) -> CGSize? {
    guard let width = proposal.width, width.isFinite, width > 0 else { return nil }
    return CGSize(width: width, height: view.sizeThatFits(CGSize(width: width, height: .greatestFiniteMagnitude)).height)
  }
}

extension StyledTextView.Coordinator: UITextViewDelegate {
  func textViewDidChange(_ view: UITextView) { edited(view.text, view.selectedRange) }
  func textViewDidChangeSelection(_ view: UITextView) { selected(view.text, view.selectedRange) }
  func textViewDidBeginEditing(_ view: UITextView) { focused(true) }
  func textViewDidEndEditing(_ view: UITextView) { focused(false) }
}
#else
private final class PlainTextView: NSTextView {
  /// Keeps the storage alive: a text view made from a container does not.
  var storage: NSTextStorage?

  override func paste(_ sender: Any?) { pasteAsPlainText(sender) }

  override func becomeFirstResponder() -> Bool {
    let became = super.becomeFirstResponder()
    if became { onFocus?() }
    return became
  }

  var onFocus: (() -> Void)?

  override func setFrameSize(_ newSize: NSSize) {
    super.setFrameSize(newSize)
    fillWidth()
  }

  /// The text is as wide as the view, whatever width SwiftUI asked about last.
  func fillWidth() {
    guard let textContainer, frame.width > 0, textContainer.size.width != frame.width else { return }
    textContainer.size = CGSize(width: frame.width, height: .greatestFiniteMagnitude)
  }
}

extension StyledTextView: NSViewRepresentable {
  func makeNSView(context: Context) -> NSTextView {
    let (container, manager) = Self.container()
    let storage = NSTextStorage()
    storage.addLayoutManager(manager)
    let view = PlainTextView(frame: .zero, textContainer: container)
    view.storage = storage
    view.delegate = context.coordinator
    view.onFocus = { [weak coordinator = context.coordinator] in coordinator?.didFocus() }
    view.drawsBackground = false
    view.textContainerInset = .zero
    view.isVerticallyResizable = false
    view.allowsUndo = false
    view.usesFontPanel = false
    view.font = .preferredFont(forTextStyle: .body)
    view.insertionPointColor = NSColor(LiteTokens.Color.link)
    return view
  }

  func updateNSView(_ view: NSTextView, context: Context) {
    context.coordinator.parent = self
    view.setAccessibilityLabel(label)
    view.isEditable = isEnabled
    context.coordinator.apply(to: view)
    if isFocused, let window = view.window, window.firstResponder !== view {
      DispatchQueue.main.async { window.makeFirstResponder(view) }
    }
  }

  func sizeThatFits(_ proposal: ProposedViewSize, nsView view: NSTextView, context: Context) -> CGSize? {
    guard let width = proposal.width, width.isFinite, width > 0, let container = view.textContainer, let manager = view.layoutManager
    else { return nil }
    if container.size.width != width { container.size = CGSize(width: width, height: .greatestFiniteMagnitude) }
    manager.ensureLayout(for: container)
    let height = ceil(max(manager.usedRect(for: container).height, 17))
    (view as? PlainTextView)?.fillWidth()
    return CGSize(width: width, height: height)
  }
}

extension StyledTextView.Coordinator: NSTextViewDelegate {
  func didFocus() { focused(true) }

  func textDidChange(_ notification: Notification) {
    guard let view = notification.object as? NSTextView else { return }
    edited(view.string, view.selectedRange())
  }

  func textViewDidChangeSelection(_ notification: Notification) {
    guard let view = notification.object as? NSTextView else { return }
    selected(view.string, view.selectedRange())
  }

  func textDidEndEditing(_ notification: Notification) { focused(false) }
}
#endif

/// What stands in front of a line.
enum LineMark {
  case text(String)
  case bar
}

/// Draws dots, numbers and quote bars next to the text, so they never become part of it.
final class MarkingLayoutManager: NSLayoutManager {
  var marks: ((_ line: Int) -> LineMark?)?

  override func drawBackground(forGlyphRange glyphs: NSRange, at origin: CGPoint) {
    super.drawBackground(forGlyphRange: glyphs, at: origin)
    guard let marks, let storage = textStorage else { return }
    let text = storage.string as NSString
    var start = 0
    var line = 0
    while start <= text.length {
      let atEnd = start == text.length
      let range = atEnd ? NSRange(location: start, length: 0) : text.lineRange(for: NSRange(location: start, length: 0))
      if let mark = marks(line) {
        // An empty line at the end has no characters, but it has a place.
        let first = atEnd ? extraLineFragmentRect : lineFragmentRect(forGlyphAt: glyphIndexForCharacter(at: start), effectiveRange: nil)
        let last = atEnd ? first : lineFragmentRect(forGlyphAt: glyphIndexForCharacter(at: max(start, NSMaxRange(range) - 1)), effectiveRange: nil)
        draw(mark, first: first.offsetBy(dx: origin.x, dy: origin.y), last: last.offsetBy(dx: origin.x, dy: origin.y))
      }
      if atEnd { break }
      let endsWithBreak = text.character(at: NSMaxRange(range) - 1) == 10
      start = NSMaxRange(range)
      line += 1
      if start == text.length, !endsWithBreak { break }
    }
  }

  private func draw(_ mark: LineMark, first: CGRect, last: CGRect) {
    switch mark {
    case .text(let words):
      let attributes: [NSAttributedString.Key: Any] = [
        .font: SystemFont.preferredFont(forTextStyle: .body), .foregroundColor: SystemColor(LiteTokens.Color.fgMuted),
      ]
      (words as NSString).draw(at: CGPoint(x: first.minX + 4, y: first.minY), withAttributes: attributes)
    case .bar:
      SystemColor(LiteTokens.Color.lineStrong).setFill()
      let bar = CGRect(x: first.minX, y: first.minY, width: 3, height: last.maxY - first.minY)
      #if canImport(UIKit)
      UIRectFill(bar)
      #else
      bar.fill()
      #endif
    }
  }
}
