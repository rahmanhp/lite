import LiteDS
import LiteDSComponents
import SwiftUI

/// Somebody in ``LitePeopleDirectoryBlock``. `isHere` means in the office today.
public struct LiteColleague: Identifiable {
  public var id: String
  public var name: String
  public var role: String
  public var team: String
  public var city: String
  public var isHere: Bool

  public init(id: String, name: String, role: String, team: String, city: String, isHere: Bool = false) {
    self.id = id
    self.name = name
    self.role = role
    self.team = team
    self.city = city
    self.isHere = isHere
  }
}

/// The words of ``LitePeopleDirectoryBlock``. The defaults are an example: replace them with your own.
public struct LitePeopleDirectoryContent {
  public var title = "People"
  public var search = "Name, role or city"
  public var clearSearch = "Clear search"
  public var team = "Team"
  public var city = "City"
  public var today = "In the office today"
  public var count: (_ count: Int) -> String = { $0 == 1 ? "1 person" : "\($0) people" }
  public var office = "In the office"
  public var mail: (_ name: String) -> String = { "Write to \($0)" }
  public var none = "No one matches"
  public var noneText = "Check the spelling, or remove a filter."
  public var clear = "Clear all"
  public var people = [
    LiteColleague(id: "ana", name: "Ana Putri", role: "Product designer", team: "Design", city: "Jakarta", isHere: true),
    LiteColleague(id: "bima", name: "Bima Surya", role: "Head of finance", team: "Finance", city: "Jakarta"),
    LiteColleague(id: "citra", name: "Citra Lestari", role: "Engineer", team: "Engineering", city: "Bandung", isHere: true),
    LiteColleague(id: "dina", name: "Dina Kusuma", role: "Support lead", team: "Support", city: "Surabaya", isHere: true),
    LiteColleague(id: "eko", name: "Eko Wijaya", role: "Engineer", team: "Engineering", city: "Jakarta", isHere: true),
    LiteColleague(id: "nadia", name: "Nadia Rahma", role: "Illustrator", team: "Design", city: "Bandung"),
  ]

  public init() {
    #if os(macOS)
    clear = "Clear All"
    #endif
  }
}

/// Everyone in the company: search by name, role or city, and narrow it down by team, by city or by who is in today.
public struct LitePeopleDirectoryBlock: View {
  @State private var teams: Set<Int> = []
  @State private var cities: Set<Int> = []
  @State private var isToday = false
  @State private var query: String
  let content: LitePeopleDirectoryContent
  let onOpen: (_ personID: String) -> Void
  let onMail: (_ personID: String) -> Void

  /// - Parameter query: what is in the search field first.
  public init(
    query: String = "",
    content: LitePeopleDirectoryContent = LitePeopleDirectoryContent(),
    onOpen: @escaping (_ personID: String) -> Void,
    onMail: @escaping (_ personID: String) -> Void
  ) {
    _query = State(initialValue: query)
    self.content = content
    self.onOpen = onOpen
    self.onMail = onMail
  }

  /// The people who match all of it. An empty set of teams or cities means all of them.
  static func found(
    _ people: [LiteColleague],
    query: String,
    teams: Set<String> = [],
    cities: Set<String> = [],
    isToday: Bool = false
  ) -> [LiteColleague] {
    let query = query.trimmingCharacters(in: .whitespaces)
    return people.filter { person in
      if !teams.isEmpty && !teams.contains(person.team) { return false }
      if !cities.isEmpty && !cities.contains(person.city) { return false }
      if isToday && !person.isHere { return false }
      return query.isEmpty || [person.name, person.role, person.city].contains { $0.localizedStandardContains(query) }
    }
  }

  private var allTeams: [String] { Set(content.people.map(\.team)).sorted() }
  private var allCities: [String] { Set(content.people.map(\.city)).sorted() }

  private func clear() {
    teams = []
    cities = []
    isToday = false
  }

  public var body: some View {
    let shown = Self.found(
      content.people,
      query: query,
      teams: Set(teams.map { allTeams[$0] }),
      cities: Set(cities.map { allCities[$0] }),
      isToday: isToday
    )
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
        LiteSearchField(text: $query, prompt: content.search, clearLabel: content.clearSearch)
        LiteFilterChips(isScrolling: false, onClear: teams.isEmpty && cities.isEmpty && !isToday ? nil : clear) {
          LiteFilterChipMenu(content.team, options: allTeams, selection: $teams)
          LiteFilterChipMenu(content.city, options: allCities, selection: $cities)
          LiteFilterChip(content.today, isOn: $isToday)
        }
        if shown.isEmpty {
          nobody
        } else {
          Text(content.count(shown.count))
            .font(.callout)
            .foregroundStyle(LiteTokens.Color.fgMuted)
            .accessibilityAddTraits(.updatesFrequently)
          LazyVStack(spacing: 0) { ForEach(shown, content: row) }
        }
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: 640)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  @ViewBuilder
  private func row(_ person: LiteColleague) -> some View {
    HStack(spacing: LiteTokens.Space.s2) {
      Button {
        onOpen(person.id)
      } label: {
        HStack(spacing: LiteTokens.Space.s3) {
          Initials(name: person.name, size: LiteTokens.Space.s10)
            .overlay(alignment: .bottomTrailing) {
              if person.isHere {
                Circle()
                  .fill(LiteTokens.Color.success)
                  .frame(width: 8, height: 8)
                  .padding(2)
                  .background(LiteTokens.Color.bg, in: Circle())
              }
            }
          RowText(title: person.name, details: "\(person.role)\n\(person.team) · \(person.city)")
        }
        .contentShape(Rectangle())
      }
      .buttonStyle(.plain)
      .accessibilityHint(person.isHere ? content.office : "")
      Button {
        onMail(person.id)
      } label: {
        Label(content.mail(person.name), systemImage: "envelope")
      }
      .buttonStyle(.liteIcon)
      .help(content.mail(person.name))
    }
    .padding(.vertical, LiteTokens.Space.s2)
    Divider().overlay(LiteTokens.Color.line)
  }

  private var nobody: some View {
    VStack(spacing: LiteTokens.Space.s2) {
      StateIcon(systemImage: "magnifyingglass").padding(.bottom, LiteTokens.Space.s2)
      Text(content.none).font(.headline).accessibilityAddTraits(.updatesFrequently)
      Text(content.noneText).foregroundStyle(LiteTokens.Color.fgMuted).multilineTextAlignment(.center)
      Button(content.clear) {
        query = ""
        clear()
      }
      .buttonStyle(.lite(.bordered))
      .padding(.top, LiteTokens.Space.s2)
    }
    .frame(maxWidth: .infinity)
    .padding(.vertical, LiteTokens.Space.s10)
  }
}

extension View {
  /// The title of a screen on iOS, of the window on macOS.
  fileprivate func blockTitle(_ title: String) -> some View {
    #if os(iOS)
    liteNavigationBar(title, largeTitle: false)
    #else
    navigationTitle(title)
    #endif
  }
}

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
