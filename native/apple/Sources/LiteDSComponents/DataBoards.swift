import LiteDS
import SwiftUI

/// One card of a ``LiteKanban``.
public struct LiteKanbanCard: Identifiable, Sendable {
  public let id: String
  public var title: String
  public var details: String?
  /// A short label on top, such as "Design", in the color of `tone`.
  public var label: String?
  public var tone: LiteDataTone
  public var person: LitePerson?
  /// Something small at the bottom, such as a date.
  public var note: String?

  public init(
    id: String, title: String, details: String? = nil, label: String? = nil, tone: LiteDataTone = .neutral, person: LitePerson? = nil,
    note: String? = nil
  ) {
    self.id = id
    self.title = title
    self.details = details
    self.label = label
    self.tone = tone
    self.person = person
    self.note = note
  }
}

/// A step of the work with its cards. More cards than the limit shows a warning, but people can still add them.
public struct LiteKanbanColumn: Identifiable, Sendable {
  public let id: String
  public var title: String
  public var tone: LiteDataTone
  public var limit: Int?
  public var cards: [LiteKanbanCard]

  public init(id: String, title: String, tone: LiteDataTone = .neutral, limit: Int? = nil, cards: [LiteKanbanCard] = []) {
    self.id = id
    self.title = title
    self.tone = tone
    self.limit = limit
    self.cards = cards
  }
}

