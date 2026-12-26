#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// Something people do while a ``MotionScene`` is filmed. Places count from the top left corner of the page.
enum MotionAct {
  case click(at: Double, CGPoint)
  case drag(at: Double, CGPoint, CGPoint, seconds: Double)
  case press(at: Double, CGPoint, seconds: Double)
  case hover(at: Double, CGPoint, CGPoint, seconds: Double)
}

/// A page that moves, and when to take its pictures. `gallery.sh macos-motion` puts the pictures of one scene on one sheet.
struct MotionScene {
  let name: String
  var size = CGSize(width: 520, height: 760)
  /// The height of the page that goes on the sheet, from this place down.
  var top: CGFloat = 0
  var height: CGFloat?
  var frames = 12
  var every = 0.12
  /// Seconds before the first picture.
  var after = 0.0
  var acts: [MotionAct] = []
  let page: AnyView
}

/// Builds its content again at every one of these seconds, with the number of times so far.
private struct Steps<Content: View>: View {
  @State private var step = 0
  let times: [Double]
  @ViewBuilder let content: (Int) -> Content

  var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) { content(step) }
      .padding(LiteTokens.Space.s4)
      .task {
        var now = 0.0
        for time in times {
          try? await Task.sleep(nanoseconds: UInt64((time - now) * 1_000_000_000))
          now = time
          step += 1
        }
      }
  }
}

/// Keeps a value for a component that changes it.
private struct Holding<Value, Content: View>: View {
  @State var value: Value
  @ViewBuilder let content: (Binding<Value>) -> Content

  var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) { content($value) }.padding(LiteTokens.Space.s4)
  }
}

private struct Line: Identifiable {
  let id: Int
  let text: String
}

private func at(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x, y: y) }

private func scene<Page: View>(
  _ name: String, height: CGFloat, top: CGFloat = 0, frames: Int = 12, every: Double = 0.12, after: Double = 0, acts: [MotionAct] = [],
  @ViewBuilder _ page: () -> Page
) -> MotionScene {
  MotionScene(name: name, top: top, height: height, frames: frames, every: every, after: after, acts: acts, page: AnyView(page()))
}

private func gallery(
  _ page: String, _ name: String, height: CGFloat, top: CGFloat = 0, frames: Int = 12, every: Double = 0.12, after: Double = 0,
  acts: [MotionAct] = []
) -> MotionScene {
  scene(name, height: height, top: top, frames: frames, every: every, after: after, acts: acts) { GalleryPage(name: page) }
}

private func people(_ scores: [Double]) -> [LiteLeaderboardEntry] {
  zip(["Ayu", "Budi", "Citra"], scores).map { LiteLeaderboardEntry(LitePerson(id: $0, name: $0), score: $1) }.sorted { $0.score > $1.score }
}

@MainActor
let motionScenes: [MotionScene] = effects + chat + agents + navigation + inputs + data

// MARK: - Effects

