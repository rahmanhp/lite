import LiteDS
import SwiftUI

public enum LiteVoiceInputStatus: Sendable {
  case idle
  case listening
  /// The words are being written down.
  case processing
  case error
}

/// Talk instead of type. One round button; while it listens it grows into a bar with the voice, the time, Cancel and Finish,
/// then a spinner while the words are written down. Your app records and asks for the microphone, this shows the state.
public struct LiteVoiceInput: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.isEnabled) private var isEnabled
  @Environment(\.liteAgentLabels) private var labels
  @Environment(\.liteChatLabels) private var chat
  let status: LiteVoiceInputStatus
  let level: Double
  let error: String?
  let onStart: () -> Void
  let onCancel: () -> Void
  let onFinish: () -> Void

  #if os(macOS)
  private let height: CGFloat = 36
  #else
  private let height: CGFloat = 48
  #endif

  /// - Parameters:
  ///   - level: the loudness from 0 to 1. The bars follow it.
  ///   - error: the line for an error. Says that the microphone is off when it is left out.
  ///   - onCancel: stops and throws the recording away.
  ///   - onFinish: stops and keeps the recording.
  public init(
    _ status: LiteVoiceInputStatus,
    level: Double = 0,
    error: String? = nil,
    onStart: @escaping () -> Void,
    onCancel: @escaping () -> Void,
    onFinish: @escaping () -> Void
  ) {
    self.status = status
    self.level = min(max(level, 0), 1)
    self.error = error
    self.onStart = onStart
    self.onCancel = onCancel
    self.onFinish = onFinish
  }

  private var isBar: Bool { status == .listening || status == .processing }

  public var body: some View {
    HStack(spacing: LiteTokens.Space.s3) {
      Group {
        switch status {
        case .listening: listening
        case .processing:
          HStack(spacing: LiteTokens.Space.s3) {
            Working()
            Text(labels.writingDown).font(ChatMetrics.reasoning).foregroundStyle(LiteTokens.Color.fgMuted)
            Spacer(minLength: 0)
          }
          .padding(.horizontal, LiteTokens.Space.s4)
          .accessibilityElement(children: .combine)
        case .idle, .error: start
        }
      }
      .transition(.opacity)
      .frame(maxWidth: isBar ? 400 : height)
      .frame(height: height)
      .background(isBar || !isEnabled ? LiteTokens.Color.muted : LiteTokens.Color.primary, in: Capsule())
      .clipShape(Capsule())
      if status == .error {
        Label(error ?? labels.microphoneOff, systemImage: "exclamationmark.circle")
          .font(ChatMetrics.reasoning)
          .foregroundStyle(LiteTokens.Color.danger)
          .transition(.opacity)
      }
    }
    .animation(reduceMotion ? nil : LiteTokens.Spring.snappy, value: status)
    .accessibilityElement(children: .contain)
    .onChange(of: status) { status in
      switch status {
      case .listening: announce(labels.listening)
      case .processing: announce(labels.writingDown)
      case .error: announce(error ?? labels.microphoneOff)
      case .idle: break
      }
    }
  }

  private var start: some View {
    Button(action: onStart) {
      Image(systemName: "mic.fill")
        .font(.system(size: LiteTokens.Platform.iconControl * 0.85))
        .foregroundStyle(isEnabled ? LiteTokens.Color.primaryFg : LiteTokens.Color.fgSubtle)
        .frame(width: height, height: height)
        .contentShape(Circle())
    }
    .buttonStyle(.plain)
    .help(labels.startTalking)
    .accessibilityLabel(status == .error ? chat.retry : labels.startTalking)
  }

  private var listening: some View {
    HStack(spacing: LiteTokens.Space.s2) {
      ChatIconButton(labels.cancelRecording, systemImage: "xmark", action: onCancel)
      Waveform(level: level)
      Clock()
      Button(action: onFinish) {
        Image(systemName: "checkmark")
          .font(.system(size: LiteTokens.Platform.iconInline, weight: .semibold))
          .foregroundStyle(LiteTokens.Color.primaryFg)
          .frame(width: height - LiteTokens.Space.s2, height: height - LiteTokens.Space.s2)
          .background(LiteTokens.Color.primary, in: Circle())
          .contentShape(Circle())
      }
      .buttonStyle(.plain)
      .help(labels.finishRecording)
      .accessibilityLabel(labels.finishRecording)
    }
    .padding(.horizontal, LiteTokens.Space.s1)
  }
}

