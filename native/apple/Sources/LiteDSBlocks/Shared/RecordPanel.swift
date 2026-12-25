import LiteDS
import LiteDSComponents
import SwiftUI

/// One record of ``LiteRecordPanelBlock``. `facts` and `activity` show once it is open.
public struct LiteRecord: Identifiable {
  public enum Status: Hashable, Sendable {
    case active, trial, paused
  }

  /// A name and its value, such as the plan.
  public struct Fact: Identifiable {
    public var name: String
    public var value: String
    public var id: String { name }

    public init(_ name: String, _ value: String) {
      self.name = name
      self.value = value
    }
  }

  public var id: String
  public var name: String
  public var email: String
  public var status: Status
  public var facts: [Fact]
  public var activity: [String]

  public init(id: String, name: String, email: String, status: Status, facts: [Fact], activity: [String]) {
    self.id = id
    self.name = name
    self.email = email
    self.status = status
    self.facts = facts
    self.activity = activity
  }
}

/// The words of ``LiteRecordPanelBlock``. The defaults are an example: replace them with your own.
public struct LiteRecordPanelContent {
  public var title = "Customers"
  public var status = "Status"
  public var statuses: [LiteRecord.Status: String] = [.active: "Active", .trial: "Trial", .paused: "Paused"]
  public var activity = "Latest activity"
  public var position: (_ number: Int, _ total: Int) -> String = { "\($0) of \($1)" }
  public var previous = "Previous customer"
  public var next = "Next customer"
  public var close = "Close"
  public var message = "Send message"
  public var edit = "Edit"
  public var records = [
    LiteRecord(
      id: "biru",
      name: "Studio Biru",
      email: "hello@example.com",
      status: .active,
      facts: [.init("Plan", "Team, 12 seats"), .init("Owner", "Ana Putri"), .init("Customer since", "March 2025")],
      activity: ["Paid the December invoice, yesterday", "Added 2 seats, 12 December"]
    ),
    LiteRecord(
      id: "kopi",
      name: "Kopi Nusantara",
      email: "team@example.com",
      status: .trial,
      facts: [.init("Plan", "Team, 5 seats"), .init("Owner", "Dina Kusuma"), .init("Customer since", "December 2026")],
      activity: ["Invited 3 people, today", "Started a trial, 20 December"]
    ),
    LiteRecord(
      id: "rute",
      name: "Rute Timur",
      email: "ops@example.com",
      status: .paused,
      facts: [.init("Plan", "Free"), .init("Owner", "Bima Surya"), .init("Customer since", "June 2024")],
      activity: ["Paused the plan, 1 December", "Asked for an invoice, 28 November"]
    ),
  ]

  public init() {
    #if os(macOS)
    activity = "Latest Activity"
    previous = "Previous Customer"
    next = "Next Customer"
    message = "Send Message…"
    edit = "Edit…"
    #endif
  }
}

/// A list that opens each record beside it, with buttons to go to the previous and next one without closing it. The panel is a
/// sheet on iPhone, and stays next to the list on iPad and Mac.
public struct LiteRecordPanelBlock: View {
  #if os(iOS)
  @Environment(\.horizontalSizeClass) private var sizeClass
  #endif
  @State private var openID: String?
  let content: LiteRecordPanelContent
  let onMessage: (_ recordID: String) -> Void
  let onEdit: (_ recordID: String) -> Void

  /// - Parameter openID: the record that is open first.
  public init(
    openID: String? = nil,
    content: LiteRecordPanelContent = LiteRecordPanelContent(),
    onMessage: @escaping (_ recordID: String) -> Void,
    onEdit: @escaping (_ recordID: String) -> Void
  ) {
    _openID = State(initialValue: openID)
    self.content = content
    self.onMessage = onMessage
    self.onEdit = onEdit
  }

  public var body: some View {
    #if os(iOS)
    if sizeClass == .compact {
      list
        .blockTitle(content.title)
        .liteSheet(isPresented: Binding { openID != nil } set: { if !$0 { openID = nil } }, detents: [.medium, .large]) { panel }
    } else {
      sideBySide
    }
    #else
    sideBySide
    #endif
  }

