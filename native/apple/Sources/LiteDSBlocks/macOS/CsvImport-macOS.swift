#if os(macOS)
import LiteDS
import LiteDSComponents
import SwiftUI
import UniformTypeIdentifiers

/// Someone from the file of ``LiteCsvImportBlock``.
public struct LiteImportedPerson: Equatable, Sendable {
  public var name: String
  public var email: String
  public var role: String

  public init(name: String, email: String, role: String) {
    self.name = name
    self.email = email
    self.role = role
  }
}

/// Where a column of the file goes, in ``LiteCsvImportBlock``.
public enum LiteImportField: CaseIterable, Sendable {
  case name, email, role
}

/// The words of ``LiteCsvImportBlock``. The defaults are an example: replace them with your own.
public struct LiteCsvImportContent {
  public var title = "Import People"
  public var steps = ["Choose", "Match", "Check"]
  public var drop = "Drop a CSV file here"
  public var hint = "The first row holds the column names."
  public var browse = "Choose File…"
  public var example = "Try an Example File"
  public var exampleName = "people.csv"
  public var exampleText = """
    Full name,E-mail,Job
    Ana Putri,ana@example.com,Designer
    Bima Surya,bima@example.com,Developer
    Dina Kusuma,dina.example.com,Developer
    """
  public var empty = "This file has no rows. Choose another one."
  public var unreadable = "This file could not be read. Choose another one."
  public var found: (_ rows: Int) -> String = { $0 == 1 ? "1 row" : "\($0) rows" }
  public var column = "Column in your file"
  public var sample = "First value"
  public var field = "Goes to"
  public var goesTo: (_ column: String) -> String = { "Where \($0) goes" }
  public var fields: [LiteImportField: String] = [.name: "Name", .email: "Email", .role: "Role"]
  public var skip = "Do not import"
  public var needEmail = "Match one column to Email, so everyone can be invited."
  public var ready: (_ count: Int) -> String = { $0 == 1 ? "1 person is ready" : "\($0) people are ready" }
  public var problems: (_ count: Int) -> String = { $0 == 1 ? "1 row needs a fix" : "\($0) rows need a fix" }
  public var problem: (_ row: Int, _ value: String) -> String = { "Row \($0): “\($1)” is not an email address." }
  public var skipped = "You can import the rest now and fix these later."
  public var back = "Back"
  public var next = "Continue"
  public var submit: (_ count: Int) -> String = { "Import \($0)" }
  public var success: (_ count: Int) -> String = { "Imported \($0)" }
  public var again = "Import Another File"

  public init() {}
}

/// Brings a CSV file in: choose it, match its columns to your fields, and see what is wrong before anything is saved.
public struct LiteCsvImportBlock: View {
  @State private var step = 0
  @State private var fileName = ""
  @State private var rows: [[String]] = []
  @State private var fields: [LiteImportField?] = []
  @State private var error: String?
  @State private var isChoosing = false
  @State private var isTargeted = false
  @State private var imported: Int?
  let csv: String?
  let content: LiteCsvImportContent
  let onImport: (_ people: [LiteImportedPerson]) -> Void

  /// - Parameters:
  ///   - csv: a file that is open first, as text.
  ///   - onImport: the rows with a full email address.
  public init(
    csv: String? = nil,
    content: LiteCsvImportContent = LiteCsvImportContent(),
    onImport: @escaping (_ people: [LiteImportedPerson]) -> Void
  ) {
    self.csv = csv
    self.content = content
    self.onImport = onImport
  }

  /// Rows of cells. Reads quoted cells ("Putri, Ana") and doubled quotes; for large files use a CSV library.
  static func cells(in text: String) -> [[String]] {
    var rows: [[String]] = [[]]
    var cell = ""
    var isQuoted = false
    var characters = Array(text.replacingOccurrences(of: "\r\n", with: "\n"))[...]
    func trimmed() -> String { cell.trimmingCharacters(in: .whitespaces) }
    while let character = characters.popFirst() {
      switch character {
      case "\"" where isQuoted && characters.first == "\"":
        cell.append("\"")
        characters.removeFirst()
      case "\"": isQuoted.toggle()
      case "," where !isQuoted, "\n" where !isQuoted:
        rows[rows.count - 1].append(trimmed())
        cell = ""
        if character == "\n" { rows.append([]) }
      default: cell.append(character)
      }
    }
    rows[rows.count - 1].append(trimmed())
    return rows.filter { $0.contains { !$0.isEmpty } }
  }