/// The last four seconds of the voice as bars, newest on the right.
private struct Waveform: View {
  @State private var levels: [Double] = []
  @State private var beat = Timer.publish(every: 0.08, on: .main, in: .common).autoconnect()
  let level: Double
  private let bars = 48

  var body: some View {
    Canvas { context, size in
      let width: CGFloat = 2
      for (i, level) in levels.reversed().enumerated() {
        let x = size.width - width / 2 - CGFloat(i) * width * 2
        if x < 0 { break }
        let height = max(0.1, level) * (size.height - width)
        var bar = Path()
        bar.move(to: CGPoint(x: x, y: (size.height - height) / 2))
        bar.addLine(to: CGPoint(x: x, y: (size.height + height) / 2))
        let color = LiteTokens.Color.link.opacity(1 - 0.7 * Double(i) / Double(bars))
        context.stroke(bar, with: .color(color), style: StrokeStyle(lineWidth: width, lineCap: .round))
      }
    }
    .frame(height: LiteTokens.Space.s6)
    .frame(maxWidth: .infinity)
    .onAppear { levels = [level] }
    .onReceive(beat) { _ in levels = (levels + [level]).suffix(bars) }
    .accessibilityHidden(true)
  }
}

/// How long it has been listening.
private struct Clock: View {
  @State private var start = Date()

  var body: some View {
    TimelineView(.periodic(from: start, by: 1)) { time in
      Text(formatClock(max(0, time.date.timeIntervalSince(start)).rounded()))
        .font(ChatMetrics.caption)
        .monospacedDigit()
        .foregroundStyle(LiteTokens.Color.fgMuted)
    }
  }
}

public enum LiteVoiceOrbStatus: Sendable {
  case idle
  case listening
  case thinking
  case speaking

  /// Seconds for one turn of the colors.
  var turn: Double {
    switch self {
    case .idle: return 18
    case .listening: return 9
    case .thinking: return 2.5
    case .speaking: return 6
    }
  }
}

public enum LiteVoiceOrbSize: CGFloat, Sendable {
  case small = 64
  case medium = 128
  case large = 192
}

/// The colors inside the orb: place and radius as parts of it, and how much faster or slower than the others they turn.
private struct Cloud {
  let color: Color
  let x: CGFloat
  let y: CGFloat
  let radius: CGFloat
  let speed: Double

  static let all = [
    Cloud(color: LiteTokens.Primitive.blue600, x: 0.3, y: 0.35, radius: 0.62, speed: 1),
    Cloud(color: LiteTokens.Primitive.cyan400, x: 0.72, y: 0.7, radius: 0.55, speed: -1.4),
    Cloud(color: LiteTokens.Primitive.blue300, x: 0.8, y: 0.2, radius: 0.5, speed: 0.7),
    Cloud(color: LiteTokens.Primitive.cyan200, x: 0.3, y: 0.85, radius: 0.42, speed: -0.8),
  ]
}

/// Adds up the turning, so the angle goes on from where it is when the speed changes.
private final class Spin {
  private var last: Date?
  private var speed: Double?
  private(set) var angle = 0.0

  func angle(at date: Date, turn: Double) -> Double {
    let target = 360 / turn
    let step = min(max(date.timeIntervalSince(last ?? date), 0), 0.1)
    let now = speed ?? target
    let next = now + (target - now) * min(1, step * 5)
    angle += next * step
    speed = next
    last = date
    return angle
  }
}