/// Work in columns. People drag a card with the drag and drop of the system, or choose a column in its menu. A card moves only
/// when it is dropped: a line shows where.
public struct LiteKanban: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteDataLabels) private var labels
  @Environment(\.liteChatLabels) private var chat
  /// The card, or the end of the column, a card is held over.
  @State private var target: String?
  @Binding var columns: [LiteKanbanColumn]
  let columnWidth: CGFloat
  let onAdd: ((LiteKanbanColumn) -> Void)?
  let onOpen: ((LiteKanbanCard) -> Void)?

  /// - Parameters:
  ///   - columns: gets the new order after a move.
  ///   - onAdd: adds a button at the end of each column.
  ///   - onOpen: gets the card people tap.
  public init(
    _ columns: Binding<[LiteKanbanColumn]>, columnWidth: CGFloat = 272, onAdd: ((LiteKanbanColumn) -> Void)? = nil,
    onOpen: ((LiteKanbanCard) -> Void)? = nil
  ) {
    _columns = columns
    self.columnWidth = columnWidth
    self.onAdd = onAdd
    self.onOpen = onOpen
  }

  public var body: some View {
    ScrollView(.horizontal, showsIndicators: false) {
      HStack(alignment: .top, spacing: LiteTokens.Space.s3) {
        ForEach(columns) { column($0) }
      }
    }
  }

  private func column(_ column: LiteKanbanColumn) -> some View {
    let isOver = column.limit.map { column.cards.count > $0 } ?? false
    return VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
      HStack(spacing: LiteTokens.Space.s2) {
        Dot(color: column.tone.solid)
        Text(column.title).font(.headline).foregroundStyle(LiteTokens.Color.fg).lineLimit(1)
        Text(column.limit.map { "\(column.cards.count)/\($0)" } ?? "\(column.cards.count)")
          .font(ChatMetrics.caption.weight(isOver ? .semibold : .regular))
          .foregroundStyle(isOver ? LiteTokens.Color.danger : LiteTokens.Color.fgMuted)
          .accessibilityLabel(labels.cards(column.cards.count) + (isOver ? ", \(labels.overLimit)" : ""))
      }
      .padding(.horizontal, LiteTokens.Space.s2)
      .padding(.vertical, LiteTokens.Space.s1)
      .accessibilityElement(children: .combine)
      .accessibilityAddTraits(.isHeader)
      ForEach(Array(column.cards.enumerated()), id: \.element.id) { at, card in
        cardView(card, in: column, at: at)
          .padding(.top, target == card.id ? LiteTokens.Space.s2 : 0)
          .overlay(alignment: .top) { if target == card.id { dropLine } }
          .draggable(card.id) { KanbanCard(card: card, onOpen: nil).frame(width: columnWidth) }
          .dropDestination(for: String.self) { ids, _ in drop(ids, column.id, at) } isTargeted: { point(card.id, $0) }
      }
      VStack(spacing: LiteTokens.Space.s2) {
        if target == column.id { dropLine }
        if column.cards.isEmpty { Text(labels.noCards).small().padding(.vertical, LiteTokens.Space.s5) }
        if let onAdd {
          Button { onAdd(column) } label: { Label(labels.addCard(column.title), systemImage: "plus").lineLimit(1) }
            .buttonStyle(.borderless)
            .tint(LiteTokens.Color.link)
            .frame(minHeight: LiteTokens.Platform.sizeTarget)
        }
      }
      .frame(maxWidth: .infinity, minHeight: 28, alignment: .top)
      .contentShape(Rectangle())
      .dropDestination(for: String.self) { ids, _ in drop(ids, column.id, column.cards.count) } isTargeted: { point(column.id, $0) }
    }
    .padding(LiteTokens.Space.s2)
    .frame(width: columnWidth)
    .background(LiteTokens.Color.surface, in: RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
    .accessibilityElement(children: .contain)
    .accessibilityLabel(column.title)
  }

  private var dropLine: some View {
    Capsule().fill(LiteTokens.Color.link).frame(height: 2)
  }

  private func cardView(_ card: LiteKanbanCard, in column: LiteKanbanColumn, at: Int) -> some View {
    KanbanCard(card: card, onOpen: onOpen)
      .overlay(alignment: .topTrailing) {
        MoreMenu(label: chat.options(card.title)) {
          Section(labels.moveTo) {
            ForEach(columns.filter { $0.id != column.id }) { to in
              Button(to.title) { move(card.id, to: to.id, before: to.cards.count) }
            }
          }
          if at > 0 { Button { move(card.id, to: column.id, before: at - 1) } label: { Label(labels.moveUp, systemImage: "arrow.up") } }
          if at < column.cards.count - 1 {
            Button { move(card.id, to: column.id, before: at + 2) } label: { Label(labels.moveDown, systemImage: "arrow.down") }
          }
        }
        .padding(LiteTokens.Space.s1)
      }
  }

  private func point(_ id: String, _ isOver: Bool) {
    withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) {
      if isOver { target = id } else if target == id { target = nil }
    }
  }

  private func drop(_ ids: [String], _ column: String, _ at: Int) -> Bool {
    // Text from somewhere else is not a card.
    guard let id = ids.first, columns.contains(where: { $0.cards.contains { $0.id == id } }) else { return false }
    move(id, to: column, before: at)
    return true
  }

  private func move(_ id: String, to column: String, before at: Int) {
    guard let moved = Self.moved(columns, card: id, to: column, before: at) else { return }
    withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) {
      columns = moved
      target = nil
    }
    if let to = moved.first(where: { $0.id == column }), let place = to.cards.firstIndex(where: { $0.id == id }) {
      announce(labels.movedTo(to.cards[place].title, to.title, place + 1, to.cards.count))
    }
  }

  /// The columns with the card in front of the one that is at this place now.
  static func moved(_ columns: [LiteKanbanColumn], card id: String, to column: String, before at: Int) -> [LiteKanbanColumn]? {
    guard let from = columns.firstIndex(where: { $0.cards.contains { $0.id == id } }),
      let to = columns.firstIndex(where: { $0.id == column }), let place = columns[from].cards.firstIndex(where: { $0.id == id })
    else { return nil }
    var result = columns
    let card = result[from].cards.remove(at: place)
    let goal = from == to && place < at ? at - 1 : at
    result[to].cards.insert(card, at: min(max(0, goal), result[to].cards.count))
    return result
  }
}

private struct KanbanCard: View {
  let card: LiteKanbanCard
  let onOpen: ((LiteKanbanCard) -> Void)?