@MainActor
private let effects: [MotionScene] = [
  scene("effect-text", height: 330, frames: 16, every: 0.15) {
    Steps(times: [0.8, 1.6]) { step in
      LiteTextReveal("Words that come in one after the other, once they are on the screen.").font(.title2.bold())
      LiteTextShimmer("Looking through 24 files", duration: 1.5).font(.headline)
      LiteGradientText("Build it once", isAnimated: true, duration: 2).font(.title.bold())
      LiteTextScramble(step < 2 ? "Unlocked in 3 seconds" : "Locked again").font(.title3.monospaced())
      LiteTextMorph(["Save", "Saving", "Saved"][step]).font(.title2.bold())
      LiteTypewriter(["design", "code"], letterDuration: 0.06, pause: 0.5).font(.title2)
    }
  },
  scene("effect-rows", height: 540, frames: 12, every: 0.25) {
    Steps(times: [2]) { step in
      let names = ["Northwind", "Acme", "Lumen", "Harbor", "Fieldnote"]
      LiteMarquee(duration: 4) { ForEach(names, id: \.self) { Text($0).padding(8).background(LiteTokens.Color.surface, in: Capsule()) } }
      LiteMarquee(duration: 4, isReversed: true) { ForEach(names, id: \.self) { Text($0).padding(8).background(LiteTokens.Color.surface, in: Capsule()) } }
      HStack {
        LiteBlurFade { Text("Up").font(.title) }
        LiteBlurFade(delay: 0.3, direction: .left) { Text("Left").font(.title) }
        LiteBlurFade(delay: 0.6, direction: .down) { Text("Down").font(.title) }
      }
      LiteAnimatedList((1...(step == 0 ? 3 : 4)).map { Line(id: $0, text: "Order \($0)") }, interval: 0.5) { line in
        Text(line.text).frame(maxWidth: .infinity, alignment: .leading).padding(8).background(LiteTokens.Color.surface)
      }
      LiteOrbitingCircles {
        LiteOrbitRing(radius: 0.42, duration: 4) { ForEach(["cloud", "bolt", "leaf"], id: \.self) { Image(systemName: $0).font(.title2) } }
        LiteOrbitRing(radius: 0.24, duration: 4, isReversed: true) { ForEach(["heart", "bell"], id: \.self) { Image(systemName: $0).font(.title2) } }
      } center: {
        Image(systemName: "sparkles")
      }
      .frame(width: 180, height: 180)
    }
  },
  scene("effect-beams", height: 330, frames: 12, every: 0.2) {
    VStack(spacing: 24) {
      LiteAnimatedBeam([
        LiteBeam(from: "a", to: "app", curve: 40, duration: 2), LiteBeam(from: "b", to: "app", duration: 2, delay: 0.5),
        LiteBeam(from: "app", to: "you", duration: 2, isReversed: true),
      ]) {
        HStack {
          VStack(spacing: 40) {
            Circle().fill(LiteTokens.Color.surface).frame(width: 40, height: 40).liteBeamEnd("a")
            Circle().fill(LiteTokens.Color.surface).frame(width: 40, height: 40).liteBeamEnd("b")
          }
          Spacer()
          Circle().fill(LiteTokens.Color.muted).frame(width: 40, height: 40).liteBeamEnd("app")
          Spacer()
          Circle().fill(LiteTokens.Color.surface).frame(width: 40, height: 40).liteBeamEnd("you")
        }
      }
      Text("Two lights, one behind the other").frame(maxWidth: .infinity, minHeight: 110)
        .liteBorderBeam(cornerRadius: 12, duration: 2, width: 3).liteBorderBeam(cornerRadius: 12, duration: 2, width: 3, offset: 0.5)
    }
    .padding()
  },
  scene("effect-backgrounds", height: 560, frames: 12, every: 0.25) {
    Steps(times: [0.4, 1.4]) { step in
      Color.clear.frame(height: 120).background { LiteDotPattern(shines: true) }
      Color.clear.frame(height: 120).background { LiteGridPattern(squares: [LiteGridSquare(column: 3, row: 1), LiteGridSquare(column: 5, row: 2)], pulses: true) }
      Color.clear.frame(height: 120).background { LiteParticles(speed: 4) }
      Color.clear.frame(height: 130).liteConfetti(trigger: step)
    }
  },
  gallery("effect-globe", "effect-globe", height: 520, frames: 8, every: 0.6),
  gallery(
    "effect-buttons", "effect-buttons", height: 500, frames: 16, every: 0.18,
    acts: [
      .hover(at: 0.3, at(30, 170), at(110, 180), seconds: 0.6), .hover(at: 1.1, at(60, 270), at(450, 300), seconds: 0.6),
      .hover(at: 1.9, at(60, 400), at(470, 460), seconds: 0.5), .hover(at: 2.5, at(470, 520), at(470, 560), seconds: 0.1),
    ]
  ),
]

// MARK: - AI chat and agents

