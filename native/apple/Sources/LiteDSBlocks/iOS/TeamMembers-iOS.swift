#if os(iOS)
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
  public var title = "Team members"
  public var search = "Search members"
  public var role = "Role"
  public var allRoles = "All roles"
  public var roles = ["Owner", "Designer", "Developer"]
  public var active = "Active"
  public var invited = "Invited"
  public var more: (_ name: String) -> String = { "More actions for \($0)" }
  public var changeRole = "Change role"
  public var remove = "Remove from team"
  public var invite = "Invite member"
  public var noResults = "No one matches. Try another name or role."
  public var members = [
    LiteMember(id: "1", name: "Ana Putri", role: "Owner"),
    LiteMember(id: "2", name: "Budi Santoso", role: "Designer"),
    LiteMember(id: "3", name: "Dina Kusuma", role: "Developer", isInvited: true),
  ]

  public init() {}
}

/// People with their role and status, a search, a filter by role, and what can be done with each of them.
public struct LiteTeamMembersBlock: View {
  @State private var query = ""
  @State private var role: String?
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
    List {
      LiteSection {
        Picker(content.role, selection: $role) {
          Text(content.allRoles).tag(String?.none)
          ForEach(content.roles, id: \.self) { Text($0).tag(String?.some($0)) }
        }
        .litePicker(.menu)
      }
      LiteSection {
        ForEach(found, content: row)
        if found.isEmpty {
          Text(content.noResults).foregroundStyle(LiteTokens.Color.fgMuted)
        }
      }
    }
    .liteList(.insetGrouped)
    .liteNavigationBar(content.title, largeTitle: false)
    .liteSearchable(text: $query, placement: .navigationBarDrawer(displayMode: .always), prompt: content.search)
    .toolbar {
      ToolbarItem(placement: .primaryAction) {
        Button(action: onInvite) { Label(content.invite, systemImage: "person.badge.plus") }
      }
    }
  }

  private func row(_ member: LiteMember) -> some View {
    HStack(spacing: LiteTokens.Space.s3) {
      Text(member.name.split(separator: " ").prefix(2).compactMap { $0.first.map(String.init) }.joined())
        .font(.subheadline.weight(.semibold))
        .foregroundStyle(LiteTokens.Color.link)
        .frame(width: LiteTokens.Space.s10, height: LiteTokens.Space.s10)
        .background(LiteTokens.Color.primarySubtle, in: Circle())
        .accessibilityHidden(true)
      VStack(alignment: .leading, spacing: 2) {
        Text(member.name).foregroundStyle(LiteTokens.Color.fg)
        Text(member.role).font(.subheadline).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      .accessibilityElement(children: .combine)
      Spacer(minLength: LiteTokens.Space.s2)
      Text(member.isInvited ? content.invited : content.active)
        .font(.caption)
        .foregroundStyle(member.isInvited ? LiteTokens.Color.warning : LiteTokens.Color.success)
        .padding(.horizontal, LiteTokens.Space.s2)
        .padding(.vertical, 2)
        .background(member.isInvited ? LiteTokens.Color.warningSubtle : LiteTokens.Color.successSubtle, in: Capsule())
      Menu {
        Button(content.changeRole) { onChangeRole(member.id) }
        Button(content.remove, role: .destructive) { onRemove(member.id) }
      } label: {
        Image(systemName: "ellipsis")
          .foregroundStyle(LiteTokens.Color.fgMuted)
          .frame(width: LiteTokens.Space.s8, height: LiteTokens.Platform.sizeTarget)
          .contentShape(Rectangle())
      }
      .accessibilityLabel(content.more(member.name))
    }
  }
}
#endif