  var body: some View {
    VStack(alignment: .leading, spacing: 6) {
      if let label = card.label { Pill(text: label, color: card.tone.solid, background: card.tone.soft) }
      Text(card.title).font(.body.weight(.medium)).foregroundStyle(LiteTokens.Color.fg)
      if let details = card.details { Text(details).small().lineLimit(3) }
      if card.person != nil || card.note != nil {
        HStack(spacing: 6) {
          if let person = card.person {
            PersonMark(person: person, size: 24)
            Text(person.name).small().lineLimit(1)
          }
          if let note = card.note { Text(note).small().lineLimit(1) }
        }
      }
    }
    .padding(LiteTokens.Space.s3)
    // Room for the menu.
    .padding(.trailing, 28)
    .frame(maxWidth: .infinity, alignment: .leading)
    .background(LiteTokens.Color.bg, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
    .overlay(RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous).strokeBorder(LiteTokens.Color.line))
    .opens(onOpen.map { open in { open(card) } })
    .accessibilityElement(children: .combine)
  }
}

/// A file or a folder.
public struct LiteFile: Identifiable, Sendable {
  /// What it is, for its icon and color.
  public enum Kind: Sendable {
    case folder, document, pdf, image, video, audio, archive, code
  }

  public let id: String
  public var name: String
  public var kind: Kind
  /// The id of the folder it is in, or nil for the first level.
  public var parent: String?
  /// In bytes.
  public var size: Int64?
  /// As people read it: "Yesterday".
  public var changed: String?
  public var picture: Image?

  public init(
    id: String, name: String, kind: Kind, parent: String? = nil, size: Int64? = nil, changed: String? = nil, picture: Image? = nil
  ) {
    self.id = id
    self.name = name
    self.kind = kind
    self.parent = parent
    self.size = size
    self.changed = changed
    self.picture = picture
  }
}

/// What people can do in a ``LiteFileManager``. Leave out what they can't.
public struct LiteFileActions {
  public var onOpen: ((LiteFile) -> Void)?
  public var onRename: ((_ file: LiteFile, _ name: String) -> Void)?
  public var onDelete: ((LiteFile) -> Void)?
  public var onMove: ((_ file: LiteFile, _ parent: String?) -> Void)?
  public var onNewFolder: ((_ name: String, _ parent: String?) -> Void)?

  public init(
    onOpen: ((LiteFile) -> Void)? = nil, onRename: ((LiteFile, String) -> Void)? = nil, onDelete: ((LiteFile) -> Void)? = nil,
    onMove: ((LiteFile, String?) -> Void)? = nil, onNewFolder: ((String, String?) -> Void)? = nil
  ) {
    self.onOpen = onOpen
    self.onRename = onRename
    self.onDelete = onDelete
    self.onMove = onMove
    self.onNewFolder = onNewFolder
  }

  var hasMenu: Bool { onRename != nil || onDelete != nil || onMove != nil }
}

/// Folders and files: people look through them, search, and change them. It keeps no files itself, so change yours in the
/// actions.
public struct LiteFileManager: View {
  @Environment(\.liteDataLabels) private var labels
  @Environment(\.liteChatLabels) private var chat
  @State private var folder: String?
  @State private var query = ""
  @State private var isGrid: Bool
  @State private var name = ""
  /// The file whose name is being changed.
  @State private var renamed: LiteFile?
  @State private var isRenaming = false
  @State private var isMaking = false
  let files: [LiteFile]
  let title: String?
  let actions: LiteFileActions

  /// - Parameters:
  ///   - title: the name of the first level.
  ///   - isGrid: shows a grid at the start instead of a list.
  public init(_ files: [LiteFile], title: String? = nil, isGrid: Bool = false, actions: LiteFileActions = LiteFileActions()) {
    self.files = files
    self.title = title
    _isGrid = State(initialValue: isGrid)
    self.actions = actions
  }

  /// A folder that is gone sends people back to the first level.
  private var at: String? { files.contains { $0.id == folder } ? folder : nil }

  /// The folders above, from the first level down.
  static func path(_ files: [LiteFile], to id: String?) -> [LiteFile] {
    var path: [LiteFile] = []
    var id = id
    while path.count < files.count, let next = files.first(where: { $0.id == id }) {
      path.insert(next, at: 0)
      id = next.parent
    }
    return path
  }

  private var shown: [LiteFile] {
    let search = query.trimmingCharacters(in: .whitespaces)
    return files
      .filter { $0.parent == at && (search.isEmpty || $0.name.localizedCaseInsensitiveContains(search)) }
      .sorted {
        if ($0.kind == .folder) != ($1.kind == .folder) { return $0.kind == .folder }
        return $0.name.localizedStandardCompare($1.name) == .orderedAscending
      }
  }

