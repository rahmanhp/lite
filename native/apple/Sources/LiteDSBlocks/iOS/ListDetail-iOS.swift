#if os(iOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One row in the detail of ``LiteListDetailBlock``.
public struct LiteFact: Identifiable {
  public var name: String
  public var value: String
  public var id: String { name }

  public init(_ name: String, _ value: String) {
    self.name = name
    self.value = value
  }
}

/// One item of ``LiteListDetailBlock``; `facts` are the rows of its detail.
public struct LiteProject: Identifiable {
  public var id: String
  public var name: String
  public var systemImage: String
  public var facts: [LiteFact]

  public init(id: String, name: String, systemImage: String, facts: [LiteFact]) {
    self.id = id
    self.name = name
    self.systemImage = systemImage
    self.facts = facts
  }
}

/// The words of ``LiteListDetailBlock``. The defaults are an example: replace them with your own.
public struct LiteListDetailContent {
  public var title = "Projects"
  public var add = "New project"
  public var nothingOpen = "Choose a project to see it here."
  public var projects = [
    LiteProject(
      id: "website",
      name: "Website redesign",
      systemImage: "globe",
      facts: [
        LiteFact("Owner", "Ana Putri"),
        LiteFact("Due", "12 Jan"),
        LiteFact("Status", "In progress"),
        LiteFact("Tasks", "8 of 12"),
      ]
    ),
    LiteProject(
      id: "app",
      name: "Mobile app",
      systemImage: "iphone",
      facts: [
        LiteFact("Owner", "Budi Santoso"),
        LiteFact("Due", "3 Feb"),
        LiteFact("Status", "In progress"),
        LiteFact("Tasks", "5 of 20"),
      ]
    ),
    LiteProject(
      id: "brand",
      name: "Brand refresh",
      systemImage: "paintbrush",
      facts: [
        LiteFact("Owner", "Citra Lestari"),
        LiteFact("Due", "20 Feb"),
        LiteFact("Status", "Planned"),
        LiteFact("Tasks", "0 of 9"),
      ]
    ),
    LiteProject(
      id: "q3",
      name: "Q3 report",
      systemImage: "chart.bar",
      facts: [
        LiteFact("Owner", "Dewi Anggraini"),
        LiteFact("Due", "30 Sep"),
        LiteFact("Status", "Done"),
        LiteFact("Tasks", "6 of 6"),
      ]
    ),
  ]

  public init() {}
}

/// A list and its detail that follow the space: side by side on iPad, one after the other on iPhone and when the iPad app is
/// narrow beside another one. The open item stays open when the size changes.
public struct LiteListDetailBlock: View {
  @State private var openID: String?
  let content: LiteListDetailContent
  let onAdd: () -> Void

  /// - Parameter openID: the item that is open first.
  public init(openID: String? = nil, content: LiteListDetailContent = LiteListDetailContent(), onAdd: @escaping () -> Void) {
    _openID = State(initialValue: openID)
    self.content = content
    self.onAdd = onAdd
  }

  public var body: some View {
    NavigationSplitView {
      List(content.projects, selection: $openID) { project in
        NavigationLink(value: project.id) { Label(project.name, systemImage: project.systemImage) }
      }
      .liteList(.sidebar)
      .liteNavigationBar(content.title)
      .toolbar {
        ToolbarItem(placement: .primaryAction) {
          Button(action: onAdd) { Label(content.add, systemImage: "plus") }
        }
      }
    } detail: {
      // The stack keeps its title and bar apart from those of the list.
      NavigationStack {
        if let project = content.projects.first(where: { $0.id == openID }) {
          detail(project)
        } else {
          Text(content.nothingOpen).foregroundStyle(LiteTokens.Color.fgMuted)
        }
      }
    }
    .navigationSplitViewStyle(.balanced)
  }

  private func detail(_ project: LiteProject) -> some View {
    List {
      LiteSection {
        ForEach(project.facts) { LiteListRow($0.name, value: $0.value) }
      }
    }
    .liteList(.insetGrouped)
    .liteNavigationBar(project.name, largeTitle: false)
  }
}
#endif
