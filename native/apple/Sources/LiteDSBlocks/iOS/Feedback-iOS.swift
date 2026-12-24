#if os(iOS)
import LiteDS
import LiteDSComponents
import SwiftUI
import UIKit

/// One file in ``LiteFeedbackBlock``.
public struct LiteUpload: Identifiable {
  public var name: String
  public var isDone: Bool
  public var id: String { name }

  public init(_ name: String, isDone: Bool) {
    self.name = name
    self.isDone = isDone
  }
}

/// The words of ``LiteFeedbackBlock``. The defaults are an example: replace them with your own.
public struct LiteFeedbackContent {
  public var title = "Uploads"
  public var progress: (_ done: Int, _ total: Int) -> String = { done, total in
    done < total ? "Uploading \(done) of \(total) files" : "\(total) files uploaded"
  }
  public var done = "Done"
  public var waiting = "Waiting"

  public init() {}
}

/// Progress while something runs, and a short message when it is done.
public struct LiteFeedbackBlock: View {
  @Binding var message: String?
  let uploads: [LiteUpload]
  let content: LiteFeedbackContent

  /// - Parameter message: what just happened, such as "Saved to Projects". It goes away by itself after four seconds.
  public init(uploads: [LiteUpload], message: Binding<String?>, content: LiteFeedbackContent = LiteFeedbackContent()) {
    self.uploads = uploads
    _message = message
    self.content = content
  }

  public var body: some View {
    List {
      LiteSection {
        progress
      }
      LiteSection {
        ForEach(uploads, content: row)
      }
    }
    .liteList(.insetGrouped)
    .liteNavigationBar(content.title, largeTitle: false)
    .overlay(alignment: .bottom) {
      if let message { toast(message) }
    }
    .animation(LiteTokens.Spring.snappy, value: message)
    .task(id: message) {
      guard let message else { return }
      UIAccessibility.post(notification: .announcement, argument: message)
      guard (try? await Task.sleep(nanoseconds: 4_000_000_000)) != nil else { return }
      self.message = nil
    }
  }

  private var progress: some View {
    let done = uploads.filter(\.isDone).count
    return VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
      Text(content.progress(done, uploads.count)).font(.headline).foregroundStyle(LiteTokens.Color.fg)
      ProgressView(value: Double(done), total: Double(max(uploads.count, 1))).progressViewStyle(.lite).accessibilityHidden(true)
    }
    .padding(.vertical, LiteTokens.Space.s2)
  }

  private func row(_ upload: LiteUpload) -> some View {
    HStack {
      LiteListRow(upload.name, systemImage: "photo")
      Spacer(minLength: LiteTokens.Space.s2)
      if upload.isDone {
        Image(systemName: "checkmark").foregroundStyle(LiteTokens.Color.link).accessibilityLabel(content.done)
      } else {
        ProgressView().progressViewStyle(.lite).accessibilityLabel(content.waiting)
      }
    }
  }

  private func toast(_ message: String) -> some View {
    Label(message, systemImage: "checkmark")
      .font(.subheadline)
      .foregroundStyle(LiteTokens.Color.bg)
      .frame(maxWidth: .infinity, alignment: .leading)
      .padding(LiteTokens.Space.s4)
      .background(
        LiteTokens.Color.inverse,
        in: RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
      )
      .padding(LiteTokens.Space.s4)
      .transition(.move(edge: .bottom).combined(with: .opacity))
  }
}
#endif