  /// The likely field of each column. A field takes one column, and people can change every one of them.
  static func guess(_ columns: [String]) -> [LiteImportField?] {
    var used: Set<LiteImportField> = []
    return columns.map { column in
      guard let field = likelyField(column), used.insert(field).inserted else { return nil }
      return field
    }
  }

  private static func likelyField(_ column: String) -> LiteImportField? {
    let column = column.lowercased()
    if column.contains("mail") { return .email }
    if column.contains("name") { return .name }
    return column.contains("role") || column.contains("job") || column.contains("title") ? .role : nil
  }

  static func isEmail(_ text: String) -> Bool {
    text.wholeMatch(of: #/\S+@\S+\.\S+/#) != nil
  }

  private func value(_ field: LiteImportField, of row: [String]) -> String {
    guard let index = fields.firstIndex(of: field), index < row.count else { return "" }
    return row[index]
  }

  private var people: [[String]] { Array(rows.dropFirst()) }

  private var good: [LiteImportedPerson] {
    people
      .map { LiteImportedPerson(name: value(.name, of: $0), email: value(.email, of: $0), role: value(.role, of: $0)) }
      .filter { Self.isEmail($0.email) }
  }

  /// What can't be imported. The rows are numbered as in a spreadsheet, where the column names are row 1.
  private var bad: [String] {
    people.enumerated().compactMap { index, row in
      let email = value(.email, of: row)
      return Self.isEmail(email) ? nil : content.problem(index + 2, email)
    }
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s5) {
      progress
      switch step {
      case 0: choose
      case 1: match
      default: check
      }
    }
    .foregroundStyle(LiteTokens.Color.fg)
    .padding(LiteTokens.Space.s5)
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    .background(LiteTokens.Color.bg)
    .navigationTitle(content.title)
    .fileImporter(isPresented: $isChoosing, allowedContentTypes: [.commaSeparatedText]) { result in
      if let url = try? result.get() { open(url) }
    }
    .onAppear {
      if let csv, rows.isEmpty { read(csv, name: content.exampleName) }
    }
  }

  private var progress: some View {
    HStack(spacing: LiteTokens.Space.s2) {
      ForEach(Array(content.steps.enumerated()), id: \.offset) { index, name in
        let isDone = index < step || imported != nil
        if index > 0 { Rectangle().fill(LiteTokens.Color.line).frame(maxWidth: LiteTokens.Space.s10, maxHeight: 1) }
        Image(systemName: isDone ? "checkmark.circle.fill" : "\(index + 1).circle")
          .foregroundStyle(isDone || index == step ? LiteTokens.Color.link : LiteTokens.Color.fgMuted)
          .accessibilityHidden(true)
        Text(name)
          .fontWeight(index == step ? .semibold : .regular)
          .foregroundStyle(index == step ? LiteTokens.Color.fg : LiteTokens.Color.fgMuted)
          .accessibilityAddTraits(index == step ? .isSelected : [])
      }
    }
  }

  private var choose: some View {
    VStack(spacing: LiteTokens.Space.s3) {
      VStack(spacing: LiteTokens.Space.s2) {
        Image(systemName: "square.and.arrow.down")
          .font(.title)
          .foregroundStyle(LiteTokens.Color.fgMuted)
          .accessibilityHidden(true)
        Text(content.drop).font(.headline)
        Text(content.hint).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
        Button(content.browse) { isChoosing = true }.buttonStyle(.lite)
      }
      .frame(maxWidth: .infinity, maxHeight: .infinity)
      .background(isTargeted ? LiteTokens.Color.primarySubtle : LiteTokens.Color.surface, in: shape)
      .overlay {
        shape.strokeBorder(
          isTargeted ? LiteTokens.Color.primary : LiteTokens.Color.lineStrong,
          style: StrokeStyle(lineWidth: LiteTokens.Border.default, dash: [6, 4])
        )
      }
      .dropDestination(for: URL.self) { urls, _ in
        guard let url = urls.first else { return false }
        open(url)
        return true
      } isTargeted: {
        isTargeted = $0
      }
      if let error {
        Text(error).font(.callout).foregroundStyle(LiteTokens.Color.danger)
      }
      Button(content.example) { read(content.exampleText, name: content.exampleName) }.buttonStyle(.lite(.plain))
    }
  }

