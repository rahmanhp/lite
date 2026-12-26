import LiteDS
import LiteDSComponents
import SwiftUI

/// Shows the components and blocks as an app has them. On iOS it opens the page named in the first argument and `gallery.sh` takes the
/// picture; on macOS it saves every page in Light and Dark to the folder in the first argument, then quits.
@main
struct GalleryApp: App {
  init() {
    LiteAppearance.apply()
  }

  #if os(iOS)
  var body: some Scene {
    WindowGroup {
      GalleryPage(name: CommandLine.arguments.dropFirst().first ?? "controls")
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background(LiteTokens.Color.bg)
        .liteTheme()
    }
  }
  #else
  @NSApplicationDelegateAdaptor(Photographer.self) private var photographer

  var body: some Scene {
    Settings { EmptyView() }
  }
  #endif
}

struct GalleryPage: View {
  static let names = [
    "controls", "input", "list", "chat-messages", "chat-work", "chat-questions", "chat-input", "chat-conversation", "chat-list",
    "navigation",
  ] + AgentPage.names + InputPage.names + DataPage.names + ChartPage.names + EffectPage.names + NavPage.names + BlockPage.names
  let name: String

  var body: some View {
    if name.hasPrefix("block-") {
      BlockPage(name: name)
    } else if name.hasPrefix("agent-") {
      AgentPage(name: name)
    } else if name.hasPrefix("nav-") {
      NavPage(name: name)
    } else if name.hasPrefix("input-") {
      InputPage(name: name)
    } else if ChartPage.names.contains(name) {
      ChartPage(name: name)
    } else if name.hasPrefix("effect-") {
      EffectPage(name: name)
    } else if DataPage.names.contains(name) {
      DataPage(name: name)
    } else {
      component
    }
  }

  @ViewBuilder
  private var component: some View {
    switch name {
    #if os(iOS)
    case "input": ScrollView { InputGallery() }
    #else
    case "input": InputGallery()
    #endif
    case "list": ListGallery()
    case "navigation": NavigationGallery()
    case "chat-messages": ChatMessagesGallery()
    case "chat-work": ChatWorkGallery()
    case "chat-questions": ChatQuestionsGallery()
    case "chat-input": ChatInputGallery()
    case "chat-conversation": ChatConversationGallery()
    case "chat-list": ChatListGallery()
    default: ControlsGallery()
    }
  }
}

#if os(macOS)
@MainActor
final class Photographer: NSObject, NSApplicationDelegate {
  func applicationDidFinishLaunching(_ notification: Notification) {
    NSApp.setActivationPolicy(.regular)
    NSApp.activate(ignoringOtherApps: true)
    let folder = URL(fileURLWithPath: CommandLine.arguments[1])
    Task {
      do {
        try await Task.sleep(nanoseconds: 1_000_000_000)
        print("Active: \(NSApp.isActive)")
        if CommandLine.arguments.dropFirst(2).first == "motion" {
          try await MotionCamera.film(to: folder, only: CommandLine.arguments.dropFirst(3).first)
          exit(0)
        }
        for dark in [false, true] {
          for name in GalleryPage.names {
            try await save(name, dark: dark, to: folder.appendingPathComponent("macos-\(name)-\(dark ? "dark" : "light").png"))
          }
        }
        exit(0)
      } catch {
        print(error)
        exit(1)
      }
    }
  }

  private func save(_ name: String, dark: Bool, to file: URL) async throws {
    let isBlock = name.hasPrefix("block-")
    let size = isBlock ? BlockPage.size(of: name) : CGSize(width: 520, height: 760)
    let window = NSWindow(contentRect: CGRect(origin: .zero, size: size), styleMask: [.titled], backing: .buffered, defer: false)
    window.isReleasedWhenClosed = false
    window.appearance = NSAppearance(named: dark ? .darkAqua : .aqua)
    let page = GalleryPage(name: name)
      .frame(width: size.width, height: size.height, alignment: .topLeading)
      .background(LiteTokens.Color.bg)
      .liteTheme()
    let host = NSHostingView(rootView: page)
    if isBlock, #available(macOS 14, *) { host.sceneBridgingOptions = .all }
    window.contentView = host
    window.makeKeyAndOrderFront(nil)
    defer { window.close() }
    try await Task.sleep(nanoseconds: 1_000_000_000)
    // A block is a whole window, so its picture has the title bar too.
    try picture(of: isBlock ? host.superview ?? host : host, to: file)
    if let alert = window.attachedSheet?.contentView {
      try picture(of: alert, to: file.deletingLastPathComponent().appendingPathComponent("alert-" + file.lastPathComponent))
    }
  }

  private func picture(of view: NSView, to file: URL) throws {
    guard let bitmap = view.bitmapImageRepForCachingDisplay(in: view.bounds) else { throw CocoaError(.fileWriteUnknown) }
    view.cacheDisplay(in: view.bounds, to: bitmap)
    guard let png = bitmap.representation(using: .png, properties: [:]) else { throw CocoaError(.fileWriteUnknown) }
    try png.write(to: file)
  }
}
#endif
