import LiteDS
import LiteDSComponents
import SwiftUI

/// Hills under a sky, so the pictures need no file.
private func hills(_ sky: CGColor, _ ground: CGColor) -> CGImage {
  let context = CGContext(
    data: nil, width: 640, height: 400, bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpaceCreateDeviceRGB(),
    bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
  )!
  context.setFillColor(sky)
  context.fill(CGRect(x: 0, y: 0, width: 640, height: 400))
  context.setFillColor(ground)
  context.fillEllipse(in: CGRect(x: -130, y: -480, width: 640, height: 640))
  context.fillEllipse(in: CGRect(x: 190, y: -520, width: 640, height: 640))
  return context.makeImage()!
}

private let green = CGColor(red: 0.09, green: 0.64, blue: 0.29, alpha: 1)
private let dawn = hills(CGColor(red: 0.98, green: 0.75, blue: 0.14, alpha: 1), green)
private let noon = hills(CGColor(red: 0.15, green: 0.39, blue: 0.92, alpha: 1), green)
private let ayu = LitePerson(id: "1", name: "Ayu Pratama")

private let actions = [
  LiteAction("New note", systemImage: "square.and.pencil") {}, LiteAction("Upload a photo", systemImage: "photo") {},
  LiteAction("Record audio", systemImage: "mic") {},
]

struct NavPage: View {
  static let names = [
    "nav-page", "nav-small", "nav-actions", "nav-swipe", "nav-lightbox", "nav-coachmark", "nav-notifications", "nav-morph", "nav-cropper",
    "nav-filters",
  ]
  let name: String
  @State private var file: String? = "button"
  @State private var light = LiteThemeChoice.light
  @State private var system = LiteThemeChoice.system
  @State private var picture: Int? = 0
  @State private var step: Int? = 0
  @StateObject private var face = LiteImageCropperState(dawn)
  @StateObject private var cover = NavPage.zoomed()
  @State private var filter = LiteFilterGroup(
    id: "root",
    items: [
      .rule(LiteFilterRule(id: "1", field: "status", comparison: .is, value: "open")),
      .rule(LiteFilterRule(id: "2", field: "total", comparison: .more, value: "500")),
      .group(
        LiteFilterGroup(
          id: "3", matchesAll: false,
          items: [
            .rule(LiteFilterRule(id: "4", field: "name", comparison: .empty)),
            .rule(LiteFilterRule(id: "5", field: "due", comparison: .before, value: "2027-01-31")),
          ]
        )
      ),
    ]
  )

  private static func zoomed() -> LiteImageCropperState {
    let state = LiteImageCropperState(noon, aspect: 16 / 9)
    state.zoom(to: 2)
    return state
  }

  var body: some View {
    switch name {
    case "nav-lightbox":
      LiteLightbox(
        [
          LiteLightboxPicture(Image(decorative: dawn, scale: 1), description: "Hills at dawn", caption: "The first light of the day."),
          LiteLightboxPicture(Image(decorative: noon, scale: 1), description: "Hills at noon"),
        ],
        index: $picture
      )
      .frame(maxHeight: 600)
    case "nav-coachmark":
      VStack(alignment: .leading, spacing: LiteTokens.Space.s6) {
        Text("Projects").font(.title2.weight(.semibold))
        Button("New project") {}.buttonStyle(.lite(.filled)).liteCoachmarkTarget("new")
        Text("There are no projects yet.").foregroundStyle(LiteTokens.Color.fgMuted)
        Spacer()
      }
      .frame(maxWidth: .infinity, maxHeight: 420, alignment: .topLeading)
      .padding(LiteTokens.Space.s6)
      .liteCoachmark(
        step: $step,
        steps: [
          LiteCoachmarkStep(target: "new", title: "Start here", description: "A project holds your files, tasks and notes in one place."),
          LiteCoachmarkStep(target: "new", title: "Two", description: "Two"),
        ]
      )
    case "nav-morph": morph
    default:
      VStack(alignment: .leading, spacing: LiteTokens.Space.s6) { page }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(LiteTokens.Space.s4)
    }
  }

