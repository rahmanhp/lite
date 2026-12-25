import LiteDS
import LiteDSComponents
import SwiftUI

private let ayu = LitePerson(id: "ayu", name: "Ayu Pratama", details: "Design")
private let budi = LitePerson(id: "budi", name: "Budi Santoso", details: "Engineering")
private let citra = LitePerson(id: "citra", name: "Citra Lestari", details: "Product")
private let dewi = LitePerson(id: "dewi", name: "Dewi Anggraini", details: "Engineering")
private let eko = LitePerson(id: "eko", name: "Eko Wijaya", details: "Support")

/// December 2026, or January 2027 for days after 31.
private func day(_ day: Int, _ hour: Int = 0, _ minute: Int = 0) -> Date {
  Calendar.current.date(from: DateComponents(year: 2026, month: 12, day: day, hour: hour, minute: minute)) ?? Date()
}

struct DataPage: View {
  static let names = [
    "data-timeline", "data-lists", "data-pictures", "data-table", "data-json", "data-media", "data-calendar", "data-week", "data-gantt",
    "data-kanban", "data-people", "data-files", "data-grid", "data-deck", "collab-comments", "collab-activity", "collab-cursors",
    "collab-versions",
  ]
  let name: String
  @State private var stock = [
    LiteGridRow(id: "1", cells: ["product": "Desk lamp", "stock": "24", "price": "39", "online": "true"]),
    LiteGridRow(id: "2", cells: ["product": "Oak shelf", "stock": "6", "price": "120", "online": "true"]),
    LiteGridRow(id: "3", cells: ["product": "Wool rug", "stock": "0", "price": "210", "online": "false"]),
  ]
  @StateObject private var song = LiteMedia(URL(fileURLWithPath: "/dev/null"), duration: 204)
  @StateObject private var film = LiteMedia(URL(fileURLWithPath: "/dev/null"), duration: 12)