  private var shape: RoundedRectangle { RoundedRectangle(cornerRadius: LiteTokens.Radius.lg, style: .continuous) }

  @ViewBuilder
  private var match: some View {
    HStack(spacing: LiteTokens.Space.s2) {
      Image(systemName: "doc.text").foregroundStyle(LiteTokens.Color.fgMuted).accessibilityHidden(true)
      Text(fileName)
      Text(content.found(people.count)).foregroundStyle(LiteTokens.Color.fgMuted)
    }
    ScrollView {
      Grid(alignment: .leading, horizontalSpacing: LiteTokens.Space.s5, verticalSpacing: LiteTokens.Space.s3) {
        GridRow {
          Text(content.column)
          Text(content.sample)
          Text(content.field)
        }
        .font(.callout)
        .foregroundStyle(LiteTokens.Color.fgMuted)
        ForEach(Array(rows[0].enumerated()), id: \.offset) { index, column in
          Divider().overlay(LiteTokens.Color.line)
          GridRow {
            Text(column).fontWeight(.medium)
            Text(index < rows[1].count ? rows[1][index] : "").foregroundStyle(LiteTokens.Color.fgMuted).lineLimit(1)
            Picker(content.goesTo(column), selection: field(at: index)) {
              Text(content.skip).tag(LiteImportField?.none)
              ForEach(LiteImportField.allCases, id: \.self) { Text(content.fields[$0] ?? "").tag(LiteImportField?.some($0)) }
            }
            .labelsHidden()
            .litePicker(.menu)
            .frame(width: 150)
          }
        }
      }
      .frame(maxWidth: .infinity, alignment: .leading)
    }
    if !fields.contains(.email) {
      Text(content.needEmail).font(.callout).foregroundStyle(LiteTokens.Color.fgMuted)
    }
    HStack {
      Button(content.back, action: restart).buttonStyle(.lite(.bordered))
      Spacer()
      Button(content.next) { step = 2 }
        .buttonStyle(.lite)
        .keyboardShortcut(.defaultAction)
        .disabled(!fields.contains(.email))
    }
  }

  /// Picking a field here frees it in the column that had it.
  private func field(at index: Int) -> Binding<LiteImportField?> {
    Binding {
      fields[index]
    } set: { field in
      if let field, let other = fields.firstIndex(of: field) { fields[other] = nil }
      fields[index] = field
    }
  }

  @ViewBuilder
  private var check: some View {
    let good = self.good
    let bad = self.bad
    Label {
      Text(imported.map(content.success) ?? content.ready(good.count)).font(.headline)
    } icon: {
      Image(systemName: "checkmark.circle").foregroundStyle(LiteTokens.Color.success)
    }
    if !bad.isEmpty && imported == nil {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
        Label(content.problems(bad.count), systemImage: "exclamationmark.triangle")
          .font(.headline)
          .foregroundStyle(LiteTokens.Color.warning)
        ForEach(bad.prefix(5), id: \.self) { Text($0) }
        Text(content.skipped).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: .infinity, alignment: .leading)
      .background(LiteTokens.Color.warningSubtle, in: shape)
    }
    Spacer(minLength: 0)
    if imported != nil {
      Button(content.again, action: restart).buttonStyle(.lite(.bordered))
    } else {
      HStack {
        Button(content.back) { step = 1 }.buttonStyle(.lite(.bordered))
        Spacer()
        Button(content.submit(good.count)) {
          onImport(good)
          imported = good.count
        }
        .buttonStyle(.lite)
        .keyboardShortcut(.defaultAction)
        .disabled(good.isEmpty)
      }
    }
  }

  private func open(_ url: URL) {
    let isScoped = url.startAccessingSecurityScopedResource()
    defer { if isScoped { url.stopAccessingSecurityScopedResource() } }
    if let text = try? String(contentsOf: url, encoding: .utf8) {
      read(text, name: url.lastPathComponent)
    } else {
      error = content.unreadable
    }
  }

  private func read(_ text: String, name: String) {
    let cells = Self.cells(in: text)
    guard cells.count > 1 else {
      error = content.empty
      return
    }
    error = nil
    fileName = name
    rows = cells
    fields = Self.guess(cells[0])
    step = 1
  }

  private func restart() {
    step = 0
    imported = nil
  }
}
#endif
