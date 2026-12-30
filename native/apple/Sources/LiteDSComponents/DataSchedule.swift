import LiteDS
import SwiftUI

/// Something planned.
public struct LiteCalendarEvent: Identifiable, Sendable, Hashable {
  public let id: String
  public var title: String
  public var start: Date
  public var end: Date
  public var isAllDay: Bool
  public var tone: LiteDataTone
  public var place: String?

  /// - Parameter end: without it, the event takes an hour, or the day of `start` when it takes the whole day.
  public init(
    id: String, title: String, start: Date, end: Date? = nil, isAllDay: Bool = false, tone: LiteDataTone = .blue, place: String? = nil
  ) {
    self.id = id
    self.title = title
    self.start = start
    self.end = end ?? (isAllDay ? start : start.addingTimeInterval(3600))
    self.isAllDay = isAllDay
    self.tone = tone
    self.place = place
  }

  func isOn(_ day: Date, _ calendar: Calendar) -> Bool {
    guard let next = calendar.date(byAdding: .day, value: 1, to: day) else { return false }
    return start < next && (end > day || start >= day || isAllDay && calendar.isDate(end, inSameDayAs: day))
  }

  /// In the hours of the week, not in the row above them.
  func isTimed(_ calendar: Calendar) -> Bool { !isAllDay && calendar.isDate(start, inSameDayAs: end) }
}

/// Meetings and plans in a month, a week or a list. People tap a day to see what is on it. The first day of the week, the hours
/// and the names follow the calendar and language in the environment.
public struct LiteEventCalendar: View {
  public enum Mode: Sendable, CaseIterable {
    case month, week, list
  }

  @Environment(\.calendar) private var calendar
  @Environment(\.locale) private var locale
  @Environment(\.liteDataLabels) private var labels
  @State private var mode: Mode
  @State private var day: Date
  @State private var width: CGFloat = 360
  let events: [LiteCalendarEvent]
  let today: Date
  let onOpen: ((LiteCalendarEvent) -> Void)?

