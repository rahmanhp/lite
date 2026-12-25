import LiteDS
import LiteDSComponents
import SwiftUI

/// A place the assistant reads from, in ``LiteKnowledgeSourcesBlock``.
public struct LiteKnowledgeSource: Identifiable {
  public enum Status: Equatable, Sendable {
    case ready
    /// Being read, with how much is done from 0 to 1.
    case syncing(Double)
    /// `details` says what is wrong.
    case error
  }

  public var id: String
  public var name: String
  /// How fresh it is, or what is wrong with it.
  public var details: String
  public var systemImage: String
  public var status: Status
  public var isOn: Bool

  public init(id: String, name: String, details: String, systemImage: String, status: Status = .ready, isOn: Bool = true) {
    self.id = id
    self.name = name
    self.details = details
    self.systemImage = systemImage
    self.status = status
    self.isOn = isOn
  }

  /// Sources to look at. They are an example: replace them with your own.
  public static let examples = [
    LiteKnowledgeSource(id: "handbook", name: "Company handbook", details: "42 pages, read today at 8:00", systemImage: "book"),
    LiteKnowledgeSource(
      id: "files",
      name: "Project files",
      details: "Reading 318 files",
      systemImage: "folder",
      status: .syncing(0.6)
    ),
    LiteKnowledgeSource(
      id: "help",
      name: "Help center",
      details: "The sign-in has expired, so answers may be out of date.",
      systemImage: "globe",
      status: .error
    ),
  ]
}

/// The words of ``LiteKnowledgeSourcesBlock``. The defaults are an example: replace them with your own.
public struct LiteKnowledgeSourcesContent {
  public var title = "Knowledge"
  public var lead = "What the assistant can read when it answers."
  public var add = "Add source"
  public var retry = "Sign in again"

  public init() {
    #if os(macOS)
    add = "Add Source…"
    retry = "Sign In Again…"
    #endif
  }
}

/// The places the assistant reads from, how fresh each one is, what is wrong with it, and a switch to leave it out.
public struct LiteKnowledgeSourcesBlock: View {
  @Binding var sources: [LiteKnowledgeSource]
  let content: LiteKnowledgeSourcesContent
  let onRetry: (_ sourceID: String) -> Void
  let onAdd: () -> Void

  /// - Parameter sources: start with ``LiteKnowledgeSource/examples``.
  public init(
    sources: Binding<[LiteKnowledgeSource]>,
    content: LiteKnowledgeSourcesContent = LiteKnowledgeSourcesContent(),
    onRetry: @escaping (_ sourceID: String) -> Void,
    onAdd: @escaping () -> Void
  ) {
    _sources = sources
    self.content = content
    self.onRetry = onRetry
    self.onAdd = onAdd
  }

  public var body: some View {
    Form {
      LiteSection(footer: content.lead) {
        ForEach($sources) { $source in
          VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
            Toggle(isOn: $source.isOn) { label(source) }.toggleStyle(.lite)
            if case .syncing(let progress) = source.status {
              ProgressView(value: progress).progressViewStyle(.lite).accessibilityHidden(true)
            }
            if source.status == .error {
              Button(content.retry) { onRetry(source.id) }.buttonStyle(.lite(.bordered)).controlSize(.small)
            }
          }
          .padding(.vertical, LiteTokens.Space.s1)
        }
        Button(action: onAdd) { Label(content.add, systemImage: "plus") }
          .buttonStyle(.lite(fillsWidth ? .plain : .bordered))
      }
    }
    .settingsForm(content.title)
  }

  private func label(_ source: LiteKnowledgeSource) -> some View {
    HStack(spacing: LiteTokens.Space.s3) {
      RowIcon(systemImage: source.systemImage)
      VStack(alignment: .leading, spacing: 2) {
        Text(source.name).foregroundStyle(LiteTokens.Color.fg)
        Text(source.details)
          .font(.footnote)
          .foregroundStyle(source.status == .error ? LiteTokens.Color.warning : LiteTokens.Color.fgMuted)
      }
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
