import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteNoResultsBlock``. The defaults are an example: replace them with your own.
public struct LiteNoResultsContent {
  public var title = "Projects"
  public var search = "Search projects"
  public var removeFilter: (_ filter: String) -> String = { "Remove filter \($0)" }
  public var heading: (_ query: String) -> String = { "No results for “\($0)”" }
  public var text = "Check the spelling, or remove a filter to see more."
  public var clear = "Clear filters"
  public var close = "Did you mean"

  public init() {
    #if os(macOS)
    clear = "Clear Filters"
    #endif
  }
}

/// What a search shows when nothing matches: the words, the filters in the way, and close matches to go on with. Put it in a
/// `NavigationStack`, which shows the search field.
public struct LiteNoResultsBlock: View {
  @Binding var query: String
  @Binding var filters: [String]
  let matches: [String]
  let content: LiteNoResultsContent
  let onOpen: (_ match: String) -> Void

  /// - Parameters:
  ///   - filters: the filters that are on.
  ///   - matches: the closest things you have.
  public init(
    query: Binding<String>,
    filters: Binding<[String]>,
    matches: [String],
    content: LiteNoResultsContent = LiteNoResultsContent(),
    onOpen: @escaping (_ match: String) -> Void
  ) {
    _query = query
    _filters = filters
    self.matches = matches
    self.content = content
    self.onOpen = onOpen
  }

  public var body: some View {
    ScrollView {
      VStack(spacing: LiteTokens.Space.s8) {
        if !filters.isEmpty { chips }
        VStack(spacing: LiteTokens.Space.s3) {
          StateIcon(systemImage: "magnifyingglass", color: LiteTokens.Color.fgMuted, background: LiteTokens.Color.muted)
          Text(content.heading(query))
            .font(.title2.weight(.semibold))
            .foregroundStyle(LiteTokens.Color.fg)
            .accessibilityAddTraits(.isHeader)
          Text(content.text).foregroundStyle(LiteTokens.Color.fgMuted)
          if !filters.isEmpty {
            Button(content.clear) { filters = [] }.buttonStyle(.lite(.tinted))
          }
        }
        .multilineTextAlignment(.center)
        if !matches.isEmpty { closeMatches }
      }
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: 560)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
    .liteSearchable(text: $query, prompt: content.search)
  }

  private var chips: some View {
    ScrollView(.horizontal, showsIndicators: false) {
      HStack(spacing: LiteTokens.Space.s2) {
        ForEach(filters, id: \.self) { filter in
          Button {
            filters.removeAll { $0 == filter }
          } label: {
            HStack(spacing: LiteTokens.Space.s1) {
              Text(filter)
              Image(systemName: "xmark").font(.caption2.weight(.semibold))
            }
          }
          .buttonStyle(.lite(.tinted))
          .controlSize(.small)
          .accessibilityLabel(content.removeFilter(filter))
        }
      }
    }
  }

  private var closeMatches: some View {
    VStack(alignment: .leading, spacing: 0) {
      Text(content.close)
        .font(.footnote)
        .foregroundStyle(LiteTokens.Color.fgMuted)
        .accessibilityAddTraits(.isHeader)
        .padding(.bottom, LiteTokens.Space.s1)
      ForEach(matches, id: \.self) { match in
        Button {
          onOpen(match)
        } label: {
          Text(match)
            .foregroundStyle(LiteTokens.Color.fg)
            .frame(maxWidth: .infinity, minHeight: LiteTokens.Platform.sizeTarget, alignment: .leading)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        Divider().overlay(LiteTokens.Color.line)
      }
    }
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

private struct StateIcon: View {
  let systemImage: String
  var color = LiteTokens.Color.link
  var background = LiteTokens.Color.primarySubtle

  var body: some View {
    Image(systemName: systemImage)
      .font(.title.weight(.medium))
      .foregroundStyle(color)
      .frame(width: LiteTokens.Space.s16, height: LiteTokens.Space.s16)
      .background(background, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.xl, style: .continuous))
      .accessibilityHidden(true)
  }
}
