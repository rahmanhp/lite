import LiteDS
import LiteDSComponents
import SwiftUI

/// One post in ``LiteSocialFeedBlock``.
public struct LiteSocialPost: Identifiable {
  public var id: String
  public var name: String
  public var details: String
  public var text: String
  /// what each photo shows, for VoiceOver.
  public var photos: [String]
  /// the photos. Without them the block shows a drawing.
  public var pictures: [Image]
  public var reactions: [LiteReaction]
  public var comments: Int
  public var isSaved: Bool

  public init(
    id: String,
    name: String,
    details: String,
    text: String,
    photos: [String] = [],
    pictures: [Image] = [],
    reactions: [LiteReaction] = [],
    comments: Int = 0,
    isSaved: Bool = false
  ) {
    self.id = id
    self.name = name
    self.details = details
    self.text = text
    self.photos = photos
    self.pictures = pictures
    self.reactions = reactions
    self.comments = comments
    self.isSaved = isSaved
  }

  /// The example posts.
  public static var examples: [LiteSocialPost] {
    [
      LiteSocialPost(
        id: "hike",
        name: "Nadia Lestari",
        details: "Bandung · 2 hours ago",
        text: "Up at four for this. Worth every step.",
        photos: ["Red hills at sunrise", "Blue hills an hour later"],
        reactions: [LiteReaction("❤️", count: 24, isMine: true), LiteReaction("🎉", count: 5)],
        comments: 8
      ),
      LiteSocialPost(
        id: "shelf",
        name: "Bima Surya",
        details: "Jakarta · Yesterday",
        text: "My first shelf is on the wall, and it is almost straight. Any tips for the next one?",
        reactions: [LiteReaction("👍", count: 11)],
        comments: 14
      ),
    ]
  }
}

/// The words of ``LiteSocialFeedBlock``. The defaults are an example: replace them with your own.
public struct LiteSocialFeedContent {
  public var title = "Home"
  public var you = "Raka Putra"
  public var field = "Write a post"
  public var prompt = "What did you make today?"
  public var post = "Post"
  public var photos = "Photos"
  public var save: (_ name: String) -> String = { "Save the post of \($0)" }
  public var comments: (_ count: Int) -> String = { $0 == 1 ? "1 comment" : "\($0) comments" }

  public init() {}
}

/// Posts from people you follow, with photos to swipe and reactions. A new post is written on top.
public struct LiteSocialFeedBlock: View {
  @State private var draft = ""
  @Binding var posts: [LiteSocialPost]
  let content: LiteSocialFeedContent
  let onPost: (_ text: String) -> Void
  let onOpenComments: (_ postID: String) -> Void

  /// - Parameters:
  ///   - posts: the newest first. Start with ``LiteSocialPost/examples``.
  ///   - onPost: gets the text of a new post: put it on top of `posts`.
  public init(
    posts: Binding<[LiteSocialPost]>,
    content: LiteSocialFeedContent = LiteSocialFeedContent(),
    onPost: @escaping (_ text: String) -> Void,
    onOpenComments: @escaping (_ postID: String) -> Void
  ) {
    _posts = posts
    self.content = content
    self.onPost = onPost
    self.onOpenComments = onOpenComments
  }

