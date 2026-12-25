import AVKit
import LiteDS
import SwiftUI

/// What a player plays, and where it is. Keep it in a `@StateObject`. It loads the file on the first `play()`, so a page full of
/// players costs nothing.
@MainActor
public final class LiteMedia: ObservableObject {
  /// Seconds from the start.
  @Published public private(set) var position: Double = 0
  /// Seconds, or 0 until it is known.
  @Published public private(set) var duration: Double
  @Published public private(set) var isPlaying = false
  @Published public private(set) var isLoading = false
  /// The file can't be read or played.
  @Published public private(set) var hasFailed = false
  @Published public private(set) var speed: Double = 1
  @Published private(set) var hasStarted = false
  /// The system player, for what this class does not do.
  public private(set) lazy var player = AVPlayer()
  private let url: URL
  private var reading: Task<Void, Never>?

  /// - Parameters:
  ///   - url: a file or a web address.
  ///   - duration: in seconds, to show before the file is loaded.
  public init(_ url: URL, duration: Double = 0) {
    self.url = url
    self.duration = duration
  }

  deinit { reading?.cancel() }

  public func play() {
    if player.currentItem == nil || hasFailed {
      hasFailed = false
      player.replaceCurrentItem(with: AVPlayerItem(url: url))
      if position > 0 { player.seek(to: time(position)) }
      isLoading = true
    }
    if duration > 0, position >= duration - 0.05 { seek(to: 0) }
    hasStarted = true
    isPlaying = true
    player.playImmediately(atRate: Float(speed))
    read()
  }

  public func pause() {
    player.pause()
    isPlaying = false
    reading?.cancel()
  }

  /// Goes to a moment, in seconds from the start.
  public func seek(to seconds: Double) {
    position = min(max(0, seconds), max(0, duration))
    if player.currentItem != nil { player.seek(to: time(position), toleranceBefore: .zero, toleranceAfter: .zero) }
  }

  public func changeSpeed(to speed: Double) {
    self.speed = speed
    if isPlaying { player.rate = Float(speed) }
  }

  private func time(_ seconds: Double) -> CMTime { CMTime(seconds: seconds, preferredTimescale: 600) }

  /// Looks at the system player ten times per second while it plays.
  private func read() {
    reading?.cancel()
    reading = Task { [weak self] in
      while !Task.isCancelled {
        guard let self, self.isPlaying else { return }
        self.look()
        try? await Task.sleep(nanoseconds: 100_000_000)
      }
    }
  }

  private func look() {
    guard let item = player.currentItem else { return }
    if item.status == .failed {
      hasFailed = true
      isLoading = false
      pause()
      return
    }
    guard item.status == .readyToPlay else { return }
    isLoading = player.timeControlStatus == .waitingToPlayAtSpecifiedRate
    if item.duration.isNumeric { duration = item.duration.seconds }
    position = player.currentTime().seconds
    if duration > 0, position >= duration - 0.05 {
      position = duration
      pause()
    }
  }
}

/// Plays a voice message, a song or an episode. For sound with the phone on silent, or in the background, set up the
/// `AVAudioSession` of your app.
public struct LiteAudioPlayer: View {
  @Environment(\.liteDataLabels) private var labels
  @ObservedObject var media: LiteMedia
  let title: String
  let details: String?
  let peaks: [Double]
  let cover: Image?