  /// - Parameters:
  ///   - day: the day in view at the start.
  ///   - onOpen: gets the event people tap.
  public init(
    _ events: [LiteCalendarEvent], mode: Mode = .month, day: Date = Date(), today: Date = Date(),
    onOpen: ((LiteCalendarEvent) -> Void)? = nil
  ) {
    self.events = events.sorted { $0.start < $1.start }
    _mode = State(initialValue: mode)
    _day = State(initialValue: day)
    self.today = today
    self.onOpen = onOpen
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      HStack(spacing: 0) {
        Text(day.formatted(style.month(.wide).year())).font(.headline).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
        Spacer()
        Button(labels.today) { day = today }.buttonStyle(.borderless).tint(LiteTokens.Color.link).padding(.trailing, LiteTokens.Space.s1)
        ChatIconButton(labels.previous, systemImage: "chevron.left") { move(-1) }
        ChatIconButton(labels.next, systemImage: "chevron.right") { move(1) }
      }
      .padding(.leading, LiteTokens.Space.s4)
      .padding(.trailing, LiteTokens.Space.s1)
      .padding(.top, LiteTokens.Space.s1)
      Picker(labels.view, selection: $mode) {
        Text(labels.month).tag(Mode.month)
        Text(labels.week).tag(Mode.week)
        Text(labels.list).tag(Mode.list)
      }
      .litePicker(.segmented)
      .labelsHidden()
      .padding(.horizontal, LiteTokens.Space.s4)
      .padding(.vertical, LiteTokens.Space.s2)
      switch mode {
      case .month:
        month
        Line()
        dayEvents(calendar.startOfDay(for: day))
      case .week: week
      case .list: list
      }
    }
    .background(GeometryReader { box in Color.clear.onAppear { width = box.size.width }.onChange(of: box.size.width) { width = $0 } })
    .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
    .chatCard()
  }

  private var style: Date.FormatStyle { Date.FormatStyle(locale: locale, calendar: calendar, timeZone: calendar.timeZone) }

  private func on(_ date: Date) -> [LiteCalendarEvent] { events.filter { $0.isOn(date, calendar) } }

  private func move(_ by: Int) {
    day = calendar.date(byAdding: mode == .week ? .weekOfYear : .month, value: by, to: day) ?? day
  }

  private func days(from start: Date, _ count: Int) -> [Date] {
    (0..<count).compactMap { calendar.date(byAdding: .day, value: $0, to: start) }
  }

  // MARK: Month

  private var month: some View {
    let start = calendar.dateInterval(of: .month, for: day)?.start ?? day
    let first = calendar.dateInterval(of: .weekOfYear, for: start)?.start ?? start
    let count = calendar.range(of: .weekOfMonth, in: .month, for: day)?.count ?? 6
    // A wide calendar has room for the names of the events, a phone shows a dot for each.
    let isWide = width >= 560
    return VStack(spacing: 0) {
      HStack(spacing: 0) {
        ForEach(days(from: first, 7), id: \.self) { date in
          Text(date.formatted(style.weekday(.abbreviated))).small().lineLimit(1).frame(maxWidth: .infinity)
        }
      }
      .padding(.bottom, LiteTokens.Space.s1)
      .accessibilityHidden(true)
      ForEach(0..<count, id: \.self) { row in
        HStack(spacing: 0) {
          ForEach(days(from: calendar.date(byAdding: .day, value: row * 7, to: first) ?? first, 7), id: \.self) { date in
            monthDay(date, isWide: isWide)
          }
        }
      }
    }
    .padding(.horizontal, LiteTokens.Space.s2)
    .padding(.bottom, LiteTokens.Space.s2)
  }

  private func monthDay(_ date: Date, isWide: Bool) -> some View {
    let here = on(date)
    let isChosen = calendar.isDate(date, inSameDayAs: day)
    return Button { day = date } label: {
      VStack(spacing: 2) {
        number(date, isQuiet: !calendar.isDate(date, equalTo: day, toGranularity: .month))
        if isWide {
          ForEach(here.prefix(2)) { event in
            Text(event.title)
              .font(.caption2)
              .lineLimit(1)
              .foregroundStyle(event.tone.solid)
              .padding(.horizontal, 4)
              .frame(maxWidth: .infinity, alignment: .leading)
              .background(event.tone.soft, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.sm))
          }
          if here.count > 2 { Text("+\(here.count - 2)").font(.caption2).foregroundStyle(LiteTokens.Color.fgMuted) }
        } else {
          HStack(spacing: 3) { ForEach(here.prefix(3)) { Dot(color: $0.tone.solid, size: 5) } }.frame(height: 5)
        }
        Spacer(minLength: 0)
      }
      .padding(1)
      .frame(maxWidth: .infinity)
      .frame(height: isWide ? 80 : 46)
      .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .accessibilityLabel(
      [name(date), calendar.isDate(date, inSameDayAs: today) ? labels.today : nil, here.isEmpty ? nil : labels.events(here.count)]
        .compactMap { $0 }.joined(separator: ", ")
    )
    .accessibilityAddTraits(isChosen ? .isSelected : [])
  }

  private func name(_ date: Date) -> String { date.formatted(style.weekday(.wide).month(.wide).day()) }

  private func number(_ date: Date, isQuiet: Bool = false) -> some View {
    let isChosen = calendar.isDate(date, inSameDayAs: day)
    let isToday = calendar.isDate(date, inSameDayAs: today)
    return Text(date.formatted(style.day()))
      .font(.body.weight(isToday || isChosen ? .semibold : .regular))
      .lineLimit(1)
      .minimumScaleFactor(0.6)
      .foregroundStyle(
        isChosen ? LiteTokens.Color.primaryFg : isToday ? LiteTokens.Color.link : isQuiet ? LiteTokens.Color.fgSubtle : LiteTokens.Color.fg
      )
      .frame(width: 32, height: 32)
      .background(isChosen ? LiteTokens.Color.primary : .clear, in: Circle())
      .overlay { if isToday, !isChosen { Circle().strokeBorder(LiteTokens.Color.link) } }
  }

  // MARK: List

  @ViewBuilder
  private var list: some View {
    let month = calendar.dateInterval(of: .month, for: day)
    let count = calendar.range(of: .day, in: .month, for: day)?.count ?? 0
    let days = days(from: month?.start ?? day, count).filter { !on($0).isEmpty }
    if days.isEmpty {
      Text(labels.nothingPlanned).font(.body).foregroundStyle(LiteTokens.Color.fgMuted).frame(maxWidth: .infinity).padding(LiteTokens.Space.s8)
    }
    ForEach(days, id: \.self) { date in
      Line()
      dayEvents(date)
    }
  }

  private func dayEvents(_ date: Date) -> some View {
    let here = on(date)
    return VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
      Text(name(date))
        .font(ChatMetrics.caption.weight(.medium))
        .foregroundStyle(LiteTokens.Color.fgMuted)
        .accessibilityAddTraits(.isHeader)
      if here.isEmpty { Text(labels.nothingPlanned).font(.body).foregroundStyle(LiteTokens.Color.fgMuted).padding(.vertical, LiteTokens.Space.s2) }
      ForEach(here) { event in
        HStack(spacing: LiteTokens.Space.s3) {
          Capsule().fill(event.tone.solid).frame(width: 4)
          VStack(alignment: .leading, spacing: 2) {
            Text(event.title).font(.body.weight(.medium)).foregroundStyle(LiteTokens.Color.fg)
            Text([time(event), event.place].compactMap { $0 }.joined(separator: " · ")).small()
          }
          Spacer(minLength: 0)
        }
        .padding(.vertical, LiteTokens.Space.s1)
        .fixedSize(horizontal: false, vertical: true)
        .opens(onOpen.map { open in { open(event) } })
        .accessibilityElement(children: .combine)
      }
    }
    .padding(.horizontal, LiteTokens.Space.s4)
    .padding(.vertical, LiteTokens.Space.s3)
  }

  private func time(_ event: LiteCalendarEvent) -> String {
    if event.isAllDay { return labels.allDay }
    return "\(event.start.formatted(style.hour().minute())) – \(event.end.formatted(style.hour().minute()))"
  }

  // MARK: Week

  private static let gutter: CGFloat = 52
  private static let hour: CGFloat = 48

  @ViewBuilder
  private var week: some View {
    let days = days(from: calendar.dateInterval(of: .weekOfYear, for: day)?.start ?? day, 7)
    let here = events.filter { event in days.contains { event.isOn($0, calendar) } }
    let timed = here.filter { $0.isTimed(calendar) }
    HStack(spacing: 0) {
      ForEach(days, id: \.self) { date in
        Button { day = date } label: {
          VStack(spacing: 2) {
            Text(date.formatted(style.weekday(.abbreviated))).small().lineLimit(1)
            number(date)
          }
          .frame(maxWidth: .infinity)
          .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(name(date))
        .accessibilityAddTraits(calendar.isDate(date, inSameDayAs: day) ? .isSelected : [])
      }
    }
    .padding(.leading, Self.gutter)
    ForEach(here.filter { !$0.isTimed(calendar) }) { event in
      let from = days.firstIndex { event.isOn($0, calendar) } ?? 0
      let to = days.lastIndex { event.isOn($0, calendar) } ?? from
      GeometryReader { box in
        let column = (box.size.width - Self.gutter) / 7
        eventBox(event)
          .frame(width: column * CGFloat(to - from + 1) - 2, height: 20)
          .offset(x: Self.gutter + column * CGFloat(from) + 1)
      }
      .frame(height: 22)
    }
    Line().padding(.top, LiteTokens.Space.s1)
    ScrollViewReader { proxy in
      ScrollView {
        ZStack(alignment: .topLeading) {
          VStack(spacing: 0) {
            ForEach(0..<24, id: \.self) { hour in
              VStack(spacing: 0) {
                Line().opacity(hour == 0 ? 0 : 1)
                Text(hourName(hour))
                  .font(.caption2)
                  .foregroundStyle(LiteTokens.Color.fgMuted)
                  .lineLimit(1)
                  .frame(width: Self.gutter - 6, alignment: .trailing)
                  .frame(maxWidth: .infinity, alignment: .leading)
                  .padding(.top, 2)
                Spacer(minLength: 0)
              }
              .frame(height: Self.hour)
              .id(hour)
            }
          }
          .accessibilityHidden(true)
          GeometryReader { box in
            let column = (box.size.width - Self.gutter) / 7
            ForEach(0..<7, id: \.self) { i in
              Rectangle().fill(LiteTokens.Color.line).frame(width: LiteTokens.Border.default).offset(x: Self.gutter + column * CGFloat(i))
            }
            ForEach(days.indices, id: \.self) { i in
              ForEach(Self.lanes(timed.filter { calendar.isDate($0.start, inSameDayAs: days[i]) })) { lane in
                let start = lane.event.start.timeIntervalSince(days[i]) / 3600
                let hours = max(0.5, lane.event.end.timeIntervalSince(lane.event.start) / 3600)
                eventBox(lane.event)
                  .frame(width: column / CGFloat(lane.count) - 2, height: Self.hour * hours - 2)
                  .offset(x: Self.gutter + column * CGFloat(i) + column / CGFloat(lane.count) * CGFloat(lane.lane) + 1, y: Self.hour * start + 1)
              }
            }
          }
        }
        .frame(height: Self.hour * 24)
      }
      .frame(height: 320)
      .onAppear {
        // Starts just before the first event, not at midnight.
        let first = timed.map { calendar.component(.hour, from: $0.start) }.min() ?? 9
        proxy.scrollTo(max(0, first - 1), anchor: .top)
      }
    }
  }

  private func hourName(_ hour: Int) -> String {
    guard hour > 0, let date = calendar.date(bySettingHour: hour, minute: 0, second: 0, of: day) else { return "" }
    return date.formatted(style.hour())
  }

  private func eventBox(_ event: LiteCalendarEvent) -> some View {
    Text(event.title)
      .font(.caption2.weight(.medium))
      .foregroundStyle(event.tone.solid)
      .padding(.horizontal, 3)
      .padding(.vertical, 2)
      .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
      .background(event.tone.soft, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.sm))
      .clipped()
      .opens(onOpen.map { open in { open(event) } })
      .accessibilityElement(children: .ignore)
      .accessibilityLabel([event.title, name(event.start), time(event)].joined(separator: ", "))
      .accessibilityAddTraits(onOpen == nil ? [] : .isButton)
  }

  struct Lane: Identifiable {
    let event: LiteCalendarEvent
    let lane: Int
    let count: Int
    var id: String { event.id }
  }

  /// Puts events at the same time next to each other: each with its lane and how many lanes there are.
  static func lanes(_ events: [LiteCalendarEvent]) -> [Lane] {
    var placed: [Lane] = []
    var group: [(LiteCalendarEvent, Int)] = []
    var ends: [Date] = []
    func close() {
      placed += group.map { Lane(event: $0.0, lane: $0.1, count: ends.count) }
      group = []
      ends = []
    }
    for event in events.sorted(by: { $0.start < $1.start }) {
      if !ends.isEmpty, ends.allSatisfy({ $0 <= event.start }) { close() }
      if let free = ends.firstIndex(where: { $0 <= event.start }) {
        ends[free] = event.end
        group.append((event, free))
      } else {
        group.append((event, ends.count))
        ends.append(event.end)
      }
    }
    close()
    return placed
  }
}