@MainActor
private let chat: [MotionScene] = [
  scene("chat-work", height: 330, frames: 16, every: 0.15) {
    Steps(times: [1]) { step in
      LiteTypingIndicator()
      LiteReasoning(step == 0 ? .thinking : .done, seconds: 3) { Text("Compare the opening hours.") }
      LiteToolCall("Search files", status: step == 0 ? .running : .done, details: "3 files")
      LiteMessage("Which of them", status: step == 0 ? .writing : .done)
    }
  },
  // Twice as large on the sheet, to see the small arrow turn.
  MotionScene(
    name: "chat-chevron", size: CGSize(width: 170, height: 60), frames: 12, every: 0.05, acts: [.click(at: 0.15, at(60, 24))],
    page: AnyView(LiteReasoning(.done, seconds: 3) { Text("Hours") }.padding(12))
  ),
  gallery(
    "chat-work", "chat-work-open", height: 420, frames: 14, every: 0.1,
    acts: [.click(at: 0.2, at(80, 68)), .click(at: 0.8, at(470, 235))]
  ),
  scene("chat-conversation", height: 400, frames: 14, every: 0.12, acts: [.click(at: 1.2, at(260, 340))]) {
    Steps(times: [0.4]) { step in
      LiteConversation(
        [
          Line(id: 0, text: "Where should I go?"), Line(id: 1, text: String(repeating: "Kyoto is a good start for a first trip. ", count: 30)),
          Line(id: 2, text: "And then?"),
        ] + (step > 0 ? [Line(id: 4, text: "Three days in Nara?"), Line(id: 5, text: String(repeating: "Nara is close to it. ", count: 60))] : []),
        isQuestion: { $0.id % 2 == 0 }
      ) { LiteMessage($0.text, from: $0.id % 2 == 0 ? .user : .assistant) }
      .frame(height: 370)
    }
  },
]

@MainActor
private let agents: [MotionScene] = [
  scene("agent-tasks", height: 420, frames: 14, every: 0.12) {
    Steps(times: [0.5, 1]) { step in
      LiteTaskList([
        LiteTask(id: "1", title: "Read the brief", status: step == 0 ? .running : .done),
        LiteTask(id: "2", title: "Compare the prices", status: step == 0 ? .pending : step == 1 ? .running : .error, details: "Page 3 of 8"),
        LiteTask(id: "3", title: "Pick a hotel", status: step < 2 ? .pending : .waiting),
      ])
      LitePlan(
        "Move the shop", steps: (1...(step + 1)).map { LitePlanStep(id: "\($0)", title: "Step \($0)") }, summary: "About an hour.", onStart: {}, onEdit: {}
      )
    }
  },
  gallery("agent-queue", "agent-checkpoint", height: 220, frames: 12, every: 0.1, acts: [.click(at: 0.2, at(348, 35))]),
  scene("agent-queue-change", height: 200, frames: 10, every: 0.1) {
    Holding(value: [LiteQueueItem(id: "1", text: "One"), LiteQueueItem(id: "2", text: "Two"), LiteQueueItem(id: "3", text: "Three")]) { items in
      LiteQueue(items)
        .task {
          try? await Task.sleep(nanoseconds: 300_000_000)
          items.wrappedValue.removeFirst()
        }
    }
  },
  gallery("agent-runs", "agent-runs", height: 620, frames: 12, every: 0.12, acts: [.click(at: 0.3, at(470, 82))]),
  gallery("agent-panels", "agent-panels", height: 480, frames: 9, every: 0.1, acts: [.click(at: 0.2, at(120, 72))]),
  scene("agent-web", height: 420, frames: 12, every: 0.15) {
    Steps(times: [1.2]) { step in
      LiteWebPreview("Shop", page: .html("<h1>Shop</h1>"), address: "localhost:3000", status: step == 0 ? .loading : .ready).frame(height: 180)
      LiteTerminal([LiteTerminalEntry(id: "2", command: "swift build", output: "Building")], title: "~/shop")
    }
  },
  scene("agent-voice", height: 560, frames: 20, every: 0.15) {
    Steps(times: [0.6, 0.8, 1, 1.4, 1.8, 2, 2.2, 2.6]) { step in
      let level = [0, 0.2, 0.9, 0.4, 0, 0.5, 1, 0.3, 0][step]
      LiteVoiceInput(step < 1 ? .idle : step < 4 ? .listening : .processing, level: level, onStart: {}, onCancel: {}, onFinish: {})
      LiteVoiceOrb(step < 1 ? .idle : step < 4 ? .listening : step < 5 ? .thinking : step < 8 ? .speaking : .idle, level: level, size: .large, showsLabel: true)
    }
  },
  scene("agent-images", height: 420, frames: 14, every: 0.15) {
    Steps(times: [0.6, 1.2]) { step in
      LiteImageGeneration(
        [
          LiteGeneratedImage(id: "1", description: "A tree", status: .creating, progress: [0.1, 0.5, 0.9][step]),
          step < 2
            ? LiteGeneratedImage(id: "2", description: "A house", status: .creating)
            : LiteGeneratedImage(id: "2", description: "A house", image: Image(systemName: "house.fill")),
        ],
        prompt: "A quiet street"
      )
    }
  },
  gallery("agent-workflow", "agent-workflow", height: 520, frames: 8, every: 0.15),
]

