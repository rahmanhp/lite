import LiteDS
import SwiftUI
import XCTest

@testable import LiteDSComponents

/// Draws the components in Light and Dark to native/apple/.build/gallery, to look at. Fails when one can't be drawn.
@MainActor
final class GalleryTests: XCTestCase {
  func testControls() throws { try draw("controls", ControlsGallery()) }
  func testInput() throws { try draw("input", InputGallery()) }
  func testList() throws { try draw("list", ListGallery()) }
  func testPages() throws { try draw("navigation", NavigationGallery()) }

  private func draw(_ name: String, _ view: some View) throws {
    LiteAppearance.apply()
    for scheme in [ColorScheme.light, .dark] {
      let page = view
        .frame(width: size.width, height: size.height, alignment: .topLeading)
        .background(LiteTokens.Color.bg)
        .liteTheme()
        .environment(\.colorScheme, scheme)
        #if os(macOS)
        .environment(\.controlActiveState, .key)
        #endif
      let png = try XCTUnwrap(render(page, dark: scheme == .dark))
      let folder = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent()
        .deletingLastPathComponent().appendingPathComponent(".build/gallery")
      try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
      try png.write(to: folder.appendingPathComponent("\(platform)-\(name)-\(scheme == .dark ? "dark" : "light").png"))
    }
  }

  #if os(macOS)
  private let platform = "macos"
  private let size = CGSize(width: 520, height: 760)

  private func render(_ view: some View, dark: Bool) -> Data? {
    let window = ActiveWindow(contentRect: CGRect(origin: .zero, size: size), styleMask: [.titled], backing: .buffered, defer: false)
    window.isReleasedWhenClosed = false
    window.appearance = NSAppearance(named: dark ? .darkAqua : .aqua)
    let host = NSHostingView(rootView: view)
    window.contentView = host
    window.makeKeyAndOrderFront(nil)
    defer { window.close() }
    RunLoop.main.run(until: Date().addingTimeInterval(1))
    guard let bitmap = host.bitmapImageRepForCachingDisplay(in: host.bounds) else { return nil }
    host.cacheDisplay(in: host.bounds, to: bitmap)
    return bitmap.representation(using: .png, properties: [:])
  }
  #else
  private let platform = "ios"
  private let size = CGSize(width: 393, height: 852)

  private func render(_ view: some View, dark: Bool) -> Data? {
    let window = UIWindow(frame: CGRect(origin: .zero, size: size))
    window.overrideUserInterfaceStyle = dark ? .dark : .light
    window.rootViewController = UIHostingController(rootView: view)
    window.isHidden = false
    defer { window.isHidden = true }
    window.layoutIfNeeded()
    RunLoop.main.run(until: Date().addingTimeInterval(1))
    return UIGraphicsImageRenderer(bounds: window.bounds).pngData { context in window.layer.render(in: context.cgContext) }
  }
  #endif
}

#if os(macOS)
/// A test has no active app, and controls lose their color in an inactive window.
private final class ActiveWindow: NSWindow {
  override var isKeyWindow: Bool { true }
  override var isMainWindow: Bool { true }
}
#endif

private struct ControlsGallery: View {
  var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      HStack {
        Button("Filled") {}.buttonStyle(.lite)
        Button("Tinted") {}.buttonStyle(.lite(.tinted))
        Button("Gray") {}.buttonStyle(.lite(.bordered))
        Button("Plain") {}.buttonStyle(.lite(.plain))
      }
      HStack {
        Button("Delete", role: .destructive) {}.buttonStyle(.lite)
        Button("Delete", role: .destructive) {}.buttonStyle(.lite(.tinted))
        Button("Off") {}.buttonStyle(.lite).disabled(true)
      }
      Button("Continue") {}.buttonStyle(.lite(.filled, fullWidth: true))
      HStack {
        ForEach(LiteButtonVariant.allCases, id: \.self) { variant in
          Button {} label: { Label("Add", systemImage: "plus") }.buttonStyle(.liteIcon(variant))
        }
        Menu("Share") { Button("Copy link") {} }.menuStyle(.lite)
      }
      Toggle("Notifications", isOn: .constant(true)).toggleStyle(.lite)
      Toggle("Bluetooth", isOn: .constant(false)).toggleStyle(.lite)
      HStack {
        Toggle("Bold", isOn: .constant(true)).toggleStyle(.liteButton)
        Toggle("Italic", isOn: .constant(false)).toggleStyle(.liteButton)
      }
      #if os(macOS)
      Toggle("Show hidden files", isOn: .constant(true)).toggleStyle(.liteCheckbox)
      Toggle("Show extensions", isOn: .constant(false)).toggleStyle(.liteCheckbox)
      Toggle("All", sources: [Binding.constant(true), .constant(false)], isOn: \.self).toggleStyle(.liteCheckbox)
      #endif
      Slider(value: .constant(0.6)) { Text("Volume") } minimumValueLabel: { Image(systemName: "speaker") } maximumValueLabel: {
        Image(systemName: "speaker.wave.3")
      }
      .liteSlider()
      ProgressView("Uploading 3 photos", value: 0.6).progressViewStyle(.lite)
      HStack(spacing: LiteTokens.Space.s4) {
        ProgressView().progressViewStyle(.lite)
        LiteBadge(3)
        LiteBadge(120)
        LiteBadge("New")
        LiteBadge(12, tone: .neutral)
      }
      DisclosureGroup("Advanced options", isExpanded: .constant(true)) { Text("Use hardware acceleration") }
        .disclosureGroupStyle(.lite)
    }
    .padding(LiteTokens.Space.s4)
  }
}