/// One line of a ``LiteGantt``.
public struct LiteGanttTask: Identifiable, Sendable, Hashable {
  public let id: String
  public var name: String
  public var start: Date
  /// The last day, included.
  public var end: Date
  /// How much is done, from 0 to 1.
  public var progress: Double
  /// Ids of the tasks that have to be done first.
  public var after: [String]
  public var tone: LiteDataTone
  /// A moment, such as a launch.
  public var isMilestone: Bool

  public init(
    id: String, name: String, start: Date, end: Date, progress: Double = 0, after: [String] = [], tone: LiteDataTone = .blue,
    isMilestone: Bool = false
  ) {
    self.id = id
    self.name = name
    self.start = start
    self.end = end
    self.progress = progress
    self.after = after
    self.tone = tone
    self.isMilestone = isMilestone
  }

  /// The task some days later, and its end some more.
  func moved(by days: Int, end more: Int = 0, _ calendar: Calendar) -> LiteGanttTask {
    var task = self
    task.start = calendar.date(byAdding: .day, value: days, to: start) ?? start
    task.end = calendar.date(byAdding: .day, value: days + more, to: end) ?? end
    return task
  }
}

/// A plan with its tasks over time, and what has to be done before what.
public struct LiteGantt: View {
  /// How much time fits on the screen.
  public enum Zoom: Sendable, CaseIterable {
    case days, weeks, months