  public var body: some View {
    GeometryReader { box in
      let width = min(box.size.width, 560) - LiteTokens.Space.s4 * 2
      ScrollView {
        LazyVStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
          composer
          ForEach($posts) { $post in
            Divider().overlay(LiteTokens.Color.line)
            article($post, width: max(200, width))
          }
        }
        .foregroundStyle(LiteTokens.Color.fg)
        .padding(LiteTokens.Space.s4)
        .frame(maxWidth: 560)
        .frame(maxWidth: .infinity)
      }
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  private var composer: some View {
    let text = draft.trimmingCharacters(in: .whitespacesAndNewlines)
    return HStack(alignment: .top, spacing: LiteTokens.Space.s3) {
      Initials(name: content.you, size: LiteTokens.Space.s10)
      VStack(alignment: .trailing, spacing: LiteTokens.Space.s2) {
        TextField(content.field, text: $draft, prompt: Text(content.prompt), axis: .vertical)
          .lineLimit(2...6)
          .labelsHidden()
          .padding(.vertical, LiteTokens.Space.s2)
          .liteTextField()
        Button(content.post) {
          onPost(text)
          draft = ""
        }
        .buttonStyle(.lite)
        .disabled(text.isEmpty)
      }
    }
  }

  private func article(_ post: Binding<LiteSocialPost>, width: CGFloat) -> some View {
    let one = post.wrappedValue
    return VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      HStack(spacing: LiteTokens.Space.s3) {
        Initials(name: one.name, size: LiteTokens.Space.s10)
        VStack(alignment: .leading, spacing: 0) {
          Text(one.name).font(.headline).accessibilityAddTraits(.isHeader)
          Text(one.details).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
        }
        Spacer()
        Button {
          post.wrappedValue.isSaved.toggle()
        } label: {
          Label(content.save(one.name), systemImage: one.isSaved ? "bookmark.fill" : "bookmark").labelStyle(.iconOnly)
        }
        .buttonStyle(.liteIcon(.plain))
        .accessibilityAddTraits(one.isSaved ? .isSelected : [])
      }
      Text(one.text)
      if !one.photos.isEmpty {
        LiteCarousel(content.photos, count: one.photos.count, slideWidth: width) { photo(one, $0, width: width) }
      }
      HStack {
        LiteReactionBar(one.reactions) { post.wrappedValue.reactions = $0 }
        Spacer(minLength: LiteTokens.Space.s2)
        Button {
          onOpenComments(one.id)
        } label: {
          Label(content.comments(one.comments), systemImage: "bubble.left").lineLimit(1).fixedSize()
        }
        .buttonStyle(.lite(.plain))
      }
    }
  }

  private func photo(_ post: LiteSocialPost, _ i: Int, width: CGFloat) -> some View {
    Group {
      if post.pictures.indices.contains(i) {
        post.pictures[i].resizable().scaledToFill()
      } else {
        HillDrawing(isEarly: i % 2 == 0)
      }
    }
    .frame(width: width, height: width * 9 / 16)
    .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Radius.lg, style: .continuous))
    .accessibilityElement()
    .accessibilityAddTraits(.isImage)
    .accessibilityLabel(post.photos[i])
  }
}

/// Stands in for a real photo, so the example needs no files.
private struct HillDrawing: View {
  let isEarly: Bool

  var body: some View {
    Canvas { context, size in
      let sun = CGRect(x: size.width * 0.64, y: size.height * 0.2, width: size.height * 0.27, height: size.height * 0.27)
      context.fill(Path(ellipseIn: sun), with: .color(Color(red: 1, green: 0.96, blue: 0.94)))
      let far = isEarly ? Color(red: 1, green: 0.62, blue: 0.58) : Color(red: 0.42, green: 0.6, blue: 1)
      let near = isEarly ? Color(red: 0.4, green: 0, blue: 0.02) : Color(red: 0.03, green: 0.2, blue: 0.69)
      context.fill(hill(size, from: 0.71, by: 0.4, to: 0.53), with: .color(far))
      context.fill(hill(size, from: 0.89, by: 0.62, to: 0.73), with: .color(near))
    }
    .background(isEarly ? Color(red: 0.98, green: 0.8, blue: 0.64) : Color(red: 0.87, green: 0.92, blue: 1))
  }

  private func hill(_ size: CGSize, from left: CGFloat, by top: CGFloat, to right: CGFloat) -> Path {
    Path { path in
      path.move(to: CGPoint(x: 0, y: left * size.height))
      path.addCurve(
        to: CGPoint(x: size.width, y: right * size.height),
        control1: CGPoint(x: size.width * 0.3, y: top * size.height),
        control2: CGPoint(x: size.width * 0.6, y: right * size.height * 1.2)
      )
      path.addLine(to: CGPoint(x: size.width, y: size.height))
      path.addLine(to: CGPoint(x: 0, y: size.height))
      path.closeSubpath()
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

/// The first letters of a name in a circle. They only repeat the name, so VoiceOver skips them.
private struct Initials: View {
  let name: String
  var size = LiteTokens.Space.s8

  var body: some View {
    Text(name.split(separator: " ").prefix(2).compactMap(\.first).map(String.init).joined())
      .font(size > LiteTokens.Space.s10 ? .title2.weight(.medium) : .footnote.weight(.semibold))
      .foregroundStyle(LiteTokens.Color.link)
      .frame(width: size, height: size)
      .background(LiteTokens.Color.primarySubtle, in: Circle())
      .accessibilityHidden(true)
  }
}
