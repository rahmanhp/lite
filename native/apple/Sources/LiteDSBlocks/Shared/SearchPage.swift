import LiteDS
import LiteDSComponents
import SwiftUI

/// A kind of result in ``LiteSearchPageBlock``.
public struct LiteResultKind: Identifiable {
  public var id: String
  public var name: String
  public var systemImage: String

  public init(id: String, name: String, systemImage: String) {
    self.id = id
    self.name = name
    self.systemImage = systemImage
  }
}

/// Something ``LiteSearchPageBlock`` can find. `kindID` is the id of a ``LiteResultKind``.
public struct LiteSearchResult: Identifiable {
  public var id: String
  public var kindID: String
  public var title: String
  public var path: String
  public var text: String

  public init(id: String, kindID: String, title: String, path: String, text: String) {
    self.id = id
    self.kindID = kindID
    self.title = title
    self.path = path
    self.text = text
  }
}

/// The words of ``LiteSearchPageBlock``. The defaults are an example: replace them with your own.
public struct LiteSearchPageContent {
  public var title = "Search"
  public var search = "Projects, files and people"
  public var clearSearch = "Clear search"
  public var kinds = [
    LiteResultKind(id: "project", name: "Projects", systemImage: "folder"),
    LiteResultKind(id: "file", name: "Files", systemImage: "doc"),
    LiteResultKind(id: "person", name: "People", systemImage: "person"),
  ]
  public var count: (_ count: Int, _ query: String) -> String = { $0 == 1 ? "1 result for “\($1)”" : "\($0) results for “\($1)”" }
  public var recent = "Searched before"
  public var before = ["price list", "brand", "Dina"]
  public var none: (_ query: String) -> String = { "Nothing found for “\($0)”" }
  public var noneText = "Check the spelling, or try one of these."
  public var results = [
    LiteSearchResult(
      id: "1",
      kindID: "project",
      title: "Launch week",
      path: "Marketing",
      text: "Everything for the launch on Tuesday 5 January."
    ),
    LiteSearchResult(
      id: "2",
      kindID: "file",
      title: "Launch plan",
      path: "Marketing / Launch week",
      text: "One idea for each day: a teaser, the launch and a customer story."
    ),
    LiteSearchResult(
      id: "3",
      kindID: "file",
      title: "Price list 2027",
      path: "Finance",
      text: "The prices that start on the day of the launch."
    ),
    LiteSearchResult(id: "4", kindID: "file", title: "Brand guide", path: "Design", text: "Colors, type and how to use the logo."),
    LiteSearchResult(id: "5", kindID: "person", title: "Dina Kusuma", path: "Support", text: "Answers questions about the launch."),
    LiteSearchResult(id: "6", kindID: "person", title: "Ana Putri", path: "Design", text: "Looks after the brand."),
  ]

  public init() {
    #if os(macOS)
    recent = "Searched Before"
    #endif
  }
}

/// A page for all results: they change while people type, the found word is marked, and chips say how many of each kind.
public struct LiteSearchPageBlock: View {
  @State private var kind: String?
  @Binding var query: String
  let content: LiteSearchPageContent
  let onOpen: (_ resultID: String) -> Void

  public init(
    query: Binding<String>,
    content: LiteSearchPageContent = LiteSearchPageContent(),
    onOpen: @escaping (_ resultID: String) -> Void
  ) {
    _query = query
    self.content = content
    self.onOpen = onOpen
  }

  static func found(_ results: [LiteSearchResult], query: String) -> [LiteSearchResult] {
    results.filter { result in [result.title, result.path, result.text].contains { $0.localizedCaseInsensitiveContains(query) } }
  }

  /// The text with the found words marked.
  static func marked(_ text: String, _ word: String) -> AttributedString {
    var marked = AttributedString()
    var rest = text[...]
    while !word.isEmpty, let found = rest.range(of: word, options: .caseInsensitive) {
      marked.append(AttributedString(String(rest[..<found.lowerBound])))
      var part = AttributedString(String(rest[found]))
      part.foregroundColor = LiteTokens.Color.fg
      part.backgroundColor = LiteTokens.Color.warningSubtle
      marked.append(part)
      rest = rest[found.upperBound...]
    }
    marked.append(AttributedString(String(rest)))
    return marked
  }

  public var body: some View {
    let word = query.trimmingCharacters(in: .whitespaces)
    let found = word.isEmpty ? [] : Self.found(content.results, query: word)
    let shown = found.filter { kind == nil || $0.kindID == kind }
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
        LiteSearchField(text: $query, prompt: content.search, clearLabel: content.clearSearch)
        if word.isEmpty {
          Text(content.recent).font(.headline).accessibilityAddTraits(.isHeader)
          suggestions
        } else if found.isEmpty {
          Text(content.none(word)).font(.headline).accessibilityAddTraits(.updatesFrequently).padding(.top, LiteTokens.Space.s4)
          Text(content.noneText).foregroundStyle(LiteTokens.Color.fgMuted)
          suggestions
        } else {
          LiteFilterChips(isScrolling: false) {
            ForEach(content.kinds) { one in
              let count = found.filter { $0.kindID == one.id }.count
              LiteFilterChip("\(one.name) \(count)", isOn: isOn(one.id)).disabled(count == 0)
            }
          }
          Text(content.count(shown.count, word))
            .font(.callout)
            .foregroundStyle(LiteTokens.Color.fgMuted)
            .accessibilityAddTraits(.updatesFrequently)
          LazyVStack(spacing: 0) { ForEach(shown) { row($0, word) } }
        }
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: 640)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
    .onChange(of: query) { _ in kind = nil }
  }

  private var suggestions: some View {
    LiteSuggestions(content.before) { query = $0 }
  }

  private func isOn(_ id: String) -> Binding<Bool> {
    Binding(get: { kind == id }, set: { kind = $0 ? id : nil })
  }

  @ViewBuilder
  private func row(_ result: LiteSearchResult, _ word: String) -> some View {
    Button {
      onOpen(result.id)
    } label: {
      HStack(alignment: .top, spacing: LiteTokens.Space.s3) {
        if let kind = content.kinds.first(where: { $0.id == result.kindID }) {
          RowIcon(systemImage: kind.systemImage)
        }
        VStack(alignment: .leading, spacing: 2) {
          Text(Self.marked(result.title, word)).font(.body.weight(.medium))
          Text(result.path).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
          Text(Self.marked(result.text, word)).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
        }
        .multilineTextAlignment(.leading)
        Spacer(minLength: 0)
      }
      .padding(.vertical, LiteTokens.Space.s3)
      .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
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

private struct RowIcon: View {
  let systemImage: String

  var body: some View {
    Image(systemName: systemImage)
      .foregroundStyle(LiteTokens.Color.fgMuted)
      .frame(width: LiteTokens.Space.s8, height: LiteTokens.Space.s8)
      .background(LiteTokens.Color.muted, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
      .accessibilityHidden(true)
  }
}