  public var body: some View {
    VStack(spacing: 0) {
      header
      LiteSearchField(text: $query, prompt: labels.searchFolder)
        .padding(.horizontal, LiteTokens.Space.s4)
        .padding(.bottom, LiteTokens.Space.s3)
      Line()
      if shown.isEmpty {
        Text(query.isEmpty ? labels.emptyFolder : labels.nothingFound)
          .font(.body).foregroundStyle(LiteTokens.Color.fgMuted).frame(maxWidth: .infinity).padding(LiteTokens.Space.s8)
      }
      if isGrid { grid } else { list }
    }
    .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
    .chatCard()
    .alert(labels.rename, isPresented: $isRenaming, presenting: renamed) { file in
      TextField(labels.name, text: $name)
      Button(labels.cancel, role: .cancel) {}
      Button(labels.save) {
        if let name = written, name != file.name { actions.onRename?(file, name) }
      }
    }
    .alert(labels.newFolder, isPresented: $isMaking) {
      TextField(labels.name, text: $name)
      Button(labels.cancel, role: .cancel) {}
      Button(labels.save) { if let name = written { actions.onNewFolder?(name, at) } }
    }
  }

  private var written: String? {
    let text = name.trimmingCharacters(in: .whitespacesAndNewlines)
    return text.isEmpty ? nil : text
  }

  private var header: some View {
    let path = Self.path(files, to: at)
    return HStack(spacing: 0) {
      ScrollView(.horizontal, showsIndicators: false) {
        HStack(spacing: LiteTokens.Space.s1) {
          crumb(title ?? labels.allFiles, id: nil, isLast: path.isEmpty)
          ForEach(path) { step in
            Image(systemName: "chevron.right").font(.system(size: 10, weight: .semibold)).foregroundStyle(LiteTokens.Color.fgMuted).accessibilityHidden(true)
            crumb(step.name, id: step.id, isLast: step.id == path.last?.id)
          }
        }
      }
      if actions.onNewFolder != nil {
        ChatIconButton(labels.newFolder, systemImage: "folder.badge.plus") {
          name = ""
          isMaking = true
        }
      }
      ChatIconButton(isGrid ? labels.showAsList : labels.showAsGrid, systemImage: isGrid ? "list.bullet" : "square.grid.2x2") { isGrid.toggle() }
    }
    .padding(.leading, LiteTokens.Space.s4)
    .padding(.trailing, LiteTokens.Space.s1)
    .frame(minHeight: 44)
  }

