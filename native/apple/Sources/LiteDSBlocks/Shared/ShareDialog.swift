import LiteDS
import LiteDSComponents
import SwiftUI

/// Somebody who can open the file in ``LiteShareDialogBlock``. `role` is a place in the list of roles; nil is the owner.
public struct LiteShareMember: Identifiable {
  public var person: LitePerson
  public var role: Int?

  public init(_ person: LitePerson, role: Int?) {
    self.person = person
    self.role = role
  }

  public var id: String { person.id }
}

/// The words of ``LiteShareDialogBlock``. The defaults are an example: replace them with your own.
public struct LiteShareDialogContent {
  public var title = "Share “Launch plan”"
  public var text = "People you add get an email with the link."
  public var add = "Add people"
  public var role = "They can"
  public var roles = ["Can view", "Can comment", "Can edit"]
  public var invite = "Invite"
  public var who = "People with access"
  public var owner = "Owner"
  public var roleOf: (_ name: String) -> String = { "Access of \($0)" }
  public var remove = "Remove"
  public var general = "Anyone else"
  public var onlyPeople = "Only people above"
  public var onlyPeopleText = "The link opens only for people on the list."
  public var anyone = "Anyone with the link"
  public var anyoneText = "No sign-in needed. They can view."
  public var link = "Link"
  public var address = "https://example.com/files/launch-plan"
  public var people = [
    LitePerson(id: "ana", name: "Ana Putri", details: "ana@example.com"),
    LitePerson(id: "bima", name: "Bima Surya", details: "bima@example.com"),
    LitePerson(id: "citra", name: "Citra Lestari", details: "citra@example.com"),
    LitePerson(id: "dina", name: "Dina Kusuma", details: "dina@example.com"),
    LitePerson(id: "eko", name: "Eko Wijaya", details: "eko@example.com"),
  ]

  public init() {
    #if os(macOS)
    title = "Share “Launch Plan”"
    add = "Add People"
    who = "People with Access"
    general = "Anyone Else"
    #endif
  }
}

/// Who can open a file: invite people with a role, change or remove access, and decide what the link does. Show it in a
/// `liteSheet`.
public struct LiteShareDialogBlock: View {
  @State private var chosen: [LitePerson] = []
  @State private var role = 0
  @Binding var isPublic: Bool
  let members: [LiteShareMember]
  let content: LiteShareDialogContent
  let onInvite: (_ people: [LitePerson], _ role: Int) -> Void
  let onChangeRole: (_ personID: String, _ role: Int) -> Void
  let onRemove: (_ personID: String) -> Void

  /// - Parameters:
  ///   - members: who has access now, with the owner first.
  ///   - isPublic: the link opens for everyone who has it.
  public init(
    members: [LiteShareMember],
    isPublic: Binding<Bool>,
    content: LiteShareDialogContent = LiteShareDialogContent(),
    onInvite: @escaping (_ people: [LitePerson], _ role: Int) -> Void,
    onChangeRole: @escaping (_ personID: String, _ role: Int) -> Void,
    onRemove: @escaping (_ personID: String) -> Void
  ) {
    self.members = members
    _isPublic = isPublic
    self.content = content
    self.onInvite = onInvite
    self.onChangeRole = onChangeRole
    self.onRemove = onRemove
  }

  /// The people who can still be added.
  static func free(_ people: [LitePerson], members: [LiteShareMember]) -> [LitePerson] {
    people.filter { person in !members.contains { $0.id == person.id } }
  }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s5) {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
          Text(content.title).font(.title2.weight(.semibold)).accessibilityAddTraits(.isHeader)
          Text(content.text).foregroundStyle(LiteTokens.Color.fgMuted)
        }
        VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
          LitePeoplePicker(content.add, people: Self.free(content.people, members: members), selection: $chosen)
          HStack {
            rolePicker(content.role, selection: $role)
            Spacer()
            Button(content.invite) {
              onInvite(chosen, role)
              chosen = []
            }
            .buttonStyle(.lite)
            .disabled(chosen.isEmpty)
          }
        }
        VStack(alignment: .leading, spacing: 0) {
          heading(content.who)
          ForEach(members, content: row)
        }
        VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
          heading(content.general)
          Label {
            VStack(alignment: .leading, spacing: 2) {
              Picker(content.general, selection: $isPublic) {
                Text(content.onlyPeople).tag(false)
                Text(content.anyone).tag(true)
              }
              .labelsHidden()
              .litePicker(.menu)
              .fixedSize()
              Text(isPublic ? content.anyoneText : content.onlyPeopleText)
                .font(.footnote)
                .foregroundStyle(LiteTokens.Color.fgMuted)
                .accessibilityAddTraits(.updatesFrequently)
            }
          } icon: {
            Image(systemName: isPublic ? "globe" : "lock").foregroundStyle(LiteTokens.Color.fgMuted)
          }
          LiteCopyField(content.link, value: content.address)
        }
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s6)
    }
    .frame(minWidth: 320)
  }

  private func heading(_ text: String) -> some View {
    Text(text).font(.headline).accessibilityAddTraits(.isHeader)
  }

  private func rolePicker(_ title: String, selection: Binding<Int>) -> some View {
    Picker(title, selection: selection) {
      ForEach(content.roles.indices, id: \.self) { Text(content.roles[$0]).tag($0) }
    }
    .labelsHidden()
    .litePicker(.menu)
    .fixedSize()
  }

  private func row(_ member: LiteShareMember) -> some View {
    HStack(spacing: LiteTokens.Space.s3) {
      Initials(name: member.person.name)
      RowText(title: member.person.name, details: member.person.details ?? "")
      if let role = member.role {
        Menu {
          Picker(content.roleOf(member.person.name), selection: Binding(get: { role }, set: { onChangeRole(member.id, $0) })) {
            ForEach(content.roles.indices, id: \.self) { Text(content.roles[$0]).tag($0) }
          }
          .pickerStyle(.inline)
          .labelsHidden()
          Divider()
          Button(content.remove, role: .destructive) { onRemove(member.id) }
        } label: {
          Text(content.roles.indices.contains(role) ? content.roles[role] : "")
        }
        .menuStyle(.borderlessButton)
        .fixedSize()
        .accessibilityLabel(content.roleOf(member.person.name))
      } else {
        Text(content.owner).foregroundStyle(LiteTokens.Color.fgMuted)
      }
    }
    .padding(.vertical, LiteTokens.Space.s2)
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