private struct InputGallery: View {
  var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      TextField("Email", text: .constant(""), prompt: Text(verbatim: "name@example.com")).liteTextField()
      TextField("Email", text: .constant("name@")).liteTextField(isInvalid: true)
      SecureField("Password", text: .constant("secret")).liteTextField()
      TextField("Off", text: .constant("Fixed")).liteTextField().disabled(true)
      LiteSearchField(text: .constant(""), prompt: "Search")
      LiteSearchField(text: .constant("Notes"), prompt: "Search")
      Picker("Range", selection: .constant(0)) { ForEach(0..<3) { Text(["Day", "Week", "Month"][$0]).tag($0) } }.litePicker(.segmented)
      Picker("Language", selection: .constant(0)) { Text("English").tag(0) }.litePicker()
      #if os(macOS)
      Picker("Appearance", selection: .constant(1)) { ForEach(0..<3) { Text(["Automatic", "Light", "Dark"][$0]).tag($0) } }
        .litePicker(.radioGroup)
      Picker("Side", selection: .constant(1)) { ForEach(0..<2) { Text(["Left", "Right"][$0]).tag($0) } }
        .litePicker(.horizontalRadioGroup)
      #endif
      Stepper("Guests: 2", value: .constant(2)).liteStepper()
      LiteStepperField("Size", value: .constant(12), in: 8...72)
      DatePicker("Starts", selection: .constant(day)).liteDatePicker()
      DatePicker("Starts", selection: .constant(day), displayedComponents: .date).liteDatePicker(.graphical)
    }
    .padding(LiteTokens.Space.s4)
  }

  private var day: Date { Date(timeIntervalSince1970: 1_796_719_260) }
}

private struct ListGallery: View {
  var body: some View {
    List {
      LiteSection("Appearance", footer: "Dark mode follows your system unless you pick one.") {
        LiteListRow("About", systemImage: "info")
        LiteListRow("Language", value: "English", systemImage: "textformat")
        Toggle(isOn: .constant(true)) { LiteListRow("Dark mode", systemImage: "moon") }.toggleStyle(.lite)
        Text("Inbox").badge(3)
      }
      LiteSection { Button("Sign out", role: .destructive) {} }
    }
    #if os(iOS)
    .liteList(.insetGrouped)
    #else
    .liteList(.plain)
    #endif
  }
}

private struct NavigationGallery: View {
  #if os(iOS)
  var body: some View {
    TabView {
      NavigationStack {
        List { LiteSection { LiteListRow("Meeting notes", value: "Today") } }
          .liteList(.insetGrouped)
          .liteNavigationBar("Notes")
          .toolbar { Button {} label: { Label("New", systemImage: "square.and.pencil") } }
          .liteSearchable(text: .constant(""), prompt: "Search notes")
      }
      .liteTabBarBackground()
      .tabItem { Label("Notes", systemImage: "note.text") }
      .badge(3)
      Text("Profile").tabItem { Label("Profile", systemImage: "person") }
    }
    .liteTabView()
  }
  #else
  private struct File: Identifiable {
    let id: String
    let size: String
  }

  private let files = [File(id: "Overview", size: "2 KB"), File(id: "Launch plan", size: "14 KB"), File(id: "Brief", size: "1 MB")]

  var body: some View {
    VStack {
      List(selection: .constant("Inbox" as String?)) {
        Section("Favorites") {
          Label("Inbox", systemImage: "tray").tag("Inbox").badge(12)
          Label("Sent", systemImage: "paperplane").tag("Sent")
        }
      }
      .liteList(.sidebar)
      Table(files, selection: .constant("Launch plan" as String?)) {
        TableColumn("Name", value: \.id)
        TableColumn("Size", value: \.size)
      }
      .liteTable(alternatingRows: true)
      TabView {
        Text("General").tabItem { Text("General") }
        Text("Accounts").tabItem { Text("Accounts") }
      }
      .liteTabView()
    }
  }
  #endif
}

/// Never shown: presentations open in their own window, so this only proves that they compile as an app writes them.
private struct Presentations: View {
  @State private var isOpen = false

  var body: some View {
    Text("Note")
      .liteAlert("Delete note?", isPresented: $isOpen, message: "This can’t be undone.", action: "Delete", role: .destructive) {}
      .liteActionSheet("Share note", isPresented: $isOpen) { Button("Copy link") {} }
      .liteSheet(isPresented: $isOpen) { Text("New note") }
      .litePopover(isPresented: $isOpen) { Text("Format") }
      .liteContextMenu { Button("Copy") {} }
      .liteContextMenu { Button("Copy") {} } preview: { Text("Preview") }
    #if os(macOS)
      .liteToolbar()
    #endif
  }
}