  /// - Parameters:
  ///   - peaks: how loud the sound is over time, each from 0 to 1. With them, people see and drag along the wave.
  ///   - cover: a picture of the album or the show.
  public init(_ title: String, details: String? = nil, media: LiteMedia, peaks: [Double] = [], cover: Image? = nil) {
    self.title = title
    self.details = details
    self.media = media
    self.peaks = peaks
    self.cover = cover
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      HStack(spacing: LiteTokens.Space.s3) {
        if let cover {
          cover.resizable().scaledToFill().frame(width: 52, height: 52).clipShape(RoundedRectangle(cornerRadius: LiteTokens.Radius.md)).accessibilityHidden(true)
        } else {
          IconTile(systemImage: "music.note")
        }
        NameAndDetails(name: title, details: details)
        Spacer(minLength: 0)
        PlayButton(media: media, size: 44)
      }
      if media.hasFailed { Text(labels.mediaFailed).small(LiteTokens.Color.danger) }
      GeometryReader { box in
        wave
          .contentShape(Rectangle())
          .gesture(DragGesture(minimumDistance: 0).onChanged { media.seek(to: $0.location.x / box.size.width * media.duration) })
      }
      .frame(height: peaks.isEmpty ? 20 : 40)
      .accessibilityElement()
      .accessibilityLabel(labels.position)
      .accessibilityValue("\(formatClock(media.position)) / \(formatClock(media.duration))")
      .accessibilityAdjustableAction { media.seek(to: media.position + ($0 == .increment ? 5 : -5)) }
      HStack(spacing: 0) {
        Text("\(formatClock(media.position)) / \(formatClock(media.duration))").small().monospacedDigit().accessibilityHidden(true)
        Spacer()
        ChatIconButton(labels.back15, systemImage: "gobackward.15") { media.seek(to: media.position - 15) }
        ChatIconButton(labels.forward15, systemImage: "goforward.15") { media.seek(to: media.position + 15) }
        Menu {
          Picker(labels.speed, selection: Binding { media.speed } set: { media.changeSpeed(to: $0) }) {
            ForEach([0.75, 1, 1.25, 1.5, 2], id: \.self) { Text(text($0)).tag($0) }
          }
        } label: {
          Text(text(media.speed)).font(ChatMetrics.caption.weight(.medium))
        }
        .menuStyle(.borderlessButton)
        .menuIndicator(.hidden)
        .tint(LiteTokens.Color.link)
        .fixedSize()
        .frame(minWidth: 44, minHeight: LiteTokens.Platform.sizeTarget)
        .accessibilityLabel(labels.speed)
        .accessibilityValue(text(media.speed))
      }
    }
    .padding(ChatMetrics.cardPadding)
    .chatCard()
    .onDisappear { media.pause() }
  }

  private func text(_ speed: Double) -> String { "\(speed.formatted())×" }

  private var wave: some View {
    let part = media.duration > 0 ? media.position / media.duration : 0
    return Canvas { context, size in
      if peaks.isEmpty {
        let middle = size.height / 2
        context.fill(Path(roundedRect: CGRect(x: 0, y: middle - 2, width: size.width, height: 4), cornerRadius: 2), with: .color(LiteTokens.Color.muted))
        context.fill(Path(roundedRect: CGRect(x: 0, y: middle - 2, width: size.width * part, height: 4), cornerRadius: 2), with: .color(LiteTokens.Color.link))
        let x = min(size.width - 6, max(6, size.width * part))
        context.fill(Path(ellipseIn: CGRect(x: x - 6, y: middle - 6, width: 12, height: 12)), with: .color(LiteTokens.Color.link))
        return
      }
      let step = size.width / CGFloat(peaks.count)
      let bar = min(step * 0.6, 4)
      for (i, peak) in peaks.enumerated() {
        let height = max(bar, size.height * min(1, max(0, peak)))
        let rect = CGRect(x: CGFloat(i) * step + (step - bar) / 2, y: (size.height - height) / 2, width: bar, height: height)
        let isPlayed = (Double(i) + 0.5) / Double(peaks.count) <= part
        context.fill(Path(roundedRect: rect, cornerRadius: bar / 2), with: .color(isPlayed ? LiteTokens.Color.link : LiteTokens.Color.lineStrong))
      }
    }
  }
}

private struct PlayButton: View {
  @Environment(\.liteDataLabels) private var labels
  @ObservedObject var media: LiteMedia
  let size: CGFloat
  var background = LiteTokens.Color.primary
  var color = LiteTokens.Color.primaryFg

  var body: some View {
    Button { media.isPlaying ? media.pause() : media.play() } label: {
      ZStack {
        Circle().fill(background)
        if media.isLoading {
          ProgressView().controlSize(.small).tint(color)
        } else {
          Image(systemName: media.isPlaying ? "pause.fill" : "play.fill").font(.system(size: size * 0.4)).foregroundStyle(color)
        }
      }
      .frame(width: size, height: size)
      .contentShape(Circle())
    }
    .buttonStyle(.plain)
    .accessibilityLabel(media.isPlaying ? labels.pause : labels.play)
  }
}

/// A video with a poster and a play button in the style of Lite. Once it plays, it has the controls people know from the system,
/// with full screen, subtitles and Picture in Picture.
public struct LiteVideoPlayer: View {
  @Environment(\.liteDataLabels) private var labels
  @ObservedObject var media: LiteMedia
  let title: String
  let poster: Image?
  let aspectRatio: CGFloat

  /// - Parameters:
  ///   - poster: what people see before the video starts.
  ///   - aspectRatio: width divided by height.
  public init(_ title: String, media: LiteMedia, poster: Image? = nil, aspectRatio: CGFloat = 16 / 9) {
    self.title = title
    self.media = media
    self.poster = poster
    self.aspectRatio = aspectRatio
  }

  public var body: some View {
    ZStack {
      LiteTokens.Primitive.neutral950
      if media.hasFailed {
        VStack(spacing: LiteTokens.Space.s3) {
          Text(labels.mediaFailed).font(.body).foregroundStyle(.white)
          PlayButton(media: media, size: 44, background: .white.opacity(0.2), color: .white)
        }
      } else if media.hasStarted {
        VideoPlayer(player: media.player)
      } else {
        if let poster { poster.resizable().scaledToFill() }
        LinearGradient(colors: [.clear, .black.opacity(0.7)], startPoint: .center, endPoint: .bottom)
        PlayButton(media: media, size: 64, background: .black.opacity(0.6), color: .white)
        HStack {
          Text(title).font(.headline).lineLimit(1)
          Spacer()
          if media.duration > 0 { Text(formatClock(media.duration)).font(ChatMetrics.caption).monospacedDigit() }
        }
        .foregroundStyle(.white)
        .padding(LiteTokens.Space.s4)
        .frame(maxHeight: .infinity, alignment: .bottom)
      }
    }
    .aspectRatio(aspectRatio, contentMode: .fit)
    .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
    .accessibilityElement(children: .contain)
    .accessibilityLabel(title)
    .onDisappear { media.pause() }
  }
}