    var day: CGFloat {
      switch self {
      case .days: return 44
      case .weeks: return 18
      case .months: return 6
      }
    }
  }

  @Environment(\.calendar) private var calendar
  @Environment(\.locale) private var locale
  @Environment(\.liteDataLabels) private var labels
  @State private var zoom: Zoom
  @State private var scrolled: CGFloat = 0
  @State private var held: String?
  @State private var offset: CGFloat = 0
  let tasks: [LiteGanttTask]
  let today: Date
  let onChange: ((LiteGanttTask) -> Void)?

  private let row: CGFloat = 44
  private let head: CGFloat = 48

  /// - Parameter onChange: gets a task with its new days: people hold a bar and drag it, or use the actions in VoiceOver. Without
  ///   it, the plan can only be read.
  public init(_ tasks: [LiteGanttTask], zoom: Zoom = .weeks, today: Date = Date(), onChange: ((LiteGanttTask) -> Void)? = nil) {
    self.tasks = tasks
    _zoom = State(initialValue: zoom)
    self.today = today
    self.onChange = onChange
  }

  private var style: Date.FormatStyle { Date.FormatStyle(locale: locale, calendar: calendar, timeZone: calendar.timeZone) }

  private func days(_ from: Date, _ to: Date) -> Int {
    calendar.dateComponents([.day], from: calendar.startOfDay(for: from), to: calendar.startOfDay(for: to)).day ?? 0
  }