/// The face of a voice conversation: a ball of slowly turning color. It breathes when it is ready, swells with the voice while
/// it listens or speaks, and turns fast while it thinks. It stands still with Reduce Motion.
public struct LiteVoiceOrb: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteAgentLabels) private var labels
  @State private var spin = Spin()
  let status: LiteVoiceOrbStatus
  let level: Double
  let size: LiteVoiceOrbSize
  let showsLabel: Bool

  /// - Parameters:
  ///   - level: the loudness from 0 to 1, of the person or of the assistant.
  ///   - showsLabel: writes the state under the orb. VoiceOver always says it.
  public init(_ status: LiteVoiceOrbStatus, level: Double = 0, size: LiteVoiceOrbSize = .medium, showsLabel: Bool = false) {
    self.status = status
    self.level = min(max(level, 0), 1)
    self.size = size
    self.showsLabel = showsLabel
  }

  private var text: String {
    switch status {
    case .idle: return labels.ready
    case .listening: return labels.listening
    case .thinking: return labels.thinking
    case .speaking: return labels.speaking
    }
  }

  private var loud: Double { !reduceMotion && (status == .listening || status == .speaking) ? level : 0 }

  public var body: some View {
    let side = size.rawValue
    VStack(spacing: LiteTokens.Space.s5) {
      ZStack {
        Circle().fill(LiteTokens.Color.primary.opacity(0.12 + loud * 0.2)).scaleEffect(1 + loud * 0.5)
        TimelineView(.animation(paused: reduceMotion)) { time in
          let angle = reduceMotion ? 0 : spin.angle(at: time.date, turn: status.turn)
          let breath = status == .idle && !reduceMotion ? sin(time.date.timeIntervalSinceReferenceDate * .pi / 2) * 0.02 + 0.02 : 0
          ball(angle).scaleEffect(1 + breath)
        }
        .scaleEffect((status == .thinking && !reduceMotion ? 0.92 : 1) * (1 + loud * 0.14))
      }
      .frame(width: side, height: side)
      .animation(.spring(response: 0.4, dampingFraction: 0.68), value: loud)
      .animation(.spring(response: 0.45, dampingFraction: 0.64), value: status)
      .padding(side * 0.12)
      if showsLabel { Text(text).font(ChatMetrics.reasoning.weight(.medium)).foregroundStyle(LiteTokens.Color.fgMuted) }
    }
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(text)
    .accessibilityAddTraits(.updatesFrequently)
    .onChange(of: status) { _ in announce(text) }
  }

  private func ball(_ angle: Double) -> some View {
    Canvas { context, size in
      let side = size.width
      func glow(_ gradient: Gradient, at place: CGPoint, radius: CGFloat, in context: GraphicsContext) {
        let circle = CGRect(x: place.x - radius, y: place.y - radius, width: radius * 2, height: radius * 2)
        context.fill(Path(ellipseIn: circle), with: .radialGradient(gradient, center: place, startRadius: 0, endRadius: radius))
      }
      context.clip(to: Path(ellipseIn: CGRect(origin: .zero, size: size)))
      context.fill(Path(CGRect(origin: .zero, size: size)), with: .color(LiteTokens.Primitive.blue500))
      for cloud in Cloud.all {
        var turned = context
        turned.translateBy(x: side / 2, y: side / 2)
        turned.rotate(by: .degrees(angle * cloud.speed))
        turned.translateBy(x: -side / 2, y: -side / 2)
        let gradient = Gradient(stops: [
          .init(color: cloud.color, location: 0),
          .init(color: cloud.color.opacity(0.85), location: 0.45),
          .init(color: cloud.color.opacity(0), location: 1),
        ])
        glow(gradient, at: CGPoint(x: cloud.x * side, y: cloud.y * side), radius: cloud.radius * side, in: turned)
      }
      // Light from above, and a soft edge.
      let light = Gradient(colors: [.white.opacity(0.55), .white.opacity(0)])
      glow(light, at: CGPoint(x: side * 0.35, y: side * 0.22), radius: side * 0.42, in: context)
      let edge = Gradient(stops: [.init(color: .white.opacity(0), location: 0.75), .init(color: .white.opacity(0.25), location: 1)])
      glow(edge, at: CGPoint(x: side / 2, y: side / 2), radius: side / 2, in: context)
    }
    .background(Circle().fill(LiteTokens.Primitive.blue500).shadow(color: .black.opacity(0.2), radius: LiteTokens.Space.s2, y: 2))
  }
}

