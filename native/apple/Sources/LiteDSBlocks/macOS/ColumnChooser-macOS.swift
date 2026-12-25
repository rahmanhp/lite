#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI

/// One column people can show or hide in ``LiteColumnChooserBlock``.
public struct LiteTableField: Identifiable, Hashable, Sendable {
  public var id: String
  public var title: String
  public var width: Double
  public var isNumber: Bool

  public init(id: String, title: String, width: Double = 120, isNumber: Bool = false) {
    self.id = id
    self.title = title
    self.width = width
    self.isNumber = isNumber
  }
}

/// The words of ``LiteColumnChooserBlock``. The defaults are an example: replace them with your own.
public struct LiteColumnChooserContent {
  public var title = "Projects"
  public var button = "Columns"
  public var hint = "Tick what you want to see and drag it into your order."
  public var shown: (_ count: Int, _ total: Int) -> String = { "\($0) of \($1) shown" }
  public var reset = "Reset"
  public var first = LiteTableField(id: "name", title: "Project", width: 168)
  public var fields = [
    LiteTableField(id: "owner", title: "Owner", width: 136),
    LiteTableField(id: "state", title: "State"),
    LiteTableField(id: "due", title: "Due", width: 88),
    LiteTableField(id: "budget", title: "Budget", width: 96, isNumber: true),
    LiteTableField(id: "updated", title: "Last Change"),
  ]
  public var start: Set<String> = ["owner", "state", "due"]
  public var rows: [[String: String]] = [
    [
      "name": "Website refresh", "owner": "Dina Kusuma", "state": "On track",
      "due": "16 Jan", "budget": "$18,000", "updated": "Today",
    ],
    [
      "name": "Spring campaign", "owner": "Bima Surya", "state": "At risk",
      "due": "2 Mar", "budget": "$9,500", "updated": "Yesterday",
    ],
    [
      "name": "New billing", "owner": "Nadia Lestari", "state": "On track",
      "due": "30 Mar", "budget": "$32,000", "updated": "Monday",
    ],
    ["name": "Help center", "owner": "Raka Putra", "state": "Paused", "due": "None", "budget": "$4,200", "updated": "3 Dec"],
  ]

  public init() {}
}

/// A table that shows only what people need: they pick the columns and put them in their own order.
public struct LiteColumnChooserBlock: View {
  @State private var order: [LiteTableField]
  @State private var shown: Set<String>
  @State private var isOpen = false
  let content: LiteColumnChooserContent
  let onColumnsChange: (_ fieldIDs: [String]) -> Void

  /// - Parameter onColumnsChange: gets the columns in view, in their order: keep them for next time.
  public init(
    content: LiteColumnChooserContent = LiteColumnChooserContent(),
    onColumnsChange: @escaping (_ fieldIDs: [String]) -> Void = { _ in }
  ) {
    self.content = content
    self.onColumnsChange = onColumnsChange
    _order = State(initialValue: content.fields)
    _shown = State(initialValue: content.start)
  }

  private var visible: [LiteTableField] { order.filter { shown.contains($0.id) } }

  public var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
        HStack {
          Text(content.title).font(.title2.weight(.semibold)).accessibilityAddTraits(.isHeader)
          Spacer()
          Button {
            isOpen = true
          } label: {
            Label("\(content.button) (\(visible.count + 1))", systemImage: "rectangle.split.3x1")
          }
          .buttonStyle(.lite(.bordered))
          .popover(isPresented: $isOpen, arrowEdge: .bottom) { chooser }
        }
        ScrollView(.horizontal) { table.padding(.bottom, LiteTokens.Space.s2) }
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s5)
      .frame(maxWidth: 960)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
    .onChange(of: visible) { onColumnsChange($0.map(\.id)) }
  }

  private var chooser: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      Text(content.hint).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
      List {
        ForEach(order) { field in
          HStack {
            Toggle(
              field.title,
              isOn: Binding(
                get: { shown.contains(field.id) },
                set: { isOn in
                  if isOn { shown.insert(field.id) } else { shown.remove(field.id) }
                }
              )
            )
            .toggleStyle(.liteCheckbox)
            Spacer()
            Image(systemName: "line.3.horizontal").foregroundStyle(LiteTokens.Color.fgSubtle).accessibilityHidden(true)
          }
        }
        .onMove { order.move(fromOffsets: $0, toOffset: $1) }
      }
      .listStyle(.plain)
      .frame(height: 168)
      HStack {
        Text(content.shown(visible.count + 1, order.count + 1)).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
        Spacer()
        Button(content.reset) {
          order = content.fields
          shown = content.start
        }
        .buttonStyle(.lite(.plain))
      }
    }
    .padding(LiteTokens.Space.s4)
    .frame(width: 300)
  }

  /// The system table can't change its columns while it is open before macOS 14, so the rows are drawn here.
  private var table: some View {
    let fields = [content.first] + visible
    return Grid(alignment: .leading, horizontalSpacing: 0, verticalSpacing: 0) {
      GridRow {
        ForEach(fields) { field in
          cell(field.title, field).font(.callout.weight(.medium)).foregroundStyle(LiteTokens.Color.fgMuted)
        }
      }
      .background(LiteTokens.Color.surface)
      ForEach(content.rows, id: \.self) { row in
        Divider().overlay(LiteTokens.Color.line)
        GridRow {
          ForEach(fields) { field in
            cell(row[field.id] ?? "", field)
              .fontWeight(field.id == content.first.id ? .medium : .regular)
              .foregroundStyle(field.id == content.first.id ? LiteTokens.Color.fg : LiteTokens.Color.fgMuted)
              .monospacedDigit()
              .accessibilityLabel("\(field.title): \(row[field.id] ?? "")")
          }
        }
      }
    }
    .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
    .outlined()
  }

  private func cell(_ text: String, _ field: LiteTableField) -> some View {
    Text(text)
      .lineLimit(1)
      .frame(width: field.width, alignment: field.isNumber ? .trailing : .leading)
      .padding(.horizontal, LiteTokens.Space.s3)
      .padding(.vertical, LiteTokens.Space.s2)
  }
}

extension View {
  /// A box with a thin border.
  fileprivate func outlined(_ color: Color = LiteTokens.Color.line) -> some View {
    overlay(
      RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
        .strokeBorder(color, lineWidth: LiteTokens.Border.default)
    )
  }
}
#endif