  private func crumb(_ name: String, id: String?, isLast: Bool) -> some View {
    Button { open(folder: id) } label: {
      Text(name)
        .font(.body.weight(isLast ? .semibold : .regular))
        .foregroundStyle(isLast ? LiteTokens.Color.fg : LiteTokens.Color.fgMuted)
        .frame(minHeight: LiteTokens.Platform.sizeTarget)
        .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .disabled(isLast)
  }

  private var list: some View {
    ForEach(shown) { file in
      HStack(spacing: 0) {
        HStack(spacing: LiteTokens.Space.s3) {
          FileIcon(kind: file.kind, size: 22)
          VStack(alignment: .leading, spacing: 2) {
            Text(file.name).font(.body.weight(.medium)).foregroundStyle(LiteTokens.Color.fg)
            Text([size(of: file), file.changed].compactMap { $0 }.joined(separator: " · ")).small()
          }
          .lineLimit(1)
          Spacer(minLength: 0)
        }
        .padding(.vertical, LiteTokens.Space.s2)
        .opens { open(file) }
        .accessibilityElement(children: .combine)
        if actions.hasMenu { menu(file) }
      }
      .padding(.leading, LiteTokens.Space.s4)
      .padding(.trailing, LiteTokens.Space.s1)
    }
  }

  private var grid: some View {
    LazyVGrid(columns: [GridItem(.adaptive(minimum: 140), spacing: LiteTokens.Space.s3)], spacing: LiteTokens.Space.s3) {
      ForEach(shown) { file in
        VStack(spacing: 0) {
          ZStack {
            LiteTokens.Color.surface
            if let picture = file.picture { picture.resizable().scaledToFill() } else { FileIcon(kind: file.kind, size: 32) }
          }
          .frame(height: 80)
          .clipped()
          .opens { open(file) }
          .accessibilityLabel(file.name)
          HStack(spacing: 0) {
            Text(file.name).font(ChatMetrics.caption.weight(.medium)).foregroundStyle(LiteTokens.Color.fg).lineLimit(1).accessibilityHidden(true)
            Spacer(minLength: 0)
            if actions.hasMenu { menu(file) }
          }
          .padding(.leading, LiteTokens.Space.s3)
          .frame(minHeight: 44)
        }
        .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous))
        .overlay(RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous).strokeBorder(LiteTokens.Color.line))
      }
    }
    .padding(LiteTokens.Space.s3)
  }

  private func menu(_ file: LiteFile) -> some View {
    MoreMenu(label: chat.options(file.name)) {
      if actions.onRename != nil {
        Button {
          name = file.name
          renamed = file
          isRenaming = true
        } label: { Label(labels.rename, systemImage: "pencil") }
      }
      if let onMove = actions.onMove {
        Menu {
          if file.parent != nil { Button(title ?? labels.allFiles) { onMove(file, nil) } }
          // A folder can't go into itself or a folder inside it.
          ForEach(files.filter { to in to.kind == .folder && to.id != file.parent && !Self.path(files, to: to.id).contains { $0.id == file.id } }) { to in
            Button(to.name) { onMove(file, to.id) }
          }
        } label: { Label(labels.moveTo, systemImage: "folder") }
      }
      if let onDelete = actions.onDelete {
        Button(role: .destructive) { onDelete(file) } label: { Label(labels.delete, systemImage: "trash") }
      }
    }
  }

  private func open(_ file: LiteFile) {
    if file.kind == .folder { open(folder: file.id) } else { actions.onOpen?(file) }
  }

  private func open(folder id: String?) {
    folder = id
    query = ""
  }

  private func size(of file: LiteFile) -> String? {
    if file.kind == .folder { return labels.items(files.filter { $0.parent == file.id }.count) }
    return file.size.map { $0.formatted(.byteCount(style: .file)) }
  }
}

private struct FileIcon: View {
  let kind: LiteFile.Kind
  let size: CGFloat

  private var look: (name: String, color: Color) {
    switch kind {
    case .folder: return ("folder.fill", LiteTokens.Color.link)
    case .document: return ("doc.text", LiteTokens.Color.fgMuted)
    case .pdf: return ("doc.richtext", LiteTokens.Color.danger)
    case .image: return ("photo", LiteTokens.Color.success)
    case .video: return ("film", LiteTokens.Color.warning)
    case .audio: return ("music.note", LiteTokens.Color.info)
    case .archive: return ("doc.zipper", LiteTokens.Color.fgMuted)
    case .code: return ("chevron.left.forwardslash.chevron.right", LiteTokens.Color.fgMuted)
    }
  }

  var body: some View {
    Image(systemName: look.name).font(.system(size: size * 0.85)).foregroundStyle(look.color).frame(width: size * 1.2, height: size).accessibilityHidden(true)
  }
}

/// A column of a ``LiteEditableGrid``.
public struct LiteGridColumn: Identifiable, Sendable {
  public enum Kind: Sendable {
    case text, number
    /// The cells are "true" or "false".
    case check
  }

  /// The key of its cells in a ``LiteGridRow``.
  public let id: String
  public var title: String
  public var width: CGFloat
  public var kind: Kind
  public var isReadOnly: Bool
  /// Looks at what people wrote and says what is wrong, or gives nil when it is fine.
  public var check: (@Sendable (String) -> String?)?

  public init(
    id: String, title: String, width: CGFloat = 120, kind: Kind = .text, isReadOnly: Bool = false, check: (@Sendable (String) -> String?)? = nil
  ) {
    self.id = id
    self.title = title
    self.width = width
    self.kind = kind
    self.isReadOnly = isReadOnly
    self.check = check
  }
}

