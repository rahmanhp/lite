import LiteDS
import LiteDSComponents
import SwiftUI

/// The words of ``LiteUpdateRequiredBlock``. The defaults are an example: replace them with your own.
public struct LiteUpdateRequiredContent {
  public var heading = "Update to keep going"
  public var text = "This version no longer works with our servers. Your work is saved and will be here after the update."
  public var news = "What is new"
  public var versions = "Version 4.2 to 5.0"
  public var changes = ["Projects open twice as fast", "Comments on any file", "Fixes for lost connections"]
  public var size = "38 MB, takes about a minute"
  public var update = "Update now"
  public var help = "Get help with the update"

  public init() {
    #if os(macOS)
    update = "Update Now"
    help = "Get Help with the Update"
    #endif
  }
}

/// When an old version has to stop: why, that work is safe, what is new, and one action. Open the App Store from `onUpdate`.
public struct LiteUpdateRequiredBlock: View {
  let content: LiteUpdateRequiredContent
  let onUpdate: () -> Void
  let onHelp: () -> Void

  public init(
    content: LiteUpdateRequiredContent = LiteUpdateRequiredContent(),
    onUpdate: @escaping () -> Void,
    onHelp: @escaping () -> Void
  ) {
    self.content = content
    self.onUpdate = onUpdate
    self.onHelp = onHelp
  }

  public var body: some View {
    CenteredPage {
      StateIcon(systemImage: "arrow.up.circle")
      Text(content.heading)
        .font(.title2.weight(.semibold))
        .foregroundStyle(LiteTokens.Color.fg)
        .accessibilityAddTraits(.isHeader)
      Text(content.text).foregroundStyle(LiteTokens.Color.fgMuted)
      news.padding(.vertical, LiteTokens.Space.s2)
    } actions: {
      Text(content.size).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
      Button(content.update, action: onUpdate)
        .buttonStyle(.lite(.filled, fullWidth: fillsWidth))
        .keyboardShortcut(.defaultAction)
      Button(content.help, action: onHelp).buttonStyle(.lite(.plain, fullWidth: fillsWidth))
    }
  }

  private var news: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
      HStack {
        Text(content.news).font(.headline).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
        Spacer()
        Text(content.versions).font(.footnote).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      ForEach(content.changes, id: \.self) { change in
        Label {
          Text(change).foregroundStyle(LiteTokens.Color.fg)
        } icon: {
          Image(systemName: "checkmark").foregroundStyle(LiteTokens.Color.success)
        }
      }
    }
    .multilineTextAlignment(.leading)
    .padding(LiteTokens.Space.s4)
    .background(
      LiteTokens.Color.surface,
      in: RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
    )
  }
}

/// Buttons fill the width of an iPhone screen, not of a window.
#if os(iOS)
private let fillsWidth = true
#else
private let fillsWidth = false
#endif

private struct StateIcon: View {
  let systemImage: String
  var color = LiteTokens.Color.link
  var background = LiteTokens.Color.primarySubtle

  var body: some View {
    Image(systemName: systemImage)
      .font(.title.weight(.medium))
      .foregroundStyle(color)
      .frame(width: LiteTokens.Space.s16, height: LiteTokens.Space.s16)
      .background(background, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.xl, style: .continuous))
      .accessibilityHidden(true)
  }
}

/// Centered content with its actions: at the bottom of an iPhone screen, right below the content in a window. It scrolls when
/// the text is large.
private struct CenteredPage<Content: View, Actions: View>: View {
  @ViewBuilder let content: Content
  @ViewBuilder let actions: Actions

  var body: some View {
    ViewThatFits(in: .vertical) {
      column.frame(maxHeight: .infinity)
      ScrollView { column }
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity)
    #if os(iOS)
    .safeAreaInset(edge: .bottom) {
      VStack(spacing: LiteTokens.Space.s2) { actions }.padding(LiteTokens.Space.s4).frame(maxWidth: 440)
    }
    #endif
    .background(LiteTokens.Color.bg)
  }

  private var column: some View {
    VStack(spacing: LiteTokens.Space.s3) {
      content
      #if os(macOS)
      actions
      #endif
    }
    .multilineTextAlignment(.center)
    .padding(LiteTokens.Space.s6)
    .frame(maxWidth: 440)
  }
}