// MARK: - Navigation, overlays, feedback

@MainActor
private let navigation: [MotionScene] = [
  gallery("nav-page", "nav-tree", height: 340, top: 120, frames: 14, every: 0.1, acts: [.click(at: 0.2, at(52, 182)), .click(at: 0.8, at(32, 154))]),
  gallery(
    "nav-small", "nav-dock", height: 150, frames: 12, every: 0.12,
    acts: [.hover(at: 0.2, at(45, 45), at(230, 45), seconds: 0.9), .hover(at: 1.2, at(300, 300), at(310, 310), seconds: 0.1)]
  ),
  gallery("nav-small", "nav-clock", height: 260, top: 480, frames: 10, every: 0.25, acts: [.click(at: 0.8, at(92, 668))]),
  scene("nav-progress", height: 180, frames: 12, every: 0.12) {
    Steps(times: [0.3, 0.8]) { step in
      LiteScrollProgress([0, 0.6, 0.02][step])
      LiteScrollToTop([0, 0.6, 0.02][step]) {}
    }
  },
  scene("nav-speed-dial", height: 330, frames: 16, every: 0.08, acts: [.click(at: 0.1, at(464, 284)), .click(at: 0.7, at(464, 284))]) {
    LiteSpeedDial(
      "Create", actions: [LiteAction("Folder", systemImage: "folder") {}, LiteAction("Photo", systemImage: "photo") {}, LiteAction("Note", systemImage: "note.text") {}]
    )
    .padding(28)
    .frame(width: 520, height: 330, alignment: .bottomTrailing)
  },
  scene("nav-action-bar", height: 260, frames: 16, every: 0.08) {
    Steps(times: [0.2, 0.6, 0.9]) { step in
      LiteActionBar(count: [0, 2, 3, 0][step], actions: [LiteAction("Archive", systemImage: "archivebox") {}]) {}
      LiteFloatingToolbar(
        selection: step == 1 || step == 2 ? CGRect(x: 60, y: 0, width: 100, height: 20) : nil,
        tools: [LiteTool("Bold", systemImage: "bold", isOn: true) {}]
      ) { Text("Select a few words in this text to see the tools.") }
        .padding(.top, 60)
    }
  },
  gallery("nav-actions", "nav-hold", height: 90, top: 375, frames: 20, every: 0.28, acts: [
    .press(at: 0.2, at(100, 414), seconds: 0.5), .press(at: 1, at(100, 414), seconds: 1.4),
  ]),
  gallery("nav-actions", "nav-swipe-to-confirm", height: 90, top: 570, frames: 20, every: 0.18, acts: [
    .drag(at: 0.2, at(42, 612), at(180, 612), seconds: 0.4), .drag(at: 1.3, at(42, 612), at(345, 612), seconds: 0.5),
  ]),
  gallery("nav-swipe", "nav-swipe-row", height: 240, frames: 14, every: 0.12, acts: [
    .drag(at: 0.2, at(300, 186), at(170, 186), seconds: 0.3), .drag(at: 1, at(300, 186), at(480, 186), seconds: 0.2),
  ]),
  gallery("nav-morph", "nav-morph", height: 760, frames: 16, every: 0.08, acts: [.click(at: 0.2, at(478, 180)), .click(at: 0.9, at(100, 330))]),
  gallery("nav-coachmark", "nav-coachmark", height: 330, frames: 10, every: 0.1, acts: [.click(at: 0.3, at(289, 203))]),
  gallery("nav-lightbox", "nav-lightbox", height: 600, frames: 12, every: 0.1, acts: [.click(at: 0.2, at(488, 282)), .click(at: 0.7, at(444, 32))]),
  gallery("nav-cropper", "nav-cropper", height: 420, frames: 10, every: 0.12, acts: [.drag(at: 0.2, at(260, 160), at(330, 200), seconds: 0.4)]),
]

