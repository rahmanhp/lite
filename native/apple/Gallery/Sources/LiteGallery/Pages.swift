import LiteDS
import LiteDSComponents
import SwiftUI

struct ControlsGallery: View {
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

struct InputGallery: View {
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

struct ListGallery: View {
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

struct NavigationGallery: View {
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
struct Presentations: View {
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
