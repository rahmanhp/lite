#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteFeedbackBlock``. The defaults are an example: replace them with your own.
public struct LiteFeedbackContent {
  public var title = "Export"
  public var progress: (_ done: Int, _ total: Int) -> String = { done, total in
    done < total ? "Exporting \(done) of \(total) notes…" : "\(total) notes exported"
  }
  public var cancel = "Cancel"
  public var show = "Show in Finder"

  public init() {}
}

/// Progress while something runs, with the time that is left and a way to stop, and what is finished.
public struct LiteFeedbackBlock: View {
  let done: Int
  let total: Int
  let timeLeft: String?
  let finished: String?
  let content: LiteFeedbackContent
  let onCancel: () -> Void
  let onShow: () -> Void

  /// - Parameters:
  ///   - timeLeft: such as "About 10 seconds left"; leave it out when you can't tell.
  ///   - finished: what is ready, such as "2 notes exported to Documents".
  ///   - onShow: called when people want to see what is ready.
  public init(
    done: Int,
    total: Int,
    timeLeft: String? = nil,
    finished: String? = nil,
    content: LiteFeedbackContent = LiteFeedbackContent(),
    onCancel: @escaping () -> Void,
    onShow: @escaping () -> Void
  ) {
    self.done = done
    self.total = total
    self.timeLeft = timeLeft
    self.finished = finished
    self.content = content
    self.onCancel = onCancel
    self.onShow = onShow
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s6) {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
        Text(content.progress(done, total)).font(.headline).foregroundStyle(LiteTokens.Color.fg)
        HStack {
          ProgressView(value: Double(done), total: Double(max(total, 1))).progressViewStyle(.lite).accessibilityHidden(true)
          if done < total {
            Button(content.cancel, action: onCancel).buttonStyle(.lite(.bordered)).keyboardShortcut(.cancelAction)
          }
        }
        if let timeLeft, done < total {
          Text(timeLeft).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
        }
      }
      if let finished {
        HStack {
          Image(systemName: "checkmark.circle.fill").foregroundStyle(LiteTokens.Color.success).accessibilityHidden(true)
          Text(finished).foregroundStyle(LiteTokens.Color.fg)
          Spacer()
          Button(content.show, action: onShow).buttonStyle(.lite(.bordered))
        }
        .padding(LiteTokens.Space.s4)
        .background(
          LiteTokens.Color.surface,
          in: RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
        )
      }
      Spacer(minLength: 0)
    }
    .padding(LiteTokens.Space.s6)
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
  }
}
#endif