// MARK: - Inputs

@MainActor
private let inputs: [MotionScene] = [
  scene("input-password", height: 230, frames: 10, every: 0.1) {
    Steps(times: [0.2, 0.6]) { step in
      LitePasswordInput(
        "Password", password: .constant(["a", "Kyoto2026", "Kyoto2026!"][step]),
        rules: [
          LitePasswordRule("At least 8 characters") { $0.count >= 8 }, LitePasswordRule("A number") { $0.contains(where: \.isNumber) },
          LitePasswordRule("A symbol") { $0.contains("!") },
        ]
      )
    }
  },
  scene("input-keypad", height: 330, frames: 16, every: 0.08) {
    Steps(times: [0.2, 0.4, 0.8]) { step in
      LiteKeypad(value: .constant(["48", "482", "4821", ""][step]), length: 4, isInvalid: step == 2)
    }
  },
  gallery("input-small", "input-rating", height: 160, frames: 8, every: 0.08, acts: [.click(at: 0.15, at(200, 40))]),
  gallery("input-lists", "input-tree", height: 130, frames: 14, every: 0.1, acts: [.click(at: 0.2, at(28, 117)), .click(at: 0.8, at(28, 34))]),
  gallery("input-lists", "input-poll", height: 230, top: 140, frames: 16, every: 0.1, acts: [.click(at: 0.2, at(120, 204)), .click(at: 0.5, at(56, 332))]),
  gallery("input-transfer", "input-transfer", height: 290, frames: 12, every: 0.1, acts: [.click(at: 0.2, at(40, 115)), .click(at: 0.5, at(264, 133))]),
]

// MARK: - Data and collaboration

@MainActor
private let data: [MotionScene] = [
  gallery("data-pictures", "data-carousel", height: 200, frames: 14, every: 0.1, acts: [.click(at: 0.2, at(490, 191))]),
  scene("data-numbers", height: 330, frames: 14, every: 0.08) {
    Steps(times: [0.3]) { step in
      LiteRollingNumber(step == 0 ? "12,480" : "13,951").font(.largeTitle.bold())
      LiteLeaderboard(people(step == 0 ? [1280, 1195, 1110] : [1280, 1195, 1420]), showsBars: true)
    }
  },
  gallery("data-deck", "data-deck", height: 420, frames: 16, every: 0.08, acts: [.click(at: 0.2, at(294, 370)), .click(at: 0.9, at(258, 370))]),
  gallery("data-deck", "data-deck-drag", height: 420, frames: 14, every: 0.1, acts: [
    .drag(at: 0.2, at(260, 150), at(320, 160), seconds: 0.2), .drag(at: 0.8, at(260, 150), at(80, 170), seconds: 0.2),
  ]),
  gallery("data-json", "data-json", height: 460, frames: 12, every: 0.1, acts: [.click(at: 0.2, at(54, 182))]),
  scene("data-sort", height: 220, frames: 16, every: 0.1, acts: [.drag(at: 0.2, at(40, 40), at(40, 160), seconds: 0.6)]) {
    Holding(value: ["Read", "Sketch", "Send"].map { LiteSortableItem(id: $0, title: $0) }) { LiteSortableList($0) }
  },
  gallery("data-kanban", "data-kanban", height: 420, frames: 6, every: 0.15),
  scene("collab-cursors", height: 330, frames: 12, every: 0.1) {
    Steps(times: [0.2, 0.6]) { step in
      LiteLiveCursors([LiteLiveCursor(id: "ayu", name: "Ayu", x: [0.1, 0.7, 0.3][step], y: [0.2, 0.3, 0.8][step])]) { LiteTokens.Color.surface.frame(height: 200) }
      Holding(value: [LiteReaction("👍", count: 4, isMine: true), LiteReaction("🎉", count: 2)]) { reactions in
        LiteReactionBar(reactions.wrappedValue) { reactions.wrappedValue = $0 }
          .task {
            try? await Task.sleep(nanoseconds: 400_000_000)
            withAnimation(LiteTokens.Spring.snappy) { reactions.wrappedValue.append(LiteReaction("👀", count: 1)) }
          }
      }
    }
  },
  MotionScene(name: "block-loading-page", size: CGSize(width: 520, height: 420), frames: 10, every: 0.25, page: AnyView(GalleryPage(name: "block-loading-page"))),
]

