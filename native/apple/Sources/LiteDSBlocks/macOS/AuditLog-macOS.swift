#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One thing someone did, in ``LiteAuditLogBlock``.
public struct LiteAuditEntry: Identifiable, Sendable {
  public var id: String
  public var kind: Kind
  public var person: LitePerson
  public var action: String
  public var day: String
  public var time: String
  public var place: String
  /// the IP address it was done from.
  public var address: String

  public init(
    id: String,
    kind: Kind,
    person: LitePerson,
    action: String,
    day: String,
    time: String,
    place: String,
    address: String
  ) {
    self.id = id
    self.kind = kind
    self.person = person
    self.action = action
    self.day = day
    self.time = time
    self.place = place
    self.address = address
  }

  public enum Kind: Int, CaseIterable, Sendable { case access, people, keys, data }
  
  /// The example entries.
  public static var examples: [LiteAuditEntry] {
    let dina = LitePerson(id: "dina", name: "Dina Kusuma")
    let bima = LitePerson(id: "bima", name: "Bima Surya")
    let nadia = LitePerson(id: "nadia", name: "Nadia Lestari")
    func entry(
      _ id: String,
      _ kind: Kind,
      _ person: LitePerson,
      _ action: String,
      _ day: String,
      _ time: String,
      _ place: String,
      _ address: String
    ) -> LiteAuditEntry {
      LiteAuditEntry(id: id, kind: kind, person: person, action: action, day: day, time: time, place: place, address: address)
    }
    return [
      entry("1", .keys, dina, "created the API key “Website”", "Today", "10:24", "Jakarta", "203.0.113.24"),
      entry("2", .access, bima, "signed in with a passkey", "Today", "9:02", "Bandung", "203.0.113.87"),
      entry("3", .people, dina, "made Nadia Lestari an admin", "Yesterday", "16:40", "Jakarta", "203.0.113.24"),
      entry("4", .data, nadia, "deleted the project “Old site”", "Yesterday", "14:11", "Surabaya", "198.51.100.7"),
      entry("5", .access, nadia, "typed a wrong password three times", "Yesterday", "14:02", "Surabaya", "198.51.100.7"),
      entry("6", .people, bima, "invited Raka Putra", "Monday", "11:30", "Bandung", "203.0.113.87"),
    ]
  }
}

/// The words of ``LiteAuditLogBlock``. The defaults are an example: replace them with your own.
public struct LiteAuditLogContent {
  public var title = "Audit Log"
  public var lead = "Who did what in this workspace. Entries stay for one year."
  public var download = "Download CSV"
  public var search = "Search the log"
  public var clearSearch = "Clear search"
  public var kind = "Kind"
  public var kinds = ["Sign-in", "People", "API keys", "Data"]
  public var person = "Person"
  public var found: (_ count: Int) -> String = { $0 == 1 ? "1 entry" : "\($0) entries" }
  public var from: (_ place: String, _ address: String) -> String = { "From \($0), IP address \($1)" }
  public var none = "Nothing matches. Try another word or remove a filter."

  public init() {}
}

/// What happened in a workspace, by day: search it, filter by kind and person, and see from where it was done.
public struct LiteAuditLogBlock: View {
  @State private var query = ""
  @State private var kinds: Set<Int> = []
  @State private var people: Set<Int> = []
  let entries: [LiteAuditEntry]
  let content: LiteAuditLogContent
  let onDownload: () -> Void

  /// - Parameter entries: the newest first. Start with ``LiteAuditEntry/examples``.
  public init(
    entries: [LiteAuditEntry],
    content: LiteAuditLogContent = LiteAuditLogContent(),
    onDownload: @escaping () -> Void
  ) {
    self.entries = entries
    self.content = content
    self.onDownload = onDownload
  }

  private var everyone: [LitePerson] {
    var seen = Set<String>()
    return entries.map(\.person).filter { seen.insert($0.id).inserted }.sorted { $0.name < $1.name }
  }

  static func found(_ entries: [LiteAuditEntry], query: String, kinds: Set<Int>, people: Set<String>) -> [LiteAuditEntry] {
    let query = query.trimmingCharacters(in: .whitespaces)
    return entries.filter { entry in
      if !kinds.isEmpty && !kinds.contains(entry.kind.rawValue) { return false }
      if !people.isEmpty && !people.contains(entry.person.id) { return false }
      let text = "\(entry.person.name) \(entry.action) \(entry.address) \(entry.place)"
      return query.isEmpty || text.localizedStandardContains(query)
    }
  }

  private func item(_ entry: LiteAuditEntry) -> LiteFeedItem {
    let looks: [LiteAuditEntry.Kind: (String, LiteDataTone)] = [
      .access: ("person.badge.key", .neutral), .people: ("person.2", .blue), .keys: ("key", .amber), .data: ("trash", .red),
    ]
    return LiteFeedItem(
      id: entry.id,
      person: entry.person,
      action: entry.action,
      time: entry.time,
      day: entry.day,
      note: content.from(entry.place, entry.address),
      systemImage: looks[entry.kind]?.0,
      tone: looks[entry.kind]?.1 ?? .neutral
    )
  }

  public var body: some View {
    let everyone = self.everyone
    let shown = Self.found(entries, query: query, kinds: kinds, people: Set(people.map { everyone[$0].id }))
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        HStack(alignment: .top) {
          VStack(alignment: .leading, spacing: 2) {
            Text(content.title).font(.title2.weight(.semibold)).accessibilityAddTraits(.isHeader)
            Text(content.lead).foregroundStyle(LiteTokens.Color.fgMuted)
          }
          Spacer()
          Button(action: onDownload) { Label(content.download, systemImage: "arrow.down.to.line") }.buttonStyle(.lite(.bordered))
        }
        LiteSearchField(text: $query, prompt: content.search, clearLabel: content.clearSearch)
        HStack {
          LiteFilterChips(onClear: kinds.isEmpty && people.isEmpty ? nil : clear) {
            LiteFilterChipMenu(content.kind, options: content.kinds, selection: $kinds)
            LiteFilterChipMenu(content.person, options: everyone.map(\.name), selection: $people)
          }
          Text(content.found(shown.count))
            .font(.callout)
            .foregroundStyle(LiteTokens.Color.fgMuted)
            .fixedSize()
            .accessibilityAddTraits(.updatesFrequently)
        }
        Group {
          if shown.isEmpty {
            Text(content.none).foregroundStyle(LiteTokens.Color.fgMuted).frame(maxWidth: .infinity)
          } else {
            LiteActivityFeed(shown.map(item))
          }
        }
        .padding(LiteTokens.Space.s5)
        .outlined()
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s5)
      .frame(maxWidth: 800)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
  }

  private func clear() {
    kinds = []
    people = []
  }
}

extension View {
  /// A box with a thin border.
  fileprivate func outlined(_ color: Color = LiteTokens.Color.line) -> some View {
    overlay(
      RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
        .strokeBorder(color, lineWidth: LiteTokens.Border.default)
    )
  }
}
#endif
