import LiteDS
import LiteDSComponents
import SwiftUI

/// A group of articles in ``LiteHelpCenterBlock``.
public struct LiteHelpTopic: Identifiable {
  public var id: String
  public var title: String
  public var details: String
  public var systemImage: String

  public init(id: String, title: String, details: String, systemImage: String) {
    self.id = id
    self.title = title
    self.details = details
    self.systemImage = systemImage
  }
}

/// The words of ``LiteHelpCenterBlock``. The defaults are an example: replace them with your own.
public struct LiteHelpCenterContent {
  public var title = "Help center"
  public var heading = "How can we help?"
  public var search = "Search the help center"
  public var clear = "Clear search"
  public var topics = [
    LiteHelpTopic(id: "start", title: "Getting started", details: "Set up your workspace and first project.", systemImage: "flag"),
    LiteHelpTopic(id: "team", title: "Your team", details: "Invite people and choose what they can do.", systemImage: "person.2"),
    LiteHelpTopic(id: "billing", title: "Billing", details: "Plans, invoices and payment methods.", systemImage: "creditcard"),
    LiteHelpTopic(
      id: "security",
      title: "Security",
      details: "Passkeys, sessions and two-step sign-in.",
      systemImage: "lock.shield"
    ),
    LiteHelpTopic(id: "connections", title: "Connections", details: "Link the tools you already use.", systemImage: "powerplug"),
    LiteHelpTopic(
      id: "problems",
      title: "Something is wrong",
      details: "Fix the most common problems.",
      systemImage: "lifepreserver"
    ),
  ]
  public var popular = "Popular articles"
  public var articles = [
    "Invite people to your workspace",
    "Change your plan",
    "Sign in with a passkey",
    "Export your data",
    "Cancel a subscription",
  ]
  public var results: (_ count: Int, _ text: String) -> String = {
    $0 > 0 ? "\($0) for “\($1)”" : "Nothing for “\($1)”. Try another word, or ask us."
  }
  public var contact = "Still stuck?"
  public var contactText = "A person answers within one working day."
  public var ask = "Contact support"

  public init() {
    #if os(macOS)
    title = "Help Center"
    popular = "Popular Articles"
    ask = "Contact Support…"
    #endif
  }
}

/// Search first, then topics, popular articles and a way to reach a person. Results follow what people type.
public struct LiteHelpCenterBlock: View {
  @State private var query: String
  let content: LiteHelpCenterContent
  let onOpenTopic: (_ topicID: String) -> Void
  let onOpenArticle: (_ title: String) -> Void
  let onContact: () -> Void

  /// - Parameter query: what is in the search field first.
  public init(
    query: String = "",
    content: LiteHelpCenterContent = LiteHelpCenterContent(),
    onOpenTopic: @escaping (_ topicID: String) -> Void,
    onOpenArticle: @escaping (_ title: String) -> Void,
    onContact: @escaping () -> Void
  ) {
    _query = State(initialValue: query)
    self.content = content
    self.onOpenTopic = onOpenTopic
    self.onOpenArticle = onOpenArticle
    self.onContact = onContact
  }

  static func found(_ articles: [String], query: String) -> [String] {
    let query = query.trimmingCharacters(in: .whitespaces)
    return query.isEmpty ? articles : articles.filter { $0.localizedStandardContains(query) }
  }

  public var body: some View {
    let text = query.trimmingCharacters(in: .whitespaces)
    let articles = Self.found(content.articles, query: query)
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s6) {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
          Text(content.heading).font(.title2.weight(.semibold)).accessibilityAddTraits(.isHeader)
          LiteSearchField(text: $query, prompt: content.search, clearLabel: content.clear)
        }
        if text.isEmpty { topics }
        VStack(alignment: .leading, spacing: 0) {
          Text(text.isEmpty ? content.popular : content.results(articles.count, text))
            .font(text.isEmpty ? .headline : .callout)
            .foregroundStyle(text.isEmpty ? LiteTokens.Color.fg : LiteTokens.Color.fgMuted)
            .accessibilityAddTraits(.isHeader)
            .padding(.bottom, LiteTokens.Space.s1)
          ForEach(articles, id: \.self, content: row)
        }
        contact
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: 640)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  private var topics: some View {
    LazyVGrid(columns: [GridItem(.adaptive(minimum: 220), spacing: LiteTokens.Space.s2)], spacing: LiteTokens.Space.s2) {
      ForEach(content.topics) { topic in
        Button {
          onOpenTopic(topic.id)
        } label: {
          HStack(spacing: LiteTokens.Space.s3) {
            Image(systemName: topic.systemImage)
              .foregroundStyle(LiteTokens.Color.link)
              .frame(width: LiteTokens.Space.s8, height: LiteTokens.Space.s8)
              .background(LiteTokens.Color.primarySubtle, in: shape)
              .accessibilityHidden(true)
            RowText(title: topic.title, details: topic.details)
          }
          .padding(LiteTokens.Space.s3)
          .frame(maxHeight: .infinity)
          .background(LiteTokens.Color.surface, in: shape)
          .contentShape(shape)
        }
        .buttonStyle(.plain)
      }
    }
  }

  private var shape: RoundedRectangle { RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous) }

  @ViewBuilder
  private func row(_ article: String) -> some View {
    Button {
      onOpenArticle(article)
    } label: {
      HStack {
        Text(article)
        Spacer()
        Image(systemName: "chevron.right").font(.footnote).foregroundStyle(LiteTokens.Color.fgSubtle).accessibilityHidden(true)
      }
      .frame(minHeight: LiteTokens.Platform.sizeTarget)
      .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    Divider().overlay(LiteTokens.Color.line)
  }

  private var contact: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      VStack(alignment: .leading, spacing: 2) {
        Text(content.contact).font(.headline).accessibilityAddTraits(.isHeader)
        Text(content.contactText).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      Button(content.ask, action: onContact).buttonStyle(.lite(.tinted))
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .padding(LiteTokens.Space.s4)
    .background(LiteTokens.Color.surface, in: shape)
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

private struct RowText: View {
  let title: String
  let details: String

  var body: some View {
    VStack(alignment: .leading, spacing: 2) {
      Text(title).foregroundStyle(LiteTokens.Color.fg)
      Text(details).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
    }
    .frame(maxWidth: .infinity, alignment: .leading)
    .accessibilityElement(children: .combine)
  }
}