  var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      switch name {
      case "data-lists": lists
      case "data-pictures": pictures
      case "data-table": table
      case "data-json": json
      case "data-media": media
      case "data-calendar": LiteEventCalendar(events, day: day(16), today: day(16), onOpen: { _ in })
      case "data-week": LiteEventCalendar(events, mode: .week, day: day(16), today: day(16), onOpen: { _ in })
      case "data-gantt": gantt
      case "data-kanban": kanban
      case "data-people": people
      case "data-files": filePages
      case "data-grid": grid
      case "data-deck": deck
      case "collab-comments": comments
      case "collab-activity": activity
      case "collab-cursors": cursors
      case "collab-versions": versions
      default: timeline
      }
    }
    .padding(LiteTokens.Space.s4)
  }

  @ViewBuilder
  private var timeline: some View {
    LiteTimeline([
      LiteTimelineItem("Order placed", time: "Mon 9:12", details: "We sent the receipt by email."),
      LiteTimelineItem("On its way", time: "Tue 8:05", details: "The driver is 4 stops away.", state: .current),
      LiteTimelineItem("Delivered", time: "Tue 14:00", state: .upcoming),
    ])
    LiteTimeline([
      LiteTimelineItem("Two people and an idea", time: "2021", details: "The first version was a spreadsheet.", systemImage: "sparkles"),
      LiteTimelineItem("First 1,000 customers", time: "2023", details: "The team grew to twelve.", systemImage: "heart.fill", tone: .green),
      LiteTimelineItem("New office in Bandung", time: "2025", systemImage: "building.2.fill", tone: .amber),
    ])
  }

  @ViewBuilder
  private var lists: some View {
    LiteSortableList(
      .constant([
        LiteSortableItem(id: "a", title: "Read the brief", details: "10 minutes"),
        LiteSortableItem(id: "b", title: "Sketch three ideas", details: "1 hour"),
        LiteSortableItem(id: "c", title: "Send the notes", isFixed: true),
      ])
    )
    LiteKeyValueList([
      LiteKeyValue("Order number", value: "10482", copy: "10482"), LiteKeyValue("Placed", value: "24 December 2026"),
      LiteKeyValue("Paid with", value: "Visa ending in 4242"), LiteKeyValue("Note for the driver"),
    ])
    LiteKeyValueList(
      [
        LiteKeyValue("Region", value: "Singapore"), LiteKeyValue("Memory", value: "16 GB"),
        LiteKeyValue("Address", value: "203.0.113.24", copy: "203.0.113.24"), LiteKeyValue("System", value: "Ubuntu 26.04"),
      ],
      layout: .grid
    )
  }

  @ViewBuilder
  private var pictures: some View {
    let places = [("Lake house", "Toba, 4 guests"), ("City loft", "Jakarta, 2 guests"), ("Rice field villa", "Ubud, 6 guests"), ("Beach cabin", "Lombok, 3 guests")]
    LiteCarousel("Places to stay", count: places.count, slideWidth: 240) { i in
      VStack(alignment: .leading, spacing: 4) {
        LiteTokens.Color.primarySubtle.frame(height: 110).clipShape(RoundedRectangle(cornerRadius: LiteTokens.Radius.md))
        Text(places[i].0).font(.headline)
        Text(places[i].1).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      .frame(maxWidth: .infinity, alignment: .leading)
    }
    LiteImageCompare {
      LinearGradient(colors: [LiteTokens.Primitive.amber300, LiteTokens.Primitive.green400], startPoint: .top, endPoint: .bottom)
    } after: {
      LinearGradient(colors: [LiteTokens.Primitive.blue900, LiteTokens.Primitive.neutral800], startPoint: .top, endPoint: .bottom)
    }
    .frame(height: 200)
    LiteRollingNumber("12,480").font(.largeTitle.bold())
  }

  private var table: some View {
    LiteComparisonTable(
      "Compare the plans",
      columns: [
        LiteComparisonColumn("Free", details: "$0"), LiteComparisonColumn("Team", details: "$12 a month", isFeatured: true, badge: "Popular"),
        LiteComparisonColumn("Company", details: "$28 a month"),
      ],
      groups: [
        LiteComparisonGroup(
          "Work",
          rows: [
            LiteComparisonRow("Projects", values: ["3", "No limit", "No limit"]),
            LiteComparisonRow("Storage", details: "For each person", values: ["2 GB", "100 GB", "1 TB"]),
            LiteComparisonRow("Guests", values: [false, true, true]),
          ]
        ),
        LiteComparisonGroup(
          "Safety",
          rows: [
            LiteComparisonRow("Two-step sign-in", values: [true, true, true]), LiteComparisonRow("Single sign-on", values: [false, false, true]),
          ]
        ),
      ]
    )
  }

  private var json: some View {
    LiteJSONViewer(
      #"{"id": 10482, "status": "paid", "gift": false, "note": null, "customer": {"name": "Ayu Pratama", "city": "Bandung", "tags": ["newsletter", "returning"]}, "items": [{"sku": "LAMP-01", "count": 2, "price": 39.50}, {"sku": "RUG-07", "count": 1, "price": 70}], "discounts": []}"#,
      title: "order.json"
    )
  }

  @ViewBuilder
  private var media: some View {
    let peaks = (0..<64).map { 0.25 + 0.7 * abs(sin(Double($0) * 0.55) * cos(Double($0) * 0.13)) }
    LiteAudioPlayer("A slow morning", details: "Lite sessions, part 4", media: song, peaks: peaks)
    LiteAudioPlayer("Voice message from Budi", media: song)
    LiteVideoPlayer("Slow colors", media: film)
  }

  private var events: [LiteCalendarEvent] {
    [
      LiteCalendarEvent(id: "standup", title: "Team standup", start: day(14, 9), end: day(14, 9, 30)),
      LiteCalendarEvent(id: "review", title: "Design review", start: day(16, 10), end: day(16, 11, 30), tone: .green, place: "Room 2"),
      LiteCalendarEvent(id: "call", title: "Call with the client", start: day(16, 11), end: day(16, 12), tone: .amber, place: "Online"),
      LiteCalendarEvent(id: "lunch", title: "Lunch with Citra", start: day(16, 13), end: day(16, 14), tone: .cyan),
      LiteCalendarEvent(id: "workshop", title: "Workshop", start: day(17), end: day(18), isAllDay: true, tone: .green, place: "Bandung"),
      LiteCalendarEvent(id: "dentist", title: "Dentist", start: day(18, 16), tone: .red),
      LiteCalendarEvent(id: "launch", title: "Launch day", start: day(22), isAllDay: true, tone: .red),
      LiteCalendarEvent(id: "holiday", title: "Holiday", start: day(24), end: day(27), isAllDay: true, tone: .amber),
    ]
  }

  private var gantt: some View {
    LiteGantt(
      [
        LiteGanttTask(id: "research", name: "Talk to customers", start: day(7), end: day(11), progress: 1, tone: .green),
        LiteGanttTask(id: "brief", name: "Write the brief", start: day(14), end: day(15), progress: 1, after: ["research"], tone: .green),
        LiteGanttTask(id: "design", name: "Design the pages", start: day(16), end: day(24), progress: 0.4, after: ["brief"]),
        LiteGanttTask(id: "build", name: "Build the site", start: day(21), end: day(39), progress: 0.1),
        LiteGanttTask(id: "test", name: "Test", start: day(42), end: day(46), after: ["design", "build"], tone: .amber),
        LiteGanttTask(id: "launch", name: "Launch", start: day(49), end: day(49), after: ["test"], tone: .red, isMilestone: true),
      ],
      today: day(16),
      onChange: { _ in }
    )
  }

  private var kanban: some View {
    LiteKanban(
      .constant([
        LiteKanbanColumn(
          id: "todo", title: "To do",
          cards: [
            LiteKanbanCard(id: "1", title: "Write the FAQ", label: "Content", tone: .cyan, person: eko, note: "18 Dec"),
            LiteKanbanCard(id: "2", title: "Choose photos for the home page", details: "Three of them, all wide.", label: "Design", tone: .blue, person: ayu),
          ]
        ),
        LiteKanbanColumn(
          id: "doing", title: "In progress", tone: .blue, limit: 1,
          cards: [
            LiteKanbanCard(id: "3", title: "New header", label: "Design", tone: .blue, person: ayu, note: "16 Dec"),
            LiteKanbanCard(id: "4", title: "Faster search", label: "Code", tone: .green, person: dewi, note: "17 Dec"),
          ]
        ),
        LiteKanbanColumn(id: "done", title: "Done", tone: .green),
      ]),
      onAdd: { _ in },
      onOpen: { _ in }
    )
  }

  @ViewBuilder
  private var people: some View {
    LiteOrgChart(
      LiteOrgPerson(
        LitePerson(id: "ratna", name: "Ratna Dewanti", details: "Chief executive"),
        reports: [LiteOrgPerson(citra, reports: [LiteOrgPerson(ayu)]), LiteOrgPerson(budi, reports: [LiteOrgPerson(dewi), LiteOrgPerson(eko)])]
      )
    )
    LiteLeaderboard(
      [
        LiteLeaderboardEntry(ayu, score: 1280, change: 2), LiteLeaderboardEntry(budi, score: 1195, change: -1),
        LiteLeaderboardEntry(citra, score: 1110, change: 0), LiteLeaderboardEntry(dewi, score: 1045, change: 1, isYou: true),
      ],
      unit: "pts",
      showsBars: true
    )
  }

  @ViewBuilder
  private var filePages: some View {
    let files = [
      LiteFile(id: "brand", name: "Brand", kind: .folder), LiteFile(id: "clients", name: "Clients", kind: .folder),
      LiteFile(id: "logo", name: "Logo.png", kind: .image, parent: "brand", size: 84_000),
      LiteFile(id: "plan", name: "Launch plan.txt", kind: .document, size: 18_400, changed: "Today"),
      LiteFile(id: "budget", name: "Budget 2027.pdf", kind: .pdf, size: 412_000, changed: "Yesterday"),
      LiteFile(id: "teaser", name: "Teaser.mp4", kind: .video, size: 48_600_000, changed: "12 Dec"),
    ]
    let actions = LiteFileActions(onRename: { _, _ in }, onDelete: { _ in }, onMove: { _, _ in }, onNewFolder: { _, _ in })
    LiteFileManager(files, actions: actions)
    LiteFileManager(files, title: "Shared", isGrid: true)
  }

  private var grid: some View {
    LiteEditableGrid(
      "Products",
      columns: [
        LiteGridColumn(id: "product", title: "Product", width: 130),
        LiteGridColumn(id: "stock", title: "In stock", width: 90, kind: .number) { (Int($0) ?? -1) < 0 ? "Stock can’t be below 0" : nil },
        LiteGridColumn(id: "price", title: "Price", width: 80, kind: .number, isReadOnly: true),
        LiteGridColumn(id: "online", title: "Online", width: 80, kind: .check),
      ],
      rows: $stock,
      onAddRow: {}
    )
  }

  private var deck: some View {
    LiteSwipeDeck([ayu, budi, citra, dewi], left: "Skip", right: "Save", onChoose: { _, _ in }, onUndo: { _ in }) { person in
      VStack(spacing: LiteTokens.Space.s2) {
        LiteTokens.Color.primarySubtle
        Text(person.name).font(.title3.weight(.semibold))
        Text(person.details ?? "").foregroundStyle(LiteTokens.Color.fgMuted).padding(.bottom, LiteTokens.Space.s4)
      }
    }
  }

  private var comments: some View {
    LiteCommentThread(
      [
        LiteComment(
          id: "1", author: ayu, text: "@Budi Santoso is this date safe? Testing ends on the 15th.", time: "2 hours ago",
          reactions: [LiteReaction("👀", count: 1)]
        ),
        LiteComment(
          id: "2", author: budi, text: "Yes, there are three free days after the tests.", time: "1 hour ago",
          reactions: [LiteReaction("👍", count: 2, isMine: true)]
        ),
        LiteComment(id: "3", author: dewi, text: "I can start the tests a day earlier if that helps.", time: "20 min ago", isEdited: true, isMine: true),
      ],
      me: dewi,
      quote: "We will launch on 18 January.",
      actions: LiteCommentActions(onReply: { _ in }, onEdit: { _, _ in }, onDelete: { _ in }, onReact: { _, _ in }, onResolve: { _ in })
    )
  }

  private var activity: some View {
    LiteActivityFeed(
      [
        LiteFeedItem(
          id: "1", person: ayu, action: "commented on", subject: "Launch plan", time: "9:41 AM", day: "Today", note: "Is this date safe?",
          systemImage: "text.bubble.fill", tone: .blue, isNew: true
        ),
        LiteFeedItem(
          id: "2", person: budi, action: "finished", subject: "Price page", time: "9:05 AM", day: "Today", systemImage: "checkmark", tone: .green
        ),
        LiteFeedItem(id: "3", person: citra, action: "added 3 files to", subject: "Brand", time: "5:12 PM", day: "Yesterday"),
        LiteFeedItem(id: "4", person: dewi, action: "joined the team", time: "11:30 AM", day: "Yesterday"),
      ],
      onOpen: { _ in }
    )
  }

  @ViewBuilder
  private var cursors: some View {
    LitePresenceBar(
      [LitePresence(dewi), LitePresence(ayu), LitePresence(budi), LitePresence(citra, isAway: true), LitePresence(eko)], onFollow: { _ in }
    )
    LiteReactionBar([LiteReaction("👍", count: 4, isMine: true), LiteReaction("🎉", count: 2)], onChange: { _ in })
    LiteLiveCursors([
      LiteLiveCursor(id: "ayu", name: "Ayu", x: 0.1, y: 0.2), LiteLiveCursor(id: "budi", name: "Budi", x: 0.4, y: 0.5, message: "Can we make this bigger?"),
    ]) {
      LiteTokens.Color.surface.frame(height: 220).clipShape(RoundedRectangle(cornerRadius: LiteTokens.Radius.lg))
    }
  }

  private var versions: some View {
    LiteVersionHistory(
      [
        LiteVersion(id: "6", time: "9:41 AM", day: "Today", authors: [ayu, budi], summary: "Changed the launch date"),
        LiteVersion(id: "5", time: "8:15 AM", day: "Today", authors: [ayu], summary: "Added a list of risks"),
        LiteVersion(id: "4", time: "5:30 PM", day: "Yesterday", authors: [citra], name: "Sent to the client"),
        LiteVersion(id: "2", time: "10:02 AM", day: "Monday", authors: [ayu], name: "First draft"),
      ],
      selection: .constant("5"),
      onRestore: { _ in }
    )
  }
}