// MARK: - The camera

/// Films every scene: opens its page, does what people would do and puts the pictures on one sheet for each scene. The pictures
/// come from the window server, so they show what is on the screen in the middle of a move.
@MainActor
enum MotionCamera {
  private typealias WindowPicture = @convention(c) (CGRect, UInt32, UInt32, UInt32) -> Unmanaged<CGImage>?

  /// New SDKs hide this function in favor of ScreenCaptureKit, which asks people for permission. A window of the app itself needs none.
  private static let windowPicture: WindowPicture? = dlsym(UnsafeMutableRawPointer(bitPattern: -2), "CGWindowListCreateImage").map {
    unsafeBitCast($0, to: WindowPicture.self)
  }

  static func film(to folder: URL, only: String?) async throws {
    print("Reduce Motion on this Mac: \(NSWorkspace.shared.accessibilityDisplayShouldReduceMotion)")
    for scene in motionScenes where only.map({ scene.name.contains($0) }) ?? true {
      let sheet = try await film(scene)
      guard let png = sheet.representation(using: .png, properties: [:]) else { throw CocoaError(.fileWriteUnknown) }
      try png.write(to: folder.appendingPathComponent("motion-\(scene.name).png"))
    }
  }

  private static func film(_ scene: MotionScene) async throws -> NSBitmapImageRep {
    let window = NSWindow(contentRect: CGRect(origin: CGPoint(x: 80, y: 60), size: scene.size), styleMask: [.titled], backing: .buffered, defer: false)
    window.isReleasedWhenClosed = false
    window.acceptsMouseMovedEvents = true
    window.appearance = NSAppearance(named: .aqua)
    let page = scene.page
      .frame(width: scene.size.width, height: scene.size.height, alignment: .topLeading)
      .background(LiteTokens.Color.bg)
      .liteTheme()
      // Only here: an app moves less when people ask for it.
      .environment(\._accessibilityReduceMotion, false)
    window.contentView = NSHostingView(rootView: page)
    window.makeKeyAndOrderFront(nil)
    defer { window.close() }

    let start = Date()
    let acting = Task { for act in scene.acts { await perform(act, in: window, start: start, height: scene.size.height) } }
    var pictures: [(Double, CGImage)] = []
    for index in 0..<scene.frames {
      try await wait(until: scene.after + Double(index) * scene.every, from: start)
      let time = Date().timeIntervalSince(start)
      if let picture = windowPicture?(.null, 8, UInt32(window.windowNumber), 17)?.takeRetainedValue() { pictures.append((time, picture)) }
    }
    acting.cancel()
    guard !pictures.isEmpty else { throw CocoaError(.fileReadUnknown) }
    return sheet(pictures, scene)
  }

  private static func wait(until seconds: Double, from start: Date) async throws {
    let left = seconds - Date().timeIntervalSince(start)
    if left > 0 { try await Task.sleep(nanoseconds: UInt64(left * 1_000_000_000)) }
  }