  private func add(_ days: Int, to date: Date) -> Date { calendar.date(byAdding: .day, value: days, to: date) ?? date }

  /// Whole weeks around the plan, and they stay when a bar moves inside them.
  private var first: Date {
    let start = tasks.map(\.start).min() ?? today
    return add(-7, to: calendar.dateInterval(of: .weekOfYear, for: start)?.start ?? start)
  }

  private var count: Int { days(first, tasks.map(\.end).max() ?? today) / 7 * 7 + 21 }

  public var body: some View {
    let first = first
    let count = count
    let height = head + row * CGFloat(tasks.count)
    VStack(spacing: 0) {
      Picker(labels.view, selection: $zoom) {
        Text(labels.days).tag(Zoom.days)
        Text(labels.weeks).tag(Zoom.weeks)
        Text(labels.months).tag(Zoom.months)
      }
      .litePicker(.segmented)
      .labelsHidden()
      .padding(LiteTokens.Space.s3)
      Line()
      HStack(alignment: .top, spacing: 0) {
        VStack(alignment: .leading, spacing: 0) {
          Color.clear.frame(height: head)
          ForEach(tasks) { task in
            Text(task.name)
              .font(ChatMetrics.caption)
              .foregroundStyle(LiteTokens.Color.fg)
              .lineLimit(2)
              .padding(.leading, LiteTokens.Space.s3)
              .padding(.trailing, LiteTokens.Space.s2)
              .frame(height: row)
          }
        }
        .frame(width: 124, alignment: .leading)
        .accessibilityHidden(true)
        Rectangle().fill(LiteTokens.Color.line).frame(width: LiteTokens.Border.default, height: height)
        ScrollViewReader { proxy in
          ScrollView(.horizontal, showsIndicators: false) {
            ZStack(alignment: .topLeading) {
              grid(first, count)
              heads(first, count)
              // The place to scroll to: just before the first task.
              Color.clear.frame(width: 1, height: 1).id("start")
                .padding(.leading, max(0, zoom.day * CGFloat(days(first, tasks.map(\.start).min() ?? today)) - 8))
              ForEach(tasks.indices, id: \.self) { i in bar(tasks[i], first).offset(y: head + row * CGFloat(i)) }
              let now = days(first, today)
              if now >= 0, now < count {
                Rectangle().fill(LiteTokens.Color.danger).frame(width: 2, height: height - head)
                  .offset(x: zoom.day * (CGFloat(now) + 0.5), y: head).allowsHitTesting(false).accessibilityHidden(true)
              }
            }
            .frame(width: zoom.day * CGFloat(count), height: height, alignment: .topLeading)
            .readsScroll(in: "gantt")
          }
          .coordinateSpace(name: "gantt")
          .onPreferenceChange(ScrolledBy.self) { scrolled = max(0, $0) }
          .onAppear { proxy.scrollTo("start", anchor: .leading) }
          .onChange(of: zoom) { _ in DispatchQueue.main.async { proxy.scrollTo("start", anchor: .leading) } }
        }
      }
      .accessibilityElement(children: .contain)
      .accessibilityLabel(labels.schedule)
    }
    .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
    .chatCard()
  }