  private var sideBySide: some View {
    HStack(spacing: 0) {
      list.frame(maxWidth: .infinity)
      if openID != nil {
        Divider().overlay(LiteTokens.Color.line)
        panel.frame(width: 280)
      }
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  @ViewBuilder
  private var panel: some View {
    if let index = content.records.firstIndex(where: { $0.id == openID }) {
      details(content.records[index], at: index)
    }
  }

  private var list: some View {
    #if os(iOS)
    List {
      LiteSection {
        ForEach(content.records) { record in
          Button {
            openID = record.id
          } label: {
            row(record).contentShape(Rectangle())
          }
          .buttonStyle(.plain)
        }
      }
    }
    .liteList(.insetGrouped)
    #else
    List(content.records, selection: $openID) { row($0) }.liteList(.plain)
    #endif
  }

  private func row(_ record: LiteRecord) -> some View {
    HStack(spacing: LiteTokens.Space.s3) {
      Initials(name: record.name)
      RowText(title: record.name, details: record.email)
      status(record)
    }
    .padding(.vertical, LiteTokens.Space.s1)
  }

  private func details(_ record: LiteRecord, at index: Int) -> some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        HStack(alignment: .top, spacing: 0) {
          VStack(alignment: .leading, spacing: 2) {
            Text(record.name).font(.title3.weight(.semibold)).accessibilityAddTraits(.isHeader)
            Text(record.email).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
          }
          Spacer(minLength: LiteTokens.Space.s2)
          button(content.close, systemImage: "xmark") { openID = nil }
        }
        HStack(spacing: 0) {
          Text(content.position(index + 1, content.records.count))
            .font(.callout)
            .monospacedDigit()
            .foregroundStyle(LiteTokens.Color.fgMuted)
          Spacer()
          button(content.previous, systemImage: "chevron.up") { openID = content.records[index - 1].id }.disabled(index == 0)
          button(content.next, systemImage: "chevron.down") { openID = content.records[index + 1].id }
            .disabled(index == content.records.count - 1)
        }
        fact(content.status) { status(record) }
        ForEach(record.facts) { item in
          fact(item.name) { Text(item.value) }
        }
        Divider().overlay(LiteTokens.Color.line)
        VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
          Text(content.activity).font(.headline).accessibilityAddTraits(.isHeader)
          ForEach(record.activity, id: \.self) { Text($0).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted) }
        }
        HStack(spacing: LiteTokens.Space.s2) {
          Button(content.edit) { onEdit(record.id) }.buttonStyle(.lite(.bordered))
          Button(content.message) { onMessage(record.id) }.buttonStyle(.lite)
        }
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s4)
    }
    .background(LiteTokens.Color.bg)
  }

  private func button(_ label: String, systemImage: String, action: @escaping () -> Void) -> some View {
    Button(action: action) {
      Image(systemName: systemImage).frame(minWidth: LiteTokens.Space.s5)
    }
    .buttonStyle(.lite(.plain))
    .controlSize(.small)
    .accessibilityLabel(label)
    .help(label)
  }

  private func fact<Value: View>(_ name: String, @ViewBuilder value: () -> Value) -> some View {
    HStack {
      Text(name).foregroundStyle(LiteTokens.Color.fgMuted)
      Spacer()
      value()
    }
    .accessibilityElement(children: .combine)
  }

  private func status(_ record: LiteRecord) -> some View {
    let text = content.statuses[record.status] ?? ""
    return switch record.status {
    case .active: StatusPill(text: text, color: LiteTokens.Color.success, background: LiteTokens.Color.successSubtle)
    case .trial: StatusPill(text: text, color: LiteTokens.Color.fg, background: LiteTokens.Color.muted)
    case .paused: StatusPill(text: text, color: LiteTokens.Color.warning, background: LiteTokens.Color.warningSubtle)
    }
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