/// What one person said, for a ``LiteTranscript``.
public struct LiteTranscriptSegment: Identifiable, Sendable, Hashable {
  public let id: String
  public var speaker: String
  /// Seconds from the start of the recording.
  public var start: TimeInterval
  public var end: TimeInterval
  public var text: String
  /// Still being heard: the words can change.
  public var isInterim: Bool

  public init(id: String, speaker: String, start: TimeInterval, end: TimeInterval, text: String, isInterim: Bool = false) {
    self.id = id
    self.speaker = speaker
    self.start = start
    self.end = end
    self.text = text
    self.isInterim = isInterim
  }
}

/// Where the lines of a transcript are inside its scroll view.
private struct LinesSpot: PreferenceKey, Equatable {
  var top: CGFloat = 0
  var height: CGFloat = 0

  static let defaultValue = LinesSpot()
  static func reduce(value: inout LinesSpot, nextValue: () -> LinesSpot) {
    // Views without a place report the default, which must not win.
    let next = nextValue()
    if next.height > 0 { value = next }
  }
}

/// What was said, by whom and when. With a recording, it lights up the words as they play, scrolls along, and plays from any
/// line. Live, new lines come in at the end and words that can still change are muted.
public struct LiteTranscript: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteAgentLabels) private var labels
  @State private var isFollowing = true
  @State private var spot = LinesSpot()
  /// Until when a move of the lines comes from here, and not from the reader.
  @State private var ownScroll = Date.distantPast
  let segments: [LiteTranscriptSegment]
  let time: TimeInterval?
  let onSeek: ((TimeInterval) -> Void)?
  private let maxHeight: CGFloat = 360

  /// - Parameters:
  ///   - time: where the recording is, in seconds. Leave it out for a live transcript.
  ///   - onSeek: makes every line a button that plays from there.
  public init(_ segments: [LiteTranscriptSegment], time: TimeInterval? = nil, onSeek: ((TimeInterval) -> Void)? = nil) {
    self.segments = segments
    self.time = time
    self.onSeek = onSeek
  }

  /// The line that plays, or the last one while it is live.
  var now: Int {
    guard let time else { return segments.count - 1 }
    return max(0, segments.lastIndex { $0.start <= time } ?? 0)
  }

  public var body: some View {
    ScrollViewReader { scroll in
      ScrollView {
        VStack(alignment: .leading, spacing: 0) {
          ForEach(Array(segments.enumerated()), id: \.element.id) { i, segment in row(i, segment).id(segment.id) }
        }
        .padding(LiteTokens.Space.s2)
        .background(GeometryReader { room in
          let frame = room.frame(in: .named("transcript"))
          Color.clear.preference(key: LinesSpot.self, value: LinesSpot(top: frame.minY, height: frame.height))
        })
      }
      .coordinateSpace(name: "transcript")
      .frame(maxHeight: min(spot.height > 0 ? spot.height : maxHeight, maxHeight))
      .onPreferenceChange(LinesSpot.self) { next in
        guard next.height > 0 else { return }
        // Only the reader stops following, not the scroll this view starts.
        if next.height == spot.height, abs(next.top - spot.top) > 2, Date() > ownScroll { isFollowing = false }
        spot = next
      }
      .onAppear { follow(scroll, animated: false) }
      .onChange(of: now) { _ in follow(scroll, animated: true) }
      .onChange(of: segments.last?.text) { _ in if time == nil { follow(scroll, animated: true) } }
      .overlay(alignment: .bottom) {
        if !isFollowing {
          Button {
            isFollowing = true
            follow(scroll, animated: true)
          } label: {
            Label(labels.backToNow, systemImage: "arrow.down")
          }
          .buttonStyle(.lite(.bordered))
          .background(LiteTokens.Color.bg, in: Capsule())
          .shadow(color: .black.opacity(0.1), radius: LiteTokens.Space.s2, y: 2)
          .padding(.bottom, LiteTokens.Space.s3)
          .transition(.opacity)
        }
      }
    }
    .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
    .chatCard()
    .accessibilityElement(children: .contain)
    .accessibilityLabel(labels.transcript)
  }

  private func follow(_ scroll: ScrollViewProxy, animated: Bool) {
    guard isFollowing, segments.indices.contains(now) else { return }
    ownScroll = Date().addingTimeInterval(0.8)
    // In the middle of the view, or at the end while it is live.
    withAnimation(animated && !reduceMotion ? .easeOut(duration: LiteTokens.Platform.motionSlow) : nil) {
      scroll.scrollTo(segments[now].id, anchor: time == nil ? .bottom : .center)
    }
  }

  private func row(_ i: Int, _ segment: LiteTranscriptSegment) -> some View {
    let isFirst = i == 0 || segments[i - 1].speaker != segment.speaker
    let isPlaying = i == now && time != nil
    var speakers: [String] = []
    for item in segments where !speakers.contains(item.speaker) { speakers.append(item.speaker) }
    return HStack(alignment: .top, spacing: LiteTokens.Space.s2) {
      ZStack {
        if isFirst { LetterMark(name: segment.speaker, index: speakers.firstIndex(of: segment.speaker) ?? 0, size: ChatMetrics.mark) }
      }
      .frame(width: ChatMetrics.mark)
      VStack(alignment: .leading, spacing: 0) {
        if isFirst {
          Text(segment.speaker)
            .font(ChatMetrics.caption.weight(.semibold))
            .foregroundStyle(LiteTokens.Color.fg)
            .padding(.horizontal, LiteTokens.Space.s2)
            .padding(.vertical, LiteTokens.Space.s1)
        }
        if let onSeek {
          Button {
            onSeek(segment.start)
            isFollowing = true
          } label: {
            line(segment, isPlaying).frame(minHeight: LiteTokens.Platform.sizeTarget).contentShape(Rectangle())
          }
          .buttonStyle(.plain)
          .accessibilityHint(labels.playFrom(formatClock(segment.start)))
          .accessibilityAddTraits(isPlaying ? .isSelected : [])
        } else {
          line(segment, isPlaying).accessibilityElement(children: .combine)
        }
      }
    }
    .padding(.top, isFirst && i > 0 ? LiteTokens.Space.s3 : 0)
  }

  private func line(_ segment: LiteTranscriptSegment, _ isPlaying: Bool) -> some View {
    HStack(spacing: LiteTokens.Space.s3) {
      words(segment, isPlaying)
        .font(ChatMetrics.reasoning)
        .multilineTextAlignment(.leading)
        .frame(maxWidth: .infinity, alignment: .leading)
      Text(formatClock(segment.start)).font(ChatMetrics.caption).monospacedDigit().foregroundStyle(LiteTokens.Color.fgMuted)
    }
    .padding(.horizontal, LiteTokens.Space.s2)
    .padding(.vertical, 6)
    .background(
      isPlaying ? LiteTokens.Color.surface : .clear,
      in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous)
    )
  }

  private func words(_ segment: LiteTranscriptSegment, _ isPlaying: Bool) -> Text {
    guard isPlaying, let time else {
      let isMuted = segment.isInterim || time.map { segment.start > $0 } ?? false
      return Text(segment.text).foregroundColor(isMuted ? LiteTokens.Color.fgMuted : LiteTokens.Color.fg)
    }
    var text = AttributedString(segment.text)
    let said = saidCharacters(segment.text, start: segment.start, end: segment.end, time: time)
    let place = text.index(text.startIndex, offsetByCharacters: said)
    text.foregroundColor = LiteTokens.Color.fg
    text[place...].foregroundColor = LiteTokens.Color.fgMuted
    return Text(text)
  }
}