  private var morph: some View {
    VStack(alignment: .leading) {
      LiteMorphingDialog("Hills at dawn", details: "Dieng, Central Java", initiallyOpen: true) {
        Image(decorative: dawn, scale: 1).resizable().scaledToFill()
      } content: {
        Text("Leave before four in the morning to be up there for the first light. The path is easy, but it is cold.")
        Button("Save this place") {}.buttonStyle(.lite(.filled))
      }
      .frame(width: 240)
      LiteMorphingDialog("Hills at noon", details: "Dieng, Central Java") {
        Image(decorative: noon, scale: 1).resizable().scaledToFill()
      } content: {
        Text("Bring water.")
      }
      .frame(width: 240)
      Spacer()
    }
    .frame(maxWidth: .infinity, minHeight: 560, alignment: .topLeading)
    .padding(LiteTokens.Space.s4)
    .liteMorphingDialogs()
  }

  @ViewBuilder
  private var page: some View {
    switch name {
    case "nav-page":
      LitePageHeader(
        "Website redesign", description: "New pages for the launch in March, with one design for phones and computers.",
        meta: [("calendar", "Due 14 March"), ("person.2", "5 people")], onBack: {},
        status: { LiteStatusIndicator("On track", tone: .green) },
        actions: {
          Button("Share") {}.buttonStyle(.lite(.bordered))
          Button("New task") {}.buttonStyle(.lite(.filled))
        }
      )
      LiteTreeView(
        [
          LiteTreeItem(
            id: "src", label: "src",
            children: [
              LiteTreeItem(id: "app", label: "app", children: [LiteTreeItem(id: "page", label: "page.tsx")]),
              LiteTreeItem(
                id: "ui", label: "components", details: "2",
                children: [LiteTreeItem(id: "button", label: "button.tsx"), LiteTreeItem(id: "dialog", label: "dialog.tsx")]
              ),
            ]
          ), LiteTreeItem(id: "readme", label: "README.md"), LiteTreeItem(id: "old", label: "Archive", isEnabled: false),
        ],
        selection: $file, initiallyOpen: ["src", "ui"]
      )
    case "nav-small":
      LiteDock([
        LiteDockItem("Home", systemImage: "house", isActive: true) {}, LiteDockItem("Messages", systemImage: "message", badge: 3) {},
        LiteDockItem("Calendar", systemImage: "calendar") {}, LiteDockItem("Trash", systemImage: "trash", isSeparated: true) {},
      ])
      HStack(spacing: LiteTokens.Space.s4) {
        LiteStatusIndicator("Online", tone: .green, pulses: true)
        LiteStatusIndicator("Slow", tone: .amber)
        LiteStatusIndicator("Down", tone: .red)
        LiteStatusIndicator("Away", isSmall: true)
      }
      LiteUsageMeter(
        "Storage", used: 48, limit: 100, parts: [LiteUsagePart("Photos", 28), LiteUsagePart("Files", 14), LiteUsagePart("Mail", 6)],
        note: "Starts again on 1 January", format: { "\(Int($0)) GB" }
      )
      LiteUsageMeter("Messages", used: 870, limit: 1000)
      LiteUsageMeter("Seats", used: 6, limit: 5) { Button("Upgrade") {}.buttonStyle(.lite(.tinted)) }
      LiteCountdown(to: Date().addingTimeInterval(187_509.5))
      LiteCountdown(to: Date().addingTimeInterval(599.5), units: [.minutes, .seconds], isInline: true)
      LiteScrollProgress(0.4)
      HStack(spacing: LiteTokens.Space.s4) {
        LiteScrollToTop(0.4) {}
        LiteThemeToggle($light)
        LiteThemePicker($system).frame(width: 160)
      }
      LiteThemePicker($light, showsLabels: true)
    case "nav-actions":
      LiteSpeedDial("Create", initiallyOpen: true, actions: actions).frame(maxWidth: .infinity, alignment: .trailing)
      LiteSpeedDial("Create", side: .trailing, isSmall: true, initiallyOpen: true, actions: actions)
      LiteActionBar(
        count: 2,
        actions: [
          LiteAction("Archive", systemImage: "archivebox") {}, LiteAction("Download", systemImage: "arrow.down.to.line") {},
          LiteAction("Delete", systemImage: "trash", tone: .red) {},
        ]
      ) {}
      VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
        LiteHoldToConfirm("Hold to delete", systemImage: "trash") {}
        LiteHoldToConfirm("Hold to delete") {}.disabled(true)
      }
      LiteHoldToConfirm("Hold to publish", isDangerous: false) {}
      LiteSwipeToConfirm("Swipe to pay $24.00") { true }
      LiteSwipeToConfirm("Add a card first") { true }.disabled(true)
      LiteFloatingToolbar(
        selection: CGRect(x: 60, y: 0, width: 100, height: 20),
        tools: [
          LiteTool("Bold", systemImage: "bold", isOn: true) {}, LiteTool("Italic", systemImage: "italic", isOn: false) {},
          LiteTool("Add link", systemImage: "link", isSeparated: true) {},
        ]
      ) {
        Text("Select a few words in this text to see the tools.")
      }
      .padding(.top, 40)
    case "nav-swipe":
      VStack(spacing: 0) {
        swipe(.trailing)
        Divider()
        swipe(.leading)
        Divider()
        swipe(nil)
      }
    case "nav-notifications":
      LiteNotificationCenter([LiteNotification(id: "1", title: "A", time: "now", isUnread: true)], onSelect: { _ in }, onMarkAllRead: {})
      LiteNotificationList(
        [
          LiteNotification(
            id: "1", title: "Ayu Pratama left a comment", time: "5 min ago",
            description: "The new header looks great on phones. Can we make the logo a little smaller?", isUnread: true, person: ayu
          ),
          LiteNotification(
            id: "2", title: "Budi Santoso invited you to Mobile app", time: "1 hour ago", isUnread: true,
            person: LitePerson(id: "2", name: "Budi Santoso"), actions: [("Accept", {}), ("Decline", {})]
          ), LiteNotification(id: "3", title: "Citra Lestari finished Pricing page", time: "Yesterday"),
        ],
        onSelect: { _ in }, onMarkAllRead: {}
      ) {
        Button("See all") {}.buttonStyle(.lite(.plain))
      }
      .frame(maxWidth: 440)
      .frame(height: 440)
    case "nav-cropper":
      LiteImageCropper(face, isRound: true)
      LiteImageCropper(cover)
    default:
      LiteFilterBuilder(
        fields: [
          LiteFilterField(id: "name", label: "Name"),
          LiteFilterField(id: "status", label: "Status", type: .select, options: [("open", "Open"), ("done", "Done")]),
          LiteFilterField(id: "total", label: "Total", type: .number), LiteFilterField(id: "due", label: "Due date", type: .date),
        ],
        filter: $filter
      )
    }
  }

  private func swipe(_ edge: HorizontalEdge?) -> some View {
    LiteSwipeRow(
      leading: [LiteAction("Read", systemImage: "envelope.open", tone: .blue) {}],
      trailing: [LiteAction("Archive", systemImage: "archivebox") {}, LiteAction("Delete", systemImage: "trash", tone: .red) {}],
      initiallyOpen: edge
    ) {
      VStack(alignment: .leading, spacing: 2) {
        Text("Ayu Pratama").fontWeight(.medium)
        Text("The new header is ready to check").foregroundStyle(LiteTokens.Color.fgMuted)
      }
      .padding(LiteTokens.Space.s4)
    }
  }
}