  private static func perform(_ act: MotionAct, in window: NSWindow, start: Date, height: CGFloat) async {
    func send(_ type: NSEvent.EventType, _ point: CGPoint) {
      let place = CGPoint(x: point.x, y: height - point.y)
      if type == .mouseMoved, let screen = NSScreen.main {
        let onScreen = window.convertPoint(toScreen: place)
        CGWarpMouseCursorPosition(CGPoint(x: onScreen.x, y: screen.frame.height - onScreen.y))
      }
      let event = NSEvent.mouseEvent(
        with: type, location: place, modifierFlags: [], timestamp: ProcessInfo.processInfo.systemUptime, windowNumber: window.windowNumber,
        context: nil, eventNumber: 0, clickCount: 1, pressure: type == .leftMouseUp ? 0 : 1
      )
      if let event { NSApp.postEvent(event, atStart: false) }
    }
    func walk(_ type: NSEvent.EventType, _ from: CGPoint, _ to: CGPoint, _ seconds: Double) async {
      for step in 1...12 {
        let share = CGFloat(step) / 12
        send(type, CGPoint(x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share))
        try? await Task.sleep(nanoseconds: UInt64(seconds / 12 * 1_000_000_000))
      }
    }
    switch act {
    case .click(let time, let point):
      try? await wait(until: time, from: start)
      send(.leftMouseDown, point)
      try? await Task.sleep(nanoseconds: 30_000_000)
      send(.leftMouseUp, point)
    case .press(let time, let point, let seconds):
      try? await wait(until: time, from: start)
      send(.leftMouseDown, point)
      try? await Task.sleep(nanoseconds: UInt64(seconds * 1_000_000_000))
      send(.leftMouseUp, point)
    case .drag(let time, let from, let to, let seconds):
      try? await wait(until: time, from: start)
      send(.leftMouseDown, from)
      await walk(.leftMouseDragged, from, to, seconds)
      send(.leftMouseUp, to)
    case .hover(let time, let from, let to, let seconds):
      try? await wait(until: time, from: start)
      await walk(.mouseMoved, from, to, seconds)
    }
  }

  private static func sheet(_ pictures: [(Double, CGImage)], _ scene: MotionScene) -> NSBitmapImageRep {
    let columns = 4
    let crop = scene.height ?? scene.size.height
    let width: CGFloat = 340
    let scale = width / scene.size.width
    let cell = CGSize(width: width + 8, height: (crop * scale).rounded() + 20)
    let rows = (pictures.count + columns - 1) / columns
    let size = CGSize(width: cell.width * CGFloat(columns), height: cell.height * CGFloat(rows))
    let bitmap = NSBitmapImageRep(
      bitmapDataPlanes: nil, pixelsWide: Int(size.width), pixelsHigh: Int(size.height), bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true,
      isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0
    )!
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: bitmap)
    NSColor.lightGray.setFill()
    CGRect(origin: .zero, size: size).fill()
    for (index, (time, picture)) in pictures.enumerated() {
      let x = CGFloat(index % columns) * cell.width
      let y = size.height - CGFloat(index / columns + 1) * cell.height
      // The title bar is on top of the page.
      let unit = CGFloat(picture.width) / scene.size.width
      let bar = CGFloat(picture.height) - scene.size.height * unit
      let part = picture.cropping(to: CGRect(x: 0, y: bar + scene.top * unit, width: CGFloat(picture.width), height: crop * unit))
      if let part { NSImage(cgImage: part, size: .zero).draw(in: CGRect(x: x, y: y, width: width, height: cell.height - 20)) }
      NSAttributedString(string: "\(scene.name) \(Int(time * 1000)) ms", attributes: [.font: NSFont.systemFont(ofSize: 12), .foregroundColor: NSColor.black])
        .draw(at: CGPoint(x: x + 4, y: y + cell.height - 18))
    }
    NSGraphicsContext.restoreGraphicsState()
    return bitmap
  }
}
#endif
