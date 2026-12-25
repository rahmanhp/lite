#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// Something people can be allowed to do, in ``LiteRolesPermissionsBlock``. `roles` are the ones that can.
public struct LiteRolePermission: Identifiable, Equatable {
  public var name: String
  public var group: String
  public var roles: Set<String>
  public var id: String { name }

  public init(_ name: String, group: String, roles: Set<String>) {
    self.name = name
    self.group = group
    self.roles = roles
  }

  /// Permissions to start with. They are an example: replace them with your own.
  public static let examples = [
    LiteRolePermission("View projects", group: "Projects", roles: ["Owner", "Editor", "Viewer"]),
    LiteRolePermission("Edit projects", group: "Projects", roles: ["Owner", "Editor"]),
    LiteRolePermission("Delete projects", group: "Projects", roles: ["Owner"]),
    LiteRolePermission("Invite people", group: "Workspace", roles: ["Owner", "Editor"]),
    LiteRolePermission("See billing", group: "Workspace", roles: ["Owner"]),
  ]
}

/// The words of ``LiteRolesPermissionsBlock``. The defaults are an example: replace them with your own.
public struct LiteRolesPermissionsContent {
  public var title = "Roles and Permissions"
  public var lead = "What each role can do. Owners can always do everything."
  public var permission = "Permission"
  public var roles = ["Owner", "Editor", "Viewer"]
  public var choice: (_ role: String, _ permission: String) -> String = { "\($0): \($1)" }
  public var changes: (_ count: Int) -> String = { $0 == 1 ? "1 unsaved change" : "\($0) unsaved changes" }
  public var saved = "Permissions are up to date."
  public var discard = "Discard"
  public var save = "Save Changes"

  public init() {}
}

/// Every permission by role in one table. The first role is locked, and nothing changes until people save.
public struct LiteRolesPermissionsBlock: View {
  /// What people ticked, until it is saved.
  @State private var draft: [LiteRolePermission]?
  @Binding var permissions: [LiteRolePermission]
  let content: LiteRolesPermissionsContent

  /// - Parameter permissions: what is saved. The block writes to it when people choose Save Changes.
  public init(
    permissions: Binding<[LiteRolePermission]>,
    content: LiteRolesPermissionsContent = LiteRolesPermissionsContent()
  ) {
    _permissions = permissions
    self.content = content
  }

  /// How many ticks are different.
  static func changes(from old: [LiteRolePermission], to new: [LiteRolePermission]) -> Int {
    zip(old, new).reduce(0) { $0 + $1.0.roles.symmetricDifference($1.1.roles).count }
  }

  private var edited: Binding<[LiteRolePermission]> {
    Binding { draft ?? permissions } set: { draft = $0 }
  }

  public var body: some View {
    let changes = Self.changes(from: permissions, to: edited.wrappedValue)
    VStack(alignment: .leading, spacing: 0) {
      ScrollView {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
          Text(content.lead).foregroundStyle(LiteTokens.Color.fgMuted)
          table
        }
        .padding(LiteTokens.Space.s5)
      }
      Divider().overlay(LiteTokens.Color.line)
      HStack {
        Text(changes > 0 ? content.changes(changes) : content.saved).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
        Spacer()
        if changes > 0 {
          Button(content.discard) { draft = nil }.buttonStyle(.lite(.plain))
          Button(content.save) {
            permissions = edited.wrappedValue
            draft = nil
          }
          .buttonStyle(.lite)
          .keyboardShortcut("s")
        }
      }
      .frame(minHeight: LiteTokens.Space.s8)
      .padding(.horizontal, LiteTokens.Space.s5)
      .padding(.vertical, LiteTokens.Space.s2)
    }
    .foregroundStyle(LiteTokens.Color.fg)
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
  }

  private var table: some View {
    Grid(alignment: .leading, horizontalSpacing: LiteTokens.Space.s4, verticalSpacing: LiteTokens.Space.s2) {
      GridRow {
        Text(content.permission).frame(maxWidth: .infinity, alignment: .leading)
        ForEach(content.roles, id: \.self) { role in
          Text(role).frame(width: 72).gridColumnAlignment(.center)
        }
      }
      .font(.callout)
      .foregroundStyle(LiteTokens.Color.fgMuted)
      ForEach(edited) { $permission in
        if isFirstOfGroup(permission) {
          Text(permission.group).font(.headline).accessibilityAddTraits(.isHeader).padding(.top, LiteTokens.Space.s2)
        }
        Divider().overlay(LiteTokens.Color.line)
        GridRow {
          Text(permission.name)
          ForEach(content.roles, id: \.self) { role in
            Toggle(content.choice(role, permission.name), isOn: has(role, $permission))
              .toggleStyle(.liteCheckbox)
              .labelsHidden()
              .disabled(role == content.roles.first)
          }
        }
      }
    }
  }

  private func isFirstOfGroup(_ permission: LiteRolePermission) -> Bool {
    permissions.first { $0.group == permission.group }?.id == permission.id
  }

  private func has(_ role: String, _ permission: Binding<LiteRolePermission>) -> Binding<Bool> {
    Binding {
      permission.wrappedValue.roles.contains(role)
    } set: { isOn in
      if isOn { permission.wrappedValue.roles.insert(role) } else { permission.wrappedValue.roles.remove(role) }
    }
  }
}
#endif
