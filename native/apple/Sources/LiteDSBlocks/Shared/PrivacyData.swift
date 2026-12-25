import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LitePrivacyDataBlock``. The defaults are an example: replace them with your own.
public struct LitePrivacyDataContent {
  public var title = "Privacy and data"
  public var statistics = "Usage statistics"
  public var statisticsDetails = "Helps us find what is slow or broken."
  public var tips = "Personal tips"
  public var tipsDetails = "Suggestions based on how you use the app."
  public var download = "Download your data"
  public var downloadDetails = "We email you a link when the file is ready, usually within an hour."
  public var parts = ["Profile", "Projects", "Comments"]
  public var request = "Request download"
  public var requested = "We are preparing your file. The link goes to ana@example.com."
  public var delete = "Delete account"
  public var deleteDetails = "Your account closes now and your data is erased after 30 days."
  public var question = "Delete your account?"
  public var questionText = "You have 30 days to sign in and undo it. After that, your data is gone for good."
  public var confirm = "Delete"
  public var cancel = "Cancel"

  public init() {
    #if os(macOS)
    title = "Privacy and Data"
    request = "Request Download"
    delete = "Delete Account…"
    #endif
  }
}

/// Switches for optional data, a download of your own data, and closing the account.
public struct LitePrivacyDataBlock: View {
  /// The parts people don't want in the download.
  @State private var left: Set<String> = []
  @State private var isAsking = false
  @Binding var statistics: Bool
  @Binding var tips: Bool
  let isRequested: Bool
  let content: LitePrivacyDataContent
  let onRequest: (_ parts: [String]) -> Void
  let onDelete: () -> Void

  /// - Parameter isRequested: a download is on its way.
  public init(
    statistics: Binding<Bool>,
    tips: Binding<Bool>,
    isRequested: Bool = false,
    content: LitePrivacyDataContent = LitePrivacyDataContent(),
    onRequest: @escaping (_ parts: [String]) -> Void,
    onDelete: @escaping () -> Void
  ) {
    _statistics = statistics
    _tips = tips
    self.isRequested = isRequested
    self.content = content
    self.onRequest = onRequest
    self.onDelete = onDelete
  }

  public var body: some View {
    Form {
      LiteSection {
        Toggle(isOn: $statistics) { RowText(title: content.statistics, details: content.statisticsDetails) }.toggleStyle(.lite)
        Toggle(isOn: $tips) { RowText(title: content.tips, details: content.tipsDetails) }.toggleStyle(.lite)
      }
      LiteSection(content.download, footer: content.downloadDetails) {
        ForEach(content.parts, id: \.self) { part in
          Toggle(part, isOn: isIncluded(part)).toggleStyle(.lite)
        }
        if isRequested {
          Label(content.requested, systemImage: "checkmark.circle").foregroundStyle(LiteTokens.Color.success)
        } else {
          Button(content.request) { onRequest(content.parts.filter { !left.contains($0) }) }
            .buttonStyle(.lite(fillsWidth ? .plain : .bordered))
            .disabled(left.count == content.parts.count)
        }
      }
      LiteSection(footer: content.deleteDetails) {
        Button(content.delete, role: .destructive) { isAsking = true }
          .buttonStyle(.lite(fillsWidth ? .plain : .bordered))
      }
    }
    .settingsForm(content.title)
    .liteAlert(
      content.question,
      isPresented: $isAsking,
      message: content.questionText,
      action: content.confirm,
      role: .destructive,
      cancel: content.cancel,
      perform: onDelete
    )
  }

  private func isIncluded(_ part: String) -> Binding<Bool> {
    Binding {
      !left.contains(part)
    } set: { isOn in
      if isOn { left.remove(part) } else { left.insert(part) }
    }
  }
}

extension View {
  /// Groups of settings on the Lite background, with the title of the screen or window.
  fileprivate func settingsForm(_ title: String) -> some View {
    #if os(iOS)
    formStyle(.grouped).scrollContentBackground(.hidden).background(LiteTokens.Color.surface)
      .liteNavigationBar(title, largeTitle: false)
    #else
    formStyle(.grouped).scrollContentBackground(.hidden).background(LiteTokens.Color.bg).navigationTitle(title)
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