  private func grid(_ first: Date, _ count: Int) -> some View {
    let step = zoom.day
    let dates = (0..<count).map { add($0, to: first) }
    return Canvas { context, size in
      let line = GraphicsContext.Shading.color(LiteTokens.Color.line)
      for (i, date) in dates.enumerated() {
        let x = CGFloat(i) * step
        if zoom != .months, calendar.isDateInWeekend(date) {
          context.fill(Path(CGRect(x: x, y: head, width: step, height: size.height - head)), with: .color(LiteTokens.Color.surface))
        }
        let isLine = zoom == .days || zoom == .weeks && i % 7 == 0 || zoom == .months && calendar.component(.day, from: date) == 1
        if isLine { context.fill(Path(CGRect(x: x, y: head, width: 1, height: size.height - head)), with: line) }
      }
      for i in 0...tasks.count { context.fill(Path(CGRect(x: 0, y: head + CGFloat(i) * row, width: size.width, height: 1)), with: line) }
      // From the end of a task to the start of the one that waits for it.
      for (to, task) in tasks.enumerated() {
        for id in task.after {
          guard let from = tasks.firstIndex(where: { $0.id == id }) else { continue }
          let start = CGPoint(x: CGFloat(days(first, tasks[from].end) + 1) * step, y: head + (CGFloat(from) + 0.5) * row)
          let end = CGPoint(x: CGFloat(days(first, task.start)) * step, y: head + (CGFloat(to) + 0.5) * row)
          var path = Path()
          path.move(to: start)
          if end.x - start.x >= 6 {
            path.addLine(to: CGPoint(x: start.x + 3, y: start.y))
            path.addLine(to: CGPoint(x: start.x + 3, y: end.y))
          } else {
            path.addLine(to: CGPoint(x: start.x + 6, y: start.y))
            path.addLine(to: CGPoint(x: start.x + 6, y: end.y - row / 2))
            path.addLine(to: CGPoint(x: end.x - 6, y: end.y - row / 2))
            path.addLine(to: CGPoint(x: end.x - 6, y: end.y))
          }
          path.addLine(to: end)
          context.stroke(path, with: .color(LiteTokens.Color.lineStrong), style: StrokeStyle(lineWidth: 1.5, lineJoin: .round))
        }
      }
    }
    .accessibilityHidden(true)
  }

