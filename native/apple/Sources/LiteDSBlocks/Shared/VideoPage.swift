import LiteDS
import LiteDSComponents
import SwiftUI

/// One video to watch next on ``LiteVideoPageBlock``.
public struct LiteNextVideo: Identifiable {
  public var id: String
  public var title: String
  public var length: String
  /// without one the block shows a color.
  public var picture: Image?
  public var color: Color

  public init(
    id: String,
    title: String,
    length: String,
    picture: Image? = nil,
    color: Color = LiteTokens.Color.primary
  ) {
    self.id = id
    self.title = title
    self.length = length
    self.picture = picture
    self.color = color
  }
}

/// The words of ``LiteVideoPageBlock``. The defaults are an example: replace them with your own.
public struct LiteVideoPageContent {
  public var page = "Video"
  public var title = "Slow colors"
  public var details = "12,480 views · 18 December 2026"
  public var author = "Studio Kopi"
  public var followers = "8,200 followers"
  public var follow = "Follow"
  public var following = "Following"
  public var about = "Three minutes of color to look at while you breathe. Made with paint, water and a lot of patience."
  public var comments = "Comments"
  public var next = "Up next"
  public var videos = [
    LiteNextVideo(id: "ink", title: "Ink in water", length: "4 min"),
    LiteNextVideo(id: "making", title: "The making of", length: "9 min", color: LiteTokens.Color.warning),
    LiteNextVideo(id: "paper", title: "Paper folds", length: "3 min", color: LiteTokens.Color.success),
  ]

  public init() {
    #if os(macOS)
    title = "Slow Colors"
    next = "Up Next"
    #endif
  }
}

/// A video with who made it, reactions and the talk about it, and what to watch next beside it.
public struct LiteVideoPageBlock: View {
  @Binding var isFollowing: Bool
  @Binding var reactions: [LiteReaction]
  let video: LiteMedia
  let poster: Image?
  let comments: [LiteComment]
  let me: LitePerson
  let commentActions: LiteCommentActions
  let content: LiteVideoPageContent
  let onOpenVideo: (_ videoID: String) -> Void

  /// - Parameters:
  ///   - video: what plays. Keep it in a `@StateObject`.
  ///   - poster: the picture before the video starts.
  ///   - comments: the talk, oldest first.
  ///   - me: the person who looks.
  ///   - commentActions: what people can do with the talk.
  public init(
    video: LiteMedia,
    poster: Image? = nil,
    isFollowing: Binding<Bool>,
    reactions: Binding<[LiteReaction]>,
    comments: [LiteComment],
    me: LitePerson,
    commentActions: LiteCommentActions,
    content: LiteVideoPageContent = LiteVideoPageContent(),
    onOpenVideo: @escaping (_ videoID: String) -> Void
  ) {
    self.video = video
    self.poster = poster
    _isFollowing = isFollowing
    _reactions = reactions
    self.comments = comments
    self.me = me
    self.commentActions = commentActions
    self.content = content
    self.onOpenVideo = onOpenVideo
  }

  public var body: some View {
    GeometryReader { box in
      let isWide = box.size.width >= 760
      ScrollView {
        SideBySide(isWide: isWide) {
          VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
            LiteVideoPlayer(content.title, media: video, poster: poster)
            about
            if !isWide { next }
            Text(content.comments).font(.headline).accessibilityAddTraits(.isHeader)
            LiteCommentThread(comments, me: me, actions: commentActions)
          }
          .frame(maxWidth: .infinity, alignment: .leading)
          if isWide { next.frame(width: 256) }
        }
        .foregroundStyle(LiteTokens.Color.fg)
        .padding(LiteTokens.Space.s4)
        .frame(maxWidth: 1_120)
        .frame(maxWidth: .infinity)
      }
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.page)
  }

  private var about: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      VStack(alignment: .leading, spacing: 2) {
        Text(content.title).font(.title2.weight(.semibold)).accessibilityAddTraits(.isHeader)
        Text(content.details).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      HStack(spacing: LiteTokens.Space.s3) {
        Initials(name: content.author, size: LiteTokens.Space.s10)
        RowText(title: content.author, details: content.followers)
        Button(isFollowing ? content.following : content.follow) { isFollowing.toggle() }
          .buttonStyle(.lite(isFollowing ? .tinted : .filled))
      }
      Text(content.about)
      LiteReactionBar(reactions) { reactions = $0 }
    }
  }

  private var next: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      Text(content.next).font(.headline).accessibilityAddTraits(.isHeader)
      ForEach(content.videos) { video in
        Button {
          onOpenVideo(video.id)
        } label: {
          HStack(spacing: LiteTokens.Space.s3) {
            Group {
              if let picture = video.picture { picture.resizable().scaledToFill() } else { video.color }
            }
            .frame(width: 112, height: 63)
            .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
            .accessibilityHidden(true)
            RowText(title: video.title, details: video.length)
          }
          .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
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

/// Parts next to each other in a wide window or on iPad, below each other on iPhone.
private struct SideBySide<Content: View>: View {
  let isWide: Bool
  @ViewBuilder let content: Content

  var body: some View {
    let layout =
      isWide
      ? AnyLayout(HStackLayout(alignment: .top, spacing: LiteTokens.Space.s6))
      : AnyLayout(VStackLayout(alignment: .leading, spacing: LiteTokens.Space.s4))
    layout { content }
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