/// A row, with the text of each cell by the id of its column.
public struct LiteGridRow: Identifiable, Sendable, Hashable {
  public let id: String
  public var cells: [String: String]

  public init(id: String, cells: [String: String]) {
    self.id = id
    self.cells = cells
  }
}

/// A small sheet: people change the cells in place, and Return goes on to the next one. A value that is wrong stays in the cell
/// with a message, and does not reach your data.
public struct LiteEditableGrid: View {
  private struct Cell: Hashable {
    let row: String
    let column: String
  }

  @Environment(\.liteDataLabels) private var labels
  @FocusState private var focus: Cell?
  /// What people wrote and did not leave yet, or what is wrong.
  @State private var drafts: [Cell: String] = [:]
  @State private var problem: (cell: Cell, text: String)?
  @Binding var rows: [LiteGridRow]
  let label: String
  let columns: [LiteGridColumn]
  let onAddRow: (() -> Void)?
  #if os(macOS)
  private let height: CGFloat = 32
  #else
  private let height: CGFloat = 44
  #endif

  /// - Parameters:
  ///   - label: what is in it, for VoiceOver.
  ///   - rows: gets a new value when people leave the cell, and at once for a check.
  ///   - onAddRow: adds a button under the rows.
  public init(_ label: String, columns: [LiteGridColumn], rows: Binding<[LiteGridRow]>, onAddRow: (() -> Void)? = nil) {
    self.label = label
    self.columns = columns
    _rows = rows
    self.onAddRow = onAddRow
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      ScrollView(.horizontal, showsIndicators: false) {
        VStack(alignment: .leading, spacing: 0) {
          HStack(spacing: 0) {
            Color.clear.frame(width: 36)
            ForEach(columns) { column in
              Text(column.title)
                .font(.caption.weight(.medium))
                .foregroundStyle(LiteTokens.Color.fgMuted)
                .lineLimit(1)
                .padding(.horizontal, LiteTokens.Space.s3)
                .frame(width: column.width, alignment: column.kind == .number ? .trailing : .leading)
                .accessibilityAddTraits(.isHeader)
            }
          }
          .frame(height: 36)
          .background(LiteTokens.Color.surface)
          ForEach(Array(rows.enumerated()), id: \.element.id) { number, row in
            Line()
            HStack(spacing: 0) {
              Text("\(number + 1)").small().monospacedDigit().frame(width: 36).accessibilityHidden(true)
              ForEach(columns) { column in
                cell(Cell(row: row.id, column: column.id), column, value: row.cells[column.id] ?? "")
                  .frame(width: column.width, height: height)
                  .overlay(alignment: .leading) { Rectangle().fill(LiteTokens.Color.line).frame(width: LiteTokens.Border.default) }
                  .accessibilityLabel("\(column.title), \(labels.row(number + 1))")
              }
            }
          }
        }
      }
      if let problem {
        Line()
        Label(problem.text, systemImage: "exclamationmark.circle")
          .font(ChatMetrics.caption)
          .foregroundStyle(LiteTokens.Color.danger)
          .padding(LiteTokens.Space.s3)
      }
      if let onAddRow {
        Line()
        Button(action: onAddRow) { Label(labels.addRow, systemImage: "plus") }
          .buttonStyle(.borderless)
          .tint(LiteTokens.Color.link)
          .padding(.horizontal, LiteTokens.Space.s3)
          .frame(minHeight: height)
      }
    }
    .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
    .chatCard()
    .onChange(of: focus) { [focus] _ in if let focus { leave(focus) } }
    .accessibilityElement(children: .contain)
    .accessibilityLabel(label)
  }

  @ViewBuilder
  private func cell(_ cell: Cell, _ column: LiteGridColumn, value: String) -> some View {
    if column.kind == .check {
      Toggle(isOn: Binding { value == "true" } set: { set(cell, to: "\($0)") }) { CheckMark(state: value == "true" ? .on : .off) }
        .toggleStyle(RowToggle())
        .disabled(column.isReadOnly)
    } else if column.isReadOnly {
      Text(value)
        .font(.body)
        .foregroundStyle(LiteTokens.Color.fgMuted)
        .lineLimit(1)
        .padding(.horizontal, LiteTokens.Space.s3)
        .frame(maxWidth: .infinity, alignment: column.kind == .number ? .trailing : .leading)
    } else {
      TextField("", text: Binding { drafts[cell] ?? value } set: { drafts[cell] = $0 })
        .textFieldStyle(.plain)
        .font(.body)
        .foregroundStyle(LiteTokens.Color.fg)
        .multilineTextAlignment(column.kind == .number ? .trailing : .leading)
        #if os(iOS)
        .keyboardType(column.kind == .number ? .decimalPad : .default)
        #endif
        .submitLabel(.next)
        .focused($focus, equals: cell)
        .onSubmit { next(after: cell) }
        .padding(.horizontal, LiteTokens.Space.s3)
        .frame(maxHeight: .infinity)
        .overlay {
          if problem?.cell == cell {
            Rectangle().strokeBorder(LiteTokens.Color.danger, lineWidth: 2)
          } else if focus == cell {
            Rectangle().strokeBorder(LiteTokens.Color.link, lineWidth: 2)
          }
        }
        .accessibilityHint(problem?.cell == cell ? problem?.text ?? "" : "")
    }
  }

  /// What people wrote counts when they leave the cell.
  private func leave(_ cell: Cell) {
    guard let text = drafts[cell], let column = columns.first(where: { $0.id == cell.column }) else { return }
    if let wrong = column.check?(text) {
      problem = (cell, wrong)
      announce(wrong)
      return
    }
    if problem?.cell == cell { problem = nil }
    drafts[cell] = nil
    set(cell, to: text)
  }

  private func set(_ cell: Cell, to value: String) {
    guard let at = rows.firstIndex(where: { $0.id == cell.row }), rows[at].cells[cell.column] != value else { return }
    rows[at].cells[cell.column] = value
  }

  private func next(after cell: Cell) {
    let writable = columns.filter { $0.kind != .check && !$0.isReadOnly }
    let cells = rows.flatMap { row in writable.map { Cell(row: row.id, column: $0.id) } }
    guard let at = cells.firstIndex(of: cell) else { return }
    focus = cells.indices.contains(at + 1) ? cells[at + 1] : nil
  }
}

