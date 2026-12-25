import LiteDS
import LiteDSComponents
import SwiftUI

/// Someone who asks to open something, in ``LiteAccessRequestsBlock``. `role` is the access they asked for.
public struct LiteAccessRequest: Identifiable {
  public var id: String
  public var name: String
  public var project: String
  public var time: String
  public var role: String
  public var note: String

  public init(id: String, name: String, project: String, time: String, role: String, note: String = "") {
    self.id = id
    self.name = name
    self.project = project
    self.time = time
    self.role = role
    self.note = note
  }
}

/// The words of ``LiteAccessRequestsBlock``. The defaults are an example: replace them with your own.
public struct LiteAccessRequestsContent {
  public var title = "Access requests"
  public var waiting: (_ count: Int) -> String = { $0 > 0 ? "\($0) waiting for you" : "Nothing is waiting for you." }
  public var roles = ["Can view", "Can edit"]
  public var roleFor: (_ name: String) -> String = { "Access for \($0)" }
  public var approve = "Approve"
  public var decline = "Decline"
  public var approved = "Approved"
  public var declined = "Declined"
  public var undo = "Undo"
  public var label: (_ action: String, _ name: String) -> String = { "\($0), \($1)" }
  public var requests = [
    LiteAccessRequest(
      id: "dina",
      name: "Dina Kusuma",
      project: "Brand refresh",
      time: "10 minutes ago",
      role: "Can view",
      note: "I am writing the launch page and need the final logo."
    ),
    LiteAccessRequest(
      id: "bima",
      name: "Bima Surya",
      project: "Mobile app",
      time: "Yesterday",
      role: "Can edit",
      note: "Joining the team on Monday."
    ),
    LiteAccessRequest(id: "nadia", name: "Nadia Lestari", project: "Q3 report", time: "2 days ago", role: "Can view"),
  ]

  public init() {
    #if os(macOS)
    title = "Access Requests"
    #endif
  }
}

/// Requests to join a project, each with its reason: pick the access, approve or decline, and undo a slip.
public struct LiteAccessRequestsBlock: View {
  /// True once approved, false once declined.
  @State private var answers: [String: Bool] = [:]
  /// The access people picked instead of the one that was asked for.
  @State private var roles: [String: String] = [:]
  let content: LiteAccessRequestsContent
  let onApprove: (_ requestID: String, _ role: String) -> Void
  let onDecline: (_ requestID: String) -> Void
  let onUndo: (_ requestID: String) -> Void

  public init(
    content: LiteAccessRequestsContent = LiteAccessRequestsContent(),
    onApprove: @escaping (_ requestID: String, _ role: String) -> Void,
    onDecline: @escaping (_ requestID: String) -> Void,
    onUndo: @escaping (_ requestID: String) -> Void
  ) {
    self.content = content
    self.onApprove = onApprove
    self.onDecline = onDecline
    self.onUndo = onUndo
  }

  public var body: some View {
    Form {
      LiteSection(content.waiting(content.requests.filter { answers[$0.id] == nil }.count)) {
        ForEach(content.requests, content: row)
      }
    }
    .settingsForm(content.title)
  }

  private func row(_ request: LiteAccessRequest) -> some View {
    HStack(alignment: .top, spacing: LiteTokens.Space.s3) {
      Initials(name: request.name)
      VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
        RowText(title: request.name, details: "\(request.project) · \(request.time)")
        if !request.note.isEmpty {
          Text(request.note).font(.callout).foregroundStyle(LiteTokens.Color.fg).fixedSize(horizontal: false, vertical: true)
        }
        if let isApproved = answers[request.id] {
          answered(request, isApproved: isApproved)
        } else {
          choices(request)
        }
      }
    }
    .padding(.vertical, LiteTokens.Space.s1)
  }

  private func choices(_ request: LiteAccessRequest) -> some View {
    let role = roles[request.id] ?? request.role
    return HStack(spacing: LiteTokens.Space.s2) {
      Picker(content.roleFor(request.name), selection: Binding { role } set: { roles[request.id] = $0 }) {
        ForEach(content.roles, id: \.self) { Text($0).tag($0) }
      }
      .labelsHidden()
      .litePicker(.menu)
      .fixedSize()
      Spacer(minLength: 0)
      Button(content.decline) {
        answers[request.id] = false
        onDecline(request.id)
      }
      .buttonStyle(.lite(.bordered))
      .accessibilityLabel(content.label(content.decline, request.name))
      Button(content.approve) {
        answers[request.id] = true
        onApprove(request.id, role)
      }
      .buttonStyle(.lite)
      .accessibilityLabel(content.label(content.approve, request.name))
    }
    .controlSize(.small)
  }

  private func answered(_ request: LiteAccessRequest, isApproved: Bool) -> some View {
    HStack(spacing: LiteTokens.Space.s2) {
      StatusPill(
        text: isApproved ? content.approved : content.declined,
        color: isApproved ? LiteTokens.Color.success : LiteTokens.Color.fg,
        background: isApproved ? LiteTokens.Color.successSubtle : LiteTokens.Color.muted
      )
      Button(content.undo) {
        answers[request.id] = nil
        onUndo(request.id)
      }
      .buttonStyle(.lite(.plain))
      .controlSize(.small)
      .accessibilityLabel(content.label(content.undo, request.name))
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

private struct StatusPill: View {
  let text: String
  let color: Color
  let background: Color

  var body: some View {
    Text(text)
      .font(.caption.weight(.medium))
      .foregroundStyle(color)
      .padding(.horizontal, LiteTokens.Space.s2)
      .padding(.vertical, 2)
      .background(background, in: Capsule())
  }
}

/// The first letters of a name in a circle. They only repeat the name, so VoiceOver skips them.
private struct Initials: View {
  let name: String
  var size = LiteTokens.Space.s8

  var body: some View {
    Text(name.split(separator: " ").prefix(2).compactMap(\.first).map(String.init).joined())
      .font(size > LiteTokens.Space.s10 ? .title2.weight(.medium) : .footnote.weight(.semibold))
      .foregroundStyle(LiteTokens.Color.link)
      .frame(width: size, height: size)
      .background(LiteTokens.Color.primarySubtle, in: Circle())
      .accessibilityHidden(true)
  }
}
