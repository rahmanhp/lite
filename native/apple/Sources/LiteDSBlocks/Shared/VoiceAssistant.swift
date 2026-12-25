import LiteDS
import LiteDSComponents
import SwiftUI

/// Where the talk of ``LiteVoiceAssistantBlock`` is.
public enum LiteTalkState: Sendable {
  /// Nothing was said yet.
  case idle
  /// The person talks, or may start to.
  case listening
  /// The assistant looks for an answer.
  case thinking
  /// The assistant talks.
  case speaking
  /// The talk is over; the transcript stays.
  case ended
}

/// The words of ``LiteVoiceAssistantBlock``. The defaults are an example: replace them with your own.
public struct LiteVoiceAssistantContent {
  public var title = "Talk it through"
  public var idle = "Ask out loud. You can stop at any time."
  public var start = "Start talking"
  public var again = "Start again"
  public var mute = "Mute"
  public var muted = "You are muted"
  public var end = "End"
  public var ended: (_ time: String) -> String = { "Ended after \($0)" }
  public var talk = [
    LiteTranscriptSegment(id: "ask", speaker: "Ana", start: 0, end: 3.5, text: "What is left before we can launch on Tuesday?"),
    LiteTranscriptSegment(
      id: "answer",
      speaker: "Assistant",
      start: 5,
      end: 10,
      text: "Two things: the final pictures, and a yes from Bima on the price."
    ),
    LiteTranscriptSegment(id: "ask-more", speaker: "Ana", start: 11, end: 13.5, text: "Remind Bima this afternoon, please."),
    LiteTranscriptSegment(
      id: "answer-more",
      speaker: "Assistant",
      start: 15,
      end: 18.5,
      text: "Done. Bima gets a reminder at three."
    ),
  ]

  public init() {
    #if os(macOS)
    title = "Talk It Through"
    start = "Start Talking"
    again = "Start Again"
    #endif
  }
}

/// A conversation by voice: the orb shows whose turn it is, the words show up under it, and the transcript stays after.
public struct LiteVoiceAssistantBlock: View {
  private var isOn: Bool { state != .idle && state != .ended }

  private var status: LiteVoiceOrbStatus {
    switch state {
    case .idle, .ended: return .idle
    case .listening: return .listening
    case .thinking: return .thinking
    case .speaking: return .speaking
    }
  }
  @Binding var isMuted: Bool
  let state: LiteTalkState
  let said: [LiteTranscriptSegment]
  let time: String
  let level: Double
  let content: LiteVoiceAssistantContent
  let onStart: () -> Void
  let onEnd: () -> Void

  /// - Parameters:
  ///   - said: what was said so far, the oldest first. `LiteVoiceAssistantContent().talk` is an example.
  ///   - time: how long the talk takes, such as "0:42".
  ///   - level: the loudness from 0 to 1, of the person or of the assistant.
  public init(
    state: LiteTalkState,
    said: [LiteTranscriptSegment],
    time: String,
    level: Double = 0,
    isMuted: Binding<Bool>,
    content: LiteVoiceAssistantContent = LiteVoiceAssistantContent(),
    onStart: @escaping () -> Void,
    onEnd: @escaping () -> Void
  ) {
    self.state = state
    self.said = said
    self.time = time
    self.level = level
    _isMuted = isMuted
    self.content = content
    self.onStart = onStart
    self.onEnd = onEnd
  }

  public var body: some View {
    VStack(spacing: LiteTokens.Space.s5) {
      VStack(spacing: LiteTokens.Space.s1) {
        Text(content.title).font(.title2.weight(.semibold)).accessibilityAddTraits(.isHeader)
        Text(state == .ended ? content.ended(time) : isOn ? time : content.idle)
          .foregroundStyle(LiteTokens.Color.fgMuted)
          .monospacedDigit()
      }
      if state == .ended {
        LiteVoiceOrb(.idle, size: .small)
        ScrollView { LiteTranscript(said) }.frame(maxWidth: 560)
      } else {
        Spacer(minLength: 0)
        LiteVoiceOrb(status, level: isMuted ? 0 : level, size: .medium, showsLabel: isOn)
        if isOn {
          Text(isMuted ? content.muted : said.last?.text ?? "")
            .frame(maxWidth: 400, minHeight: LiteTokens.Space.s12, alignment: .top)
            .accessibilityAddTraits(.updatesFrequently)
        }
        Spacer(minLength: 0)
      }
      controls
    }
    .multilineTextAlignment(state == .ended ? .leading : .center)
    .foregroundStyle(LiteTokens.Color.fg)
    .padding(LiteTokens.Space.s6)
    .frame(maxWidth: .infinity, maxHeight: .infinity)
    .background(LiteTokens.Color.bg)
  }

  @ViewBuilder private var controls: some View {
    if isOn {
      HStack(spacing: LiteTokens.Space.s3) {
        Toggle(isOn: $isMuted) { Label(content.mute, systemImage: isMuted ? "mic.slash" : "mic") }
          .toggleStyle(.button)
          .controlSize(.large)
        Button(content.end, role: .destructive, action: onEnd).buttonStyle(.lite)
      }
    } else {
      Button(action: onStart) {
        Label(state == .ended ? content.again : content.start, systemImage: state == .ended ? "arrow.clockwise" : "mic")
      }
      .buttonStyle(.lite(state == .ended ? .tinted : .filled))
    }
  }
}