/// Cards on a pile. People swipe the top one to the right or to the left, or use the buttons.
public struct LiteSwipeDeck<Item: Identifiable, Card: View>: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteDataLabels) private var labels
  /// For each card that went away, whether it went to the right.
  @State private var gone: [Bool] = []
  @State private var offset: CGFloat = 0
  @State private var isBusy = false
  let items: [Item]
  let left: String
  let right: String
  let height: CGFloat
  let onChoose: (Item, Bool) -> Void
  let onUndo: ((Item) -> Void)?
  let card: (Item) -> Card

  /// - Parameters:
  ///   - left: what a swipe to the left means, such as "Skip".
  ///   - right: what a swipe to the right means, such as "Save".
  ///   - onChoose: gets the card and whether it went to the right.
  ///   - onUndo: gets the card that came back. Without it, there is no undo button.
  public init(
    _ items: [Item], left: String, right: String, height: CGFloat = 320, onChoose: @escaping (_ item: Item, _ isRight: Bool) -> Void,
    onUndo: ((Item) -> Void)? = nil, @ViewBuilder card: @escaping (Item) -> Card
  ) {
    self.items = items
    self.left = left
    self.right = right
    self.height = height
    self.onChoose = onChoose
    self.onUndo = onUndo
    self.card = card
  }

  public var body: some View {
    let at = gone.count
    let isEmpty = at >= items.count
    VStack(spacing: LiteTokens.Space.s4) {
      GeometryReader { box in
        ZStack {
          if isEmpty {
            RoundedRectangle(cornerRadius: LiteTokens.Radius.xl, style: .continuous).strokeBorder(LiteTokens.Color.lineStrong)
            Text(labels.deckEmpty).font(.body).foregroundStyle(LiteTokens.Color.fgMuted)
          }
          ForEach(Array(items.enumerated().dropFirst(at).prefix(3).reversed()), id: \.element.id) { i, item in
            pile(item, depth: i - at, width: box.size.width)
          }
        }
      }
      .frame(height: height)
      HStack(spacing: LiteTokens.Space.s3) {
        Button(left) { choose(false) }.buttonStyle(.lite(.bordered)).disabled(isEmpty)
        if onUndo != nil {
          ChatIconButton(labels.undo, systemImage: "arrow.uturn.backward", color: at > 0 ? LiteTokens.Color.fgMuted : LiteTokens.Color.fgSubtle) { undo() }
            .disabled(at == 0)
        }
        Button(right) { choose(true) }.buttonStyle(.lite(.filled)).disabled(isEmpty)
      }
      Text(labels.cardsLeft(max(0, items.count - at))).small()
    }
  }

  private func pile(_ item: Item, depth: Int, width: CGFloat) -> some View {
    let isTop = depth == 0
    let shape = RoundedRectangle(cornerRadius: LiteTokens.Radius.xl, style: .continuous)
    let away = width > 0 ? offset / width : 0
    // The cards under it grow while the top one goes away.
    let back = isTop ? 0 : CGFloat(depth) - min(1, abs(away))
    return card(item)
      .frame(maxWidth: .infinity, maxHeight: .infinity)
      .background(LiteTokens.Color.bg)
      .clipShape(shape)
      .overlay(shape.strokeBorder(LiteTokens.Color.line))
      .overlay(alignment: .topLeading) { if isTop { stamp(right, LiteTokens.Color.success).opacity(min(1, max(0, away * 4))) } }
      .overlay(alignment: .topTrailing) { if isTop { stamp(left, LiteTokens.Color.danger).opacity(min(1, max(0, -away * 4))) } }
      .shadow(color: .black.opacity(0.08), radius: 6, y: 2)
      .padding(.bottom, LiteTokens.Space.s4)
      .scaleEffect(1 - back * 0.05)
      .offset(x: isTop ? offset : 0, y: back * 14)
      .rotationEffect(.degrees(isTop ? away * 12 : 0))
      .gesture(
        DragGesture(minimumDistance: 10)
          .onChanged { if !isBusy { offset = $0.translation.width } }
          .onEnded { value in
            if abs(value.predictedEndTranslation.width) > width * 0.5 {
              choose(value.predictedEndTranslation.width > 0, width)
            } else {
              withAnimation(LiteTokens.Spring.snappy) { offset = 0 }
            }
          },
        including: isTop ? .all : .none
      ) {
        if isTop, !isBusy, offset != 0 { withAnimation(LiteTokens.Spring.snappy) { offset = 0 } }
      }
      .accessibilityHidden(!isTop)
      .accessibilityElement(children: .combine)
      .accessibilityAction(named: right) { choose(true) }
      .accessibilityAction(named: left) { choose(false) }
  }

  private func stamp(_ text: String, _ color: Color) -> some View {
    Text(text)
      .font(.headline)
      .foregroundStyle(color)
      .padding(.horizontal, LiteTokens.Space.s3)
      .padding(.vertical, LiteTokens.Space.s1)
      .background(LiteTokens.Color.bg, in: Capsule())
      .overlay(Capsule().strokeBorder(color, lineWidth: 2))
      .padding(LiteTokens.Space.s4)
      .accessibilityHidden(true)
  }

  private func choose(_ isRight: Bool, _ width: CGFloat = 600) {
    guard !isBusy, items.indices.contains(gone.count) else { return }
    let item = items[gone.count]
    guard !reduceMotion else {
      offset = 0
      gone.append(isRight)
      onChoose(item, isRight)
      return
    }
    isBusy = true
    withAnimation(.easeIn(duration: LiteTokens.Platform.motionSlow)) { offset = width * (isRight ? 1.5 : -1.5) }
    Task { @MainActor in
      try? await Task.sleep(nanoseconds: UInt64(LiteTokens.Platform.motionSlow * 1_000_000_000))
      gone.append(isRight)
      offset = 0
      isBusy = false
      onChoose(item, isRight)
    }
  }

  private func undo() {
    guard !isBusy, let wasRight = gone.popLast() else { return }
    if !reduceMotion {
      offset = wasRight ? 600 : -600
      DispatchQueue.main.async { withAnimation(LiteTokens.Spring.gentle) { offset = 0 } }
    }
    onUndo?(items[gone.count])
  }
}