public enum LiteImageStatus: Sendable {
  case waiting
  case creating
  case done
  case error
}

/// One image of a ``LiteImageGeneration``.
public struct LiteGeneratedImage: Identifiable {
  public let id: String
  /// What is on it, in words.
  public var description: String
  /// While it is made, a rough version shows up blurred and gets sharper with `progress`.
  public var image: Image?
  public var status: LiteImageStatus
  /// 0 to 1 while it is made. Nil when you don't know.
  public var progress: Double?

  public init(id: String, description: String, image: Image? = nil, status: LiteImageStatus = .done, progress: Double? = nil) {
    self.id = id
    self.description = description
    self.image = image
    self.status = status
    self.progress = progress
  }
}

/// Images while they are made and after. The room for each one is there from the start, so nothing jumps; a field of dots
/// moves while it waits, then the picture comes up from a blur. One image, or two to four to choose from.
public struct LiteImageGeneration: View {
  @Environment(\.liteAgentLabels) private var labels
  let images: [LiteGeneratedImage]
  let prompt: String?
  let ratio: CGFloat
  let selection: Binding<String?>?
  let onDownload: ((LiteGeneratedImage) -> Void)?
  let onRetry: ((LiteGeneratedImage) -> Void)?

  /// - Parameters:
  ///   - prompt: what people asked for, shown under the images.
  ///   - ratio: width divided by height.
  ///   - selection: makes the finished images buttons, to choose one to go on with.
  ///   - onDownload: shows Download on every finished image.
  ///   - onRetry: shows Try again on an image that failed.
  public init(
    _ images: [LiteGeneratedImage],
    prompt: String? = nil,
    ratio: CGFloat = 1,
    selection: Binding<String?>? = nil,
    onDownload: ((LiteGeneratedImage) -> Void)? = nil,
    onRetry: ((LiteGeneratedImage) -> Void)? = nil
  ) {
    self.images = images
    self.prompt = prompt
    self.ratio = ratio
    self.selection = selection
    self.onDownload = onDownload
    self.onRetry = onRetry
  }

