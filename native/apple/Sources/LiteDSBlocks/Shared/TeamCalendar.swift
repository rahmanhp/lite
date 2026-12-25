import LiteDS
import LiteDSComponents
import SwiftUI

/// One calendar people switch on and off in ``LiteTeamCalendarBlock``. The events take its color.
public struct LiteTeamCalendar: Identifiable, Sendable {
  public var id: String
  public var name: String
  public var tone: LiteDataTone
  public var events: [LiteCalendarEvent]
  /// events of it can be joined or moved.
  public var canAnswer: Bool

  public init(id: String, name: String, tone: LiteDataTone, events: [LiteCalendarEvent], canAnswer: Bool = true) {
    self.id = id
    self.name = name
    self.tone = tone
    self.events = events
    self.canAnswer = canAnswer
  }

  /// The example calendars, in December 2026.
  public static var examples: [LiteTeamCalendar] {
    func on(_ day: Int, _ hour: Int = 0, _ minute: Int = 0) -> Date {
      Calendar.current.date(from: DateComponents(year: 2026, month: 12, day: day, hour: hour, minute: minute)) ?? Date()
    }
    return [
      LiteTeamCalendar(
        id: "team",
        name: "Team",
        tone: .blue,
        events: [
          .init(id: "standup", title: "Standup", start: on(14, 9), end: on(14, 9, 15), place: "Everyone, online"),
          .init(id: "review", title: "Design review", start: on(16, 10), end: on(16, 11), place: "Dina, Bima and Nadia, room 2"),
          .init(id: "retro", title: "Look back", start: on(18, 15), end: on(18, 16), place: "Everyone, room 1"),
        ]
      ),
      LiteTeamCalendar(
        id: "clients",
        name: "Clients",
        tone: .amber,
        events: [
          .init(id: "call", title: "Call with Harbor Labs", start: on(16, 13), end: on(16, 13, 45), place: "Dina, online"),
          .init(id: "visit", title: "Visit to Northwind", start: on(22, 9, 30), end: on(22, 12), place: "Bima, at their office"),
        ]
      ),
      LiteTeamCalendar(
        id: "away",
        name: "Away",
        tone: .green,
        events: [
          .init(id: "nadia", title: "Nadia is away", start: on(7), end: on(9), isAllDay: true, place: "Back on Thursday"),
          .init(id: "holiday", title: "Office closed", start: on(24), end: on(27), isAllDay: true, place: "Everyone"),
        ],
        canAnswer: false
      ),
    ]
  }
}

/// What someone says to an event.
public enum LiteEventAnswer: Sendable { case join, suggestOther }

/// The words of ``LiteTeamCalendarBlock``. The defaults are an example: replace them with your own.
public struct LiteTeamCalendarContent {
  public var title = "Team calendar"
  public var add = "New event"
  public var join = "Join"
  public var move = "Suggest another time"
  public var allDay = "All day"
  public var close = "Close"

  public init() {
    #if os(macOS)
    title = "Team Calendar"
    add = "New Event"
    move = "Suggest Another Time"
    #endif
  }
}

/// When a team meets and who is away. Calendars go on and off, and an event opens in a sheet.
public struct LiteTeamCalendarBlock: View {
  @State private var hidden: Set<String> = []
  @State private var chosen: LiteCalendarEvent?
  @State private var isOpen = false
  let calendars: [LiteTeamCalendar]
  let today: Date
  let content: LiteTeamCalendarContent
  let onAdd: () -> Void
  let onAnswer: (_ eventID: String, _ answer: LiteEventAnswer) -> Void

  /// - Parameters:
  ///   - calendars: start with ``LiteTeamCalendar/examples``.
  ///   - today: the day in view at the start.
  public init(
    calendars: [LiteTeamCalendar],
    today: Date = Date(),
    content: LiteTeamCalendarContent = LiteTeamCalendarContent(),
    onAdd: @escaping () -> Void,
    onAnswer: @escaping (_ eventID: String, _ answer: LiteEventAnswer) -> Void
  ) {
    self.calendars = calendars
    self.today = today
    self.content = content
    self.onAdd = onAdd
    self.onAnswer = onAnswer
  }

