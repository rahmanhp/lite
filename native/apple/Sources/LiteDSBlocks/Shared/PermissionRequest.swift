import LiteDS
import LiteDSComponents
import SwiftUI

/// Something the app may ask for, in ``LitePermissionRequestBlock``.
public struct LitePermission: Identifiable {
  public var id: String
  public var name: String
  public var details: String
  public var systemImage: String

  public init(id: String, name: String, details: String, systemImage: String) {
    self.id = id
    self.name = name
    self.details = details
    self.systemImage = systemImage
  }
}

/// The words of ``LitePermissionRequestBlock``. The defaults are an example: replace them with your own.
public struct LitePermissionRequestContent {
  public var heading = "Before you start"
  public var lead = "Set up only what you need. You can change this later in Settings."
  public var permissions = [
    LitePermission(
      id: "notifications",
      name: "Notifications",
      details: "Hear about replies and due dates. No marketing.",
      systemImage: "bell"
    ),
    LitePermission(id: "camera", name: "Camera", details: "Scan a document straight into a project.", systemImage: "camera"),
    LitePermission(
      id: "location",
      name: "Location",
      details: "Find meeting rooms near you, only while the app is open.",
      systemImage: "location"
    ),
  ]
  public var setUp = "Set up"
  public var setUpThis: (_ name: String) -> String = { "Set up \($0.lowercased())" }
  public var allowed = "Allowed"
  public var next = "Continue"

  public init() {
    #if os(macOS)
    setUp = "Set Up…"
    #endif
  }
}

/// Why each permission helps, before the system asks. Every one is optional, and people can go on without them. The buttons
/// don't say Allow: that is the word of the system's own question, and App Review asks apps not to copy it.
public struct LitePermissionRequestBlock: View {
  let allowed: Set<String>
  let content: LitePermissionRequestContent
  let onSetUp: (_ permissionID: String) -> Void
  let onContinue: () -> Void

  /// - Parameters:
  ///   - allowed: the ids of the permissions the system has given.
  ///   - onSetUp: ask the system for this permission here.
  public init(
    allowed: Set<String>,
    content: LitePermissionRequestContent = LitePermissionRequestContent(),
    onSetUp: @escaping (_ permissionID: String) -> Void,
    onContinue: @escaping () -> Void
  ) {
    self.allowed = allowed
    self.content = content
    self.onSetUp = onSetUp
    self.onContinue = onContinue
  }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s6) {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
          Text(content.heading)
            .font(fillsWidth ? .largeTitle.bold() : .title.weight(.semibold))
            .foregroundStyle(LiteTokens.Color.fg)
            .accessibilityAddTraits(.isHeader)
          Text(content.lead).foregroundStyle(LiteTokens.Color.fgMuted)
        }
        .padding(.top, LiteTokens.Space.s6)
        ForEach(content.permissions, content: row)
      }
      .padding(LiteTokens.Space.s6)
      .frame(maxWidth: 480)
      .frame(maxWidth: .infinity)
    }
    .safeAreaInset(edge: .bottom) {
      Button(content.next, action: onContinue)
        .buttonStyle(.lite(.filled, fullWidth: fillsWidth))
        .keyboardShortcut(.defaultAction)
        .padding(LiteTokens.Space.s4)
        .frame(maxWidth: 480)
        .frame(maxWidth: .infinity)
        .background(LiteTokens.Color.bg)
    }
    .background(LiteTokens.Color.bg)
  }

  private func row(_ permission: LitePermission) -> some View {
    HStack(spacing: LiteTokens.Space.s3) {
      Image(systemName: permission.systemImage)
        .font(.title3)
        .foregroundStyle(LiteTokens.Color.link)
        .frame(width: LiteTokens.Space.s10, height: LiteTokens.Space.s10)
        .background(LiteTokens.Color.primarySubtle, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.lg, style: .continuous))
        .accessibilityHidden(true)
      RowText(title: permission.name, details: permission.details)
      if allowed.contains(permission.id) {
        Label(content.allowed, systemImage: "checkmark.circle").font(.callout).foregroundStyle(LiteTokens.Color.success)
      } else {
        Button(content.setUp) { onSetUp(permission.id) }
          .buttonStyle(.lite(.tinted))
          .controlSize(.small)
          .accessibilityLabel(content.setUpThis(permission.name))
      }
    }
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