  private var isBusy: Bool { images.contains { $0.status == .waiting || $0.status == .creating } }

  public var body: some View {
    let columns = Array(repeating: GridItem(.flexible(), spacing: LiteTokens.Space.s2), count: images.count > 1 ? 2 : 1)
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      LazyVGrid(columns: columns, spacing: LiteTokens.Space.s2) {
        ForEach(images) { image in
          ImageTile(image: image, ratio: ratio, selection: selection, onDownload: onDownload, onRetry: onRetry)
        }
      }
      if let prompt { Text(prompt).font(ChatMetrics.caption).foregroundStyle(LiteTokens.Color.fgMuted) }
    }
    .accessibilityElement(children: .contain)
    .onChange(of: isBusy) { isBusy in
      let done = images.filter { $0.status == .done }.count
      if isBusy { announce(labels.creating(nil)) } else if done > 0 { announce(labels.imagesReady(done)) }
    }
  }
}

private struct ImageTile: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteAgentLabels) private var labels
  @Environment(\.liteChatLabels) private var chat
  let image: LiteGeneratedImage
  let ratio: CGFloat
  let selection: Binding<String?>?
  let onDownload: ((LiteGeneratedImage) -> Void)?
  let onRetry: ((LiteGeneratedImage) -> Void)?

  private var isWaiting: Bool { image.status == .waiting || image.status == .creating }
  private var isDone: Bool { image.status == .done }
  private var isChosen: Bool { isDone && selection?.wrappedValue == image.id }

  var body: some View {
    let shape = RoundedRectangle(cornerRadius: LiteTokens.Radius.lg, style: .continuous)
    Group {
      if let selection, isDone {
        Button { selection.wrappedValue = image.id } label: { picture.contentShape(Rectangle()) }
          .buttonStyle(.plain)
          .accessibilityLabel(labels.chooseImage(image.description))
          .accessibilityAddTraits(isChosen ? .isSelected : [])
      } else {
        picture.accessibilityElement(children: .ignore).accessibilityLabel(state)
      }
    }
    .overlay { if image.status == .error { failure } }
    .clipShape(shape)
    .overlay(alignment: .topLeading) {
      if isChosen {
        Image(systemName: "checkmark")
          .font(.system(size: 12, weight: .bold))
          .foregroundStyle(LiteTokens.Color.primaryFg)
          .frame(width: LiteTokens.Space.s6, height: LiteTokens.Space.s6)
          .background(LiteTokens.Color.primary, in: Circle())
          .padding(LiteTokens.Space.s2)
          .accessibilityHidden(true)
      }
    }
    .overlay(alignment: .topTrailing) {
      if isDone, let onDownload {
        ChatIconButton(labels.downloadImage(image.description), systemImage: "arrow.down.to.line", color: LiteTokens.Color.fg) {
          onDownload(image)
        }
        .background(Circle().fill(LiteTokens.Color.bg).padding(LiteTokens.Platform.sizeTarget > 40 ? 6 : 0))
        .padding(LiteTokens.Space.s1)
      }
    }
    .padding(isChosen ? LiteTokens.Space.s1 : 0)
    .overlay { if isChosen { shape.strokeBorder(LiteTokens.Color.ring, lineWidth: LiteTokens.Border.strong) } }
    .accessibilityElement(children: .contain)
  }

  private var state: String {
    switch image.status {
    case .waiting: return "\(image.description), \(labels.inQueue)"
    case .creating: return "\(image.description), \(progress)"
    case .done: return image.description
    case .error: return "\(image.description), \(labels.imageFailed)"
    }
  }

  private var progress: String { labels.creating(image.progress.map { Int($0 * 100) }) }

  private var picture: some View {
    let left = isWaiting ? 1 - (image.progress ?? 0) : 0
    return LiteTokens.Color.muted
      .aspectRatio(ratio, contentMode: .fit)
      .overlay { if isWaiting { DotField() } }
      .overlay {
        if let picture = image.image, image.status != .error {
          picture
            .resizable()
            .aspectRatio(contentMode: .fill)
            .scaleEffect(1 + left * 0.15)
            .blur(radius: 24 * left)
            .animation(reduceMotion ? nil : .easeOut(duration: LiteTokens.Platform.motionSlowest), value: left)
        }
      }
      .clipped()
      .overlay(alignment: .bottomLeading) {
        if isWaiting {
          Text(image.status == .waiting ? labels.inQueue : progress)
            .font(ChatMetrics.caption.weight(.medium))
            .monospacedDigit()
            .foregroundStyle(LiteTokens.Color.fg)
            .padding(.horizontal, LiteTokens.Space.s2)
            .padding(.vertical, 2)
            .background(LiteTokens.Color.bg, in: Capsule())
            .padding(LiteTokens.Space.s2)
        }
      }
  }

  private var failure: some View {
    VStack(spacing: 6) {
      Image(systemName: "exclamationmark.circle").font(.system(size: LiteTokens.Platform.iconControl)).accessibilityHidden(true)
      Text(labels.imageFailed).font(ChatMetrics.caption).multilineTextAlignment(.center).accessibilityHidden(true)
      if let onRetry { Button(chat.retry) { onRetry(image) }.buttonStyle(.lite(.plain)) }
    }
    .foregroundStyle(LiteTokens.Color.danger)
    .padding(LiteTokens.Space.s3)
  }
}

/// A field of dots with a wave that moves over it.
private struct DotField: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion

  var body: some View {
    TimelineView(.animation(paused: reduceMotion)) { time in
      Canvas { context, size in
        let loop = LiteTokens.Platform.motionLoop * 2
        let wave = time.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: loop) / loop * 2 * .pi
        let step: CGFloat = 16
        for x in stride(from: step / 2, to: size.width, by: step) {
          for y in stride(from: step / 2, to: size.height, by: step) {
            let height = (sin(Double(x + y) / Double(step) * 0.45 - wave) + 1) / 2
            let radius = 0.8 + height
            let dot = CGRect(x: x - radius, y: y - radius, width: radius * 2, height: radius * 2)
            context.fill(Path(ellipseIn: dot), with: .color(LiteTokens.Color.fgSubtle.opacity(0.15 + 0.5 * height)))
          }
        }
      }
    }
    .accessibilityHidden(true)
  }
}