  private func heads(_ first: Date, _ count: Int) -> some View {
    let step = zoom.day
    let room: CGFloat = zoom == .months ? 34 : 130
    return ZStack(alignment: .topLeading) {
      ForEach(0..<count, id: \.self) { i in
        let date = add(i, to: first)
        let next = min(count, i + (calendar.dateInterval(of: .month, for: date).map { days(date, $0.end) } ?? 30))
        // The first month may have only a few days in the plan: no name is better than half a name.
        if calendar.component(.day, from: date) == 1 || i == 0 && step * CGFloat(next) >= room {
          // The name stays in view until its month is over.
          Text(date.formatted(zoom == .months ? style.month(.abbreviated) : style.month(.wide).year()))
            .font(.caption.weight(.medium))
            .foregroundStyle(LiteTokens.Color.fg)
            .lineLimit(1)
            .padding(.leading, 6)
            .frame(width: min(room, step * CGFloat(next - i)), alignment: .leading)
            .clipped()
            .offset(x: max(step * CGFloat(i), min(scrolled, step * CGFloat(next) - room)), y: 5)
        }
        if zoom == .days || zoom == .weeks && i % 7 == 0 {
          Text(date.formatted(style.day()))
            .font(.caption2)
            .foregroundStyle(calendar.isDate(date, inSameDayAs: today) ? LiteTokens.Color.link : LiteTokens.Color.fgMuted)
            .fixedSize()
            .padding(.leading, 6)
            .offset(x: step * CGFloat(i), y: 26)
        }
      }
    }
    .accessibilityHidden(true)
  }

  private func bar(_ task: LiteGanttTask, _ first: Date) -> some View {
    let length = days(task.start, task.end) + 1
    let isHeld = held == task.id
    let shape = RoundedRectangle(cornerRadius: LiteTokens.Radius.sm)
    let steps = isHeld ? (offset / zoom.day).rounded() : 0
    let shown = Group {
      if task.isMilestone {
        RoundedRectangle(cornerRadius: 2).fill(task.tone.solid).frame(width: 13, height: 13).rotationEffect(.degrees(45)).frame(width: 20)
      } else {
        GeometryReader { box in
          Rectangle().fill(task.tone.solid).frame(width: box.size.width * min(1, max(0, task.progress)))
        }
        .background(task.tone.solid.opacity(0.3))
        .background(LiteTokens.Color.bg)
        .clipShape(shape)
        .frame(width: zoom.day * CGFloat(length), height: 24)
        .shadow(color: .black.opacity(isHeld ? 0.2 : 0), radius: 4, y: 1)
      }
    }
    .frame(height: row)
    .contentShape(Rectangle())
    .offset(x: zoom.day * (CGFloat(days(first, task.start)) + steps))
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(said(task))
    return Group {
      if let onChange {
        shown
          .gesture(drag(task)) {
            guard held == task.id else { return }
            held = nil
            offset = 0
          }
          .accessibilityAction(named: labels.dayEarlier) { onChange(task.moved(by: -1, calendar)) }
          .accessibilityAction(named: labels.dayLater) { onChange(task.moved(by: 1, calendar)) }
          .accessibilityAction(named: labels.endEarlier) { if length > 1 { onChange(task.moved(by: 0, end: -1, calendar)) } }
          .accessibilityAction(named: labels.endLater) { if !task.isMilestone { onChange(task.moved(by: 0, end: 1, calendar)) } }
      } else {
        shown
      }
    }
  }

  private func drag(_ task: LiteGanttTask) -> some Gesture {
    LongPressGesture(minimumDuration: 0.25)
      .sequenced(before: DragGesture(minimumDistance: 0, coordinateSpace: .global))
      .onChanged { value in
        guard case .second(true, let drag) = value else { return }
        held = task.id
        offset = drag?.translation.width ?? 0
      }
      .onEnded { _ in
        let by = Int((offset / zoom.day).rounded())
        held = nil
        offset = 0
        if by != 0 { onChange?(task.moved(by: by, calendar)) }
      }
  }

  private func said(_ task: LiteGanttTask) -> String {
    let day = style.month(.wide).day()
    let dates = days(task.start, task.end) == 0 ? task.start.formatted(day) : "\(task.start.formatted(day)) – \(task.end.formatted(day))"
    let before = tasks.filter { task.after.contains($0.id) }.map(\.name)
    return [
      task.name, dates, task.isMilestone ? nil : labels.percentDone(Int((task.progress * 100).rounded())),
      before.isEmpty ? nil : labels.afterTasks(before),
    ].compactMap { $0 }.joined(separator: ", ")
  }
}
