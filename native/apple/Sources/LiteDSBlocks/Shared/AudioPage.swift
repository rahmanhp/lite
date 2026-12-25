import LiteDS
import LiteDSComponents
import SwiftUI

/// One episode in ``LiteAudioPageBlock``.
public struct LiteEpisode: Identifiable, Sendable {
  public var id: String
  public var title: String
  public var details: String
  public var length: String
  /// a file or a web address.
  public var url: URL
  /// how long it is, to show before the file is loaded.
  public var seconds: Double
  public var notes: [String]
  /// who says what.
  public var words: [LiteKeyValue]

  public init(
    id: String,
    title: String,
    details: String,
    length: String,
    url: URL,
    seconds: Double,
    notes: [String],
    words: [LiteKeyValue]
  ) {
    self.id = id
    self.title = title
    self.details = details
    self.length = length
    self.url = url
    self.seconds = seconds
    self.notes = notes
    self.words = words
  }

  /// The example episodes. They have no sound: give your own `url`.
  public static var examples: [LiteEpisode] {
    let url = URL(fileURLWithPath: "/dev/null")
    return [
      LiteEpisode(
        id: "14",
        title: "A slow morning",
        details: "Episode 14 · 21 December",
        length: "10 min",
        url: url,
        seconds: 600,
        notes: [
          "Why Dina starts every day without a screen, and what she draws instead.",
          "Her three tools: a pencil, a kitchen timer and a window.",
        ],
        words: [
          .init("Host", value: "What do you do first in the morning?"),
          .init("Dina", value: "I make tea, and I look outside until it is cold enough to drink."),
        ]
      ),
      LiteEpisode(
        id: "13",
        title: "Wood remembers",
        details: "Episode 13 · 14 December",
        length: "12 min",
        url: url,
        seconds: 720,
        notes: ["Bima on shelves, mistakes and measuring twice."],
        words: [.init("Host", value: "How did you begin?"), .init("Bima", value: "With a chair that fell apart.")]
      ),
      LiteEpisode(
        id: "12",
        title: "One color a week",
        details: "Episode 12 · 7 December",
        length: "9 min",
        url: url,
        seconds: 540,
        notes: ["Nadia painted with one color at a time for a year."],
        words: [.init("Host", value: "Which one was the hardest?"), .init("Nadia", value: "Yellow. It is never quiet.")]
      ),
    ]
  }
}

/// The words of ``LiteAudioPageBlock``. The defaults are an example: replace them with your own.
public struct LiteAudioPageContent {
  public var show = "Small talks"
  public var about = "People who make things, ten minutes at a time. New on Mondays."
  public var follow = "Follow"
  public var following = "Following"
  public var view = "About this episode"
  public var notes = "Notes"
  public var transcript = "Transcript"
  public var more = "More episodes"
  public var play: (_ title: String) -> String = { "Play \($0)" }

  public init() {
    #if os(macOS)
    show = "Small Talks"
    more = "More Episodes"
    #endif
  }
}

/// One episode to listen to, with its notes and its words, and the other ones below.
public struct LiteAudioPageBlock: View {
  /// The id of the episode that was chosen, or nil for the newest.
  @State private var chosen: String?
  @State private var showsWords = false
  @Binding var isFollowing: Bool
  let episodes: [LiteEpisode]
  let content: LiteAudioPageContent

  /// - Parameter episodes: the newest first. Start with ``LiteEpisode/examples``.
  public init(
    episodes: [LiteEpisode],
    isFollowing: Binding<Bool>,
    content: LiteAudioPageContent = LiteAudioPageContent()
  ) {
    self.episodes = episodes
    _isFollowing = isFollowing
    self.content = content
  }

  public var body: some View {
    let episode = episodes.first { $0.id == chosen } ?? episodes.first
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s5) {
        head
        if let episode {
          EpisodePlayer(episode: episode).id(episode.id)
          Picker(content.view, selection: $showsWords) {
            Text(content.notes).tag(false)
            Text(content.transcript).tag(true)
          }
          .labelsHidden()
          .litePicker(.segmented)
          if showsWords { words(episode) } else { notes(episode) }
        }
        Text(content.more).font(.headline).accessibilityAddTraits(.isHeader)
        VStack(spacing: 0) {
          ForEach(episodes.filter { $0.id != episode?.id }) { row($0) }
        }
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: 640)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.show)
  }

  private var head: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      HStack(spacing: LiteTokens.Space.s4) {
        Text(content.show.prefix(1))
          .font(.largeTitle.weight(.semibold))
          .foregroundStyle(LiteTokens.Color.primaryFg)
          .padding(LiteTokens.Space.s3)
          .frame(width: 80, height: 80, alignment: .bottomLeading)
          .background(LiteTokens.Color.primary, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.lg, style: .continuous))
          .accessibilityHidden(true)
        VStack(alignment: .leading, spacing: 2) {
          Text(content.show).font(.title2.weight(.semibold)).accessibilityAddTraits(.isHeader)
          Text(content.about).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
        }
      }
      Button {
        isFollowing.toggle()
      } label: {
        Text(isFollowing ? content.following : content.follow).frame(maxWidth: fillsWidth ? .infinity : nil)
      }
      .buttonStyle(.lite(isFollowing ? .tinted : .filled))
    }
  }

  private func notes(_ episode: LiteEpisode) -> some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
      ForEach(episode.notes, id: \.self) { Text($0) }
    }
  }

  private func words(_ episode: LiteEpisode) -> some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      ForEach(episode.words, id: \.self) { line in
        HStack(alignment: .firstTextBaseline, spacing: LiteTokens.Space.s3) {
          Text(line.label).fontWeight(.semibold).frame(width: 56, alignment: .leading)
          Text(line.value ?? "")
        }
        .accessibilityElement(children: .combine)
      }
    }
  }

  private func row(_ episode: LiteEpisode) -> some View {
    VStack(spacing: 0) {
      Divider().overlay(LiteTokens.Color.line)
      Button {
        chosen = episode.id
      } label: {
        HStack(spacing: LiteTokens.Space.s3) {
          RowIcon(systemImage: "play")
          RowText(title: episode.title, details: episode.details)
          Text(episode.length).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
        }
        .padding(.vertical, LiteTokens.Space.s3)
        .contentShape(Rectangle())
      }
      .buttonStyle(.plain)
      .accessibilityLabel("\(content.play(episode.title)), \(episode.details), \(episode.length)")
    }
  }
}

/// Holds the sound of one episode. Another episode gets a new one.
private struct EpisodePlayer: View {
  @StateObject private var media: LiteMedia
  let episode: LiteEpisode

  init(episode: LiteEpisode) {
    _media = StateObject(wrappedValue: LiteMedia(episode.url, duration: episode.seconds))
    self.episode = episode
  }

  var body: some View {
    LiteAudioPlayer(episode.title, details: episode.details, media: media).onDisappear { media.pause() }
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

/// Buttons fill the width of an iPhone screen, not of a window.
#if os(iOS)
private let fillsWidth = true
#else
private let fillsWidth = false
#endif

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
