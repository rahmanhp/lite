#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One person in ``LiteTeamMembersBlock``. `role` is one of the roles in ``LiteTeamMembersContent``.
public struct LiteMember: Identifiable {
  public var id: String
  public var name: String
  public var role: String
  public var isInvited: Bool

  public init(id: String, name: String, role: String, isInvited: Bool = false) {
    self.id = id
    self.name = name
    self.role = role
    self.isInvited = isInvited
  }
}

/// The words of ``LiteTeamMembersBlock``. The defaults are an example: replace them with your own.
public struct LiteTeamMembersContent {
  public var title = "Team Members"
  public var search = "Search members"
  public var allRoles = "All roles"
  public var roles = ["Owner", "Designer", "Developer"]
  public var name = "Name"
  public var role = "Role"
  public var status = "Status"
  public var active = "Active"
  public var invited = "Invited"
  public var more: (_ name: String) -> String = { "More actions for \($0)" }
  public var changeRole = "Change Role…"
  public var remove = "Remove from Team"
  public var invite = "Invite Member…"
  public var members = [
    LiteMember(id: "1", name: "Ana Putri", role: "Owner"),
    LiteMember(id: "2", name: "Budi Santoso", role: "Designer"),
    LiteMember(id: "3", name: "Dina Kusuma", role: "Developer", isInvited: true),
  ]

  public init() {}
}

/// People with their role and status in a table, a search, a filter by role, and what can be done with each of them: from
/// the menu at the end of the row or with a Control-click.
public struct LiteTeamMembersBlock: View {
  @State private var query = ""
  @State private var role: String?
  @State private var selected: String?
  let content: LiteTeamMembersContent
  let onInvite: () -> Void
  let onChangeRole: (_ memberID: String) -> Void
  let onRemove: (_ memberID: String) -> Void

  public init(
    content: LiteTeamMembersContent = LiteTeamMembersContent(),
    onInvite: @escaping () -> Void,
    onChangeRole: @escaping (_ memberID: String) -> Void,
    onRemove: @escaping (_ memberID: String) -> Void
  ) {
    self.content = content
    self.onInvite = onInvite
    self.onChangeRole = onChangeRole
    self.onRemove = onRemove
  }

  private var found: [LiteMember] {
    content.members.filter { (role == nil || $0.role == role) && (query.isEmpty || $0.name.localizedStandardContains(query)) }
  }

  public var body: some View {
    VStack(spacing: LiteTokens.Space.s4) {
      HStack {
        LiteSearchField(text: $query, prompt: content.search).frame(maxWidth: 180)
        Picker(content.role, selection: $role) {
          Text(content.allRoles).tag(String?.none)
          ForEach(content.roles, id: \.self) { Text($0).tag(String?.some($0)) }
        }
        .labelsHidden()
        .litePicker(.menu)
        .frame(width: 120)
        Spacer()
        Button(content.invite, action: onInvite).buttonStyle(.lite)
      }
      Table(found, selection: $selected) {
        TableColumn(content.name) { Text($0.name) }
        TableColumn(content.role) { Text($0.role) }
        TableColumn(content.status) { status($0) }
        TableColumn("") { menu($0) }.width(LiteTokens.Space.s8)
      }
      .liteTable()
      .contextMenu(forSelectionType: String.self) { ids in
        if let id = ids.first { actions(id) }
      }
    }
    .padding(LiteTokens.Space.s5)
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
  }

  /// The dot repeats the word next to it.
  private func status(_ member: LiteMember) -> some View {
    HStack(spacing: LiteTokens.Space.s2) {
      Circle()
        .fill(member.isInvited ? LiteTokens.Color.warning : LiteTokens.Color.success)
        .frame(width: LiteTokens.Space.s2, height: LiteTokens.Space.s2)
        .accessibilityHidden(true)
      Text(member.isInvited ? content.invited : content.active)
    }
  }

  private func menu(_ member: LiteMember) -> some View {
    Menu {
      actions(member.id)
    } label: {
      Image(systemName: "ellipsis")
    }
    .menuStyle(.borderlessButton)
    .menuIndicator(.hidden)
    .accessibilityLabel(content.more(member.name))
    .help(content.more(member.name))
  }

  @ViewBuilder
  private func actions(_ id: String) -> some View {
    Button(content.changeRole) { onChangeRole(id) }
    Divider()
    Button(content.remove, role: .destructive) { onRemove(id) }
  }
}
#endif