  private var events: [LiteCalendarEvent] {
    calendars.filter { !hidden.contains($0.id) }.flatMap { calendar in
      calendar.events.map { event in
        var event = event
        event.tone = calendar.tone
        return event
      }
    }
  }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        LiteFilterChips {
          ForEach(calendars) { calendar in
            LiteFilterChip(
              calendar.name,
              isOn: Binding(
                get: { !hidden.contains(calendar.id) },
                set: { isOn in if isOn { hidden.remove(calendar.id) } else { hidden.insert(calendar.id) } }
              )
            )
          }
        }
        LiteEventCalendar(events, day: today, today: today) { event in
          chosen = event
          isOpen = true
        }
      }
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: 1_120)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .toolbar {
      ToolbarItem(placement: .primaryAction) {
        Button(action: onAdd) { Label(content.add, systemImage: "plus") }
      }
    }
    .blockTitle(content.title)
    .eventSheet(isPresented: $isOpen) {
      if let chosen, let calendar = calendars.first(where: { one in one.events.contains { $0.id == chosen.id } }) {
        details(chosen, in: calendar)
      }
    }
  }

  private func details(_ event: LiteCalendarEvent, in calendar: LiteTeamCalendar) -> some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      VStack(alignment: .leading, spacing: 2) {
        Text(calendar.name).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
        Text(event.title).font(.title2.weight(.semibold)).accessibilityAddTraits(.isHeader)
      }
      VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
        Text(event.start, format: .dateTime.weekday(.wide).day().month(.wide)).fontWeight(.medium)
        Text(
          event.isAllDay
            ? content.allDay
            : (event.start..<max(event.start, event.end)).formatted(date: .omitted, time: .shortened)
        )
        if let place = event.place { Text(place).foregroundStyle(LiteTokens.Color.fgMuted) }
      }
      buttons(event, canAnswer: calendar.canAnswer)
    }
    .foregroundStyle(LiteTokens.Color.fg)
    .padding(LiteTokens.Space.s6)
    .frame(minWidth: fillsWidth ? nil : 380, maxWidth: .infinity, alignment: .leading)
  }

  @ViewBuilder
  private func buttons(_ event: LiteCalendarEvent, canAnswer: Bool) -> some View {
    let answer = { (answer: LiteEventAnswer) in
      isOpen = false
      onAnswer(event.id, answer)
    }
    #if os(iOS)
    if canAnswer {
      VStack(spacing: LiteTokens.Space.s2) {
        Button(content.join) { answer(.join) }.buttonStyle(.lite(.filled, fullWidth: true))
        Button(content.move) { answer(.suggestOther) }.buttonStyle(.lite(.plain, fullWidth: true))
      }
    }
    #else
    HStack(spacing: LiteTokens.Space.s2) {
      Button(content.close) { isOpen = false }.buttonStyle(.lite(.bordered)).keyboardShortcut(.cancelAction)
      Spacer()
      if canAnswer {
        Button(content.move) { answer(.suggestOther) }.buttonStyle(.lite(.bordered))
        Button(content.join) { answer(.join) }.buttonStyle(.lite).keyboardShortcut(.defaultAction)
      }
    }
    #endif
  }
}

extension View {
  /// Half of an iPhone screen, or a small sheet on the window.
  fileprivate func eventSheet<Content: View>(
    isPresented: Binding<Bool>,
    @ViewBuilder content: @escaping () -> Content
  ) -> some View {
    #if os(iOS)
    liteSheet(isPresented: isPresented, detents: [.medium], content: content)
    #else
    liteSheet(isPresented: isPresented, content: content)
    #endif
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

/// Buttons fill the width of an iPhone screen, not of a window.
#if os(iOS)
private let fillsWidth = true
#else
private let fillsWidth = false
#endif
