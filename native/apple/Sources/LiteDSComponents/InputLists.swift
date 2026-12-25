import LiteDS
import SwiftUI

/// One row of a tree. One with `children` is a branch that opens.
public struct LiteTreeItem: Identifiable, Sendable {
  public let id: String
  public var label: String
  public var details: String?
  public var children: [LiteTreeItem]
  public var isEnabled: Bool

  public init(id: String, label: String, details: String? = nil, children: [LiteTreeItem] = [], isEnabled: Bool = true) {
    self.id = id
    self.label = label
    self.details = details
    self.children = children
    self.isEnabled = isEnabled
  }

  /// The items at the ends of the branches.
  var ends: [String] { children.isEmpty ? [id] : children.flatMap(\.ends) }

  /// The ends people can check.
  var free: [String] { !isEnabled ? [] : children.isEmpty ? [id] : children.flatMap(\.free) }
}

/// A box with a check, or with a dash when only some of what it stands for is on.
struct CheckMark: View {
  enum State { case off, on, some }
  let state: State

  var body: some View {
    let shape = RoundedRectangle(cornerRadius: 5, style: .continuous)
    ZStack {
      shape.fill(state == .off ? .clear : LiteTokens.Color.primary)
      if state == .off { shape.strokeBorder(LiteTokens.Color.fgMuted, lineWidth: 1.5) }
      if state != .off {
        Image(systemName: state == .on ? "checkmark" : "minus").font(.system(size: Self.size * 0.55, weight: .bold)).foregroundStyle(.white)
      }
    }
    .frame(width: Self.size, height: Self.size)
    .accessibilityHidden(true)
  }

  #if os(macOS)
  static let size: CGFloat = 16
  #else
  static let size: CGFloat = 22
  #endif
}

/// Checkboxes in branches. Checking a branch checks everything in it, and a branch with only some of its items on shows a dash.
public struct LiteCheckboxTree: View {
  @State private var open: Set<String>
  let items: [LiteTreeItem]
  @Binding var checked: Set<String>

  /// - Parameters:
  ///   - checked: the ids of the checked items at the ends of the branches. A branch follows from what is in it.
  ///   - initiallyOpen: the ids of the branches that start open.
  public init(_ items: [LiteTreeItem], checked: Binding<Set<String>>, initiallyOpen: Set<String> = []) {
    self.items = items
    _checked = checked
    _open = State(initialValue: initiallyOpen)
  }

  public var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      ForEach(items) { TreeBranch(item: $0, level: 0, checked: $checked, open: $open) }
    }
  }

  /// The checked ids after a press on `item`.
  static func toggled(_ item: LiteTreeItem, in checked: Set<String>) -> Set<String> {
    let free = Set(item.free)
    return free.isSubset(of: checked) ? checked.subtracting(free) : checked.union(free)
  }
}

private struct TreeBranch: View {
  @Environment(\.liteInputLabels) private var labels
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  let item: LiteTreeItem
  let level: Int
  @Binding var checked: Set<String>
  @Binding var open: Set<String>

  var body: some View {
    let isOpen = open.contains(item.id)
    let ends = item.ends
    let count = ends.filter(checked.contains).count
    VStack(alignment: .leading, spacing: 0) {
      HStack(spacing: 0) {
        if item.children.isEmpty {
          Color.clear.frame(width: LiteTokens.Platform.sizeTarget, height: 1)
        } else {
          ChatIconButton(isOpen ? labels.close(item.label) : labels.open(item.label), systemImage: "chevron.right") {
            withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) { open.flip(item.id) }
          }
          .rotationEffect(.degrees(isOpen ? 90 : 0))
        }
        Toggle(isOn: Binding(get: { count == ends.count }, set: { _ in checked = LiteCheckboxTree.toggled(item, in: checked) })) {
          HStack(spacing: LiteTokens.Space.s2) {
            CheckMark(state: count == 0 ? .off : count == ends.count ? .on : .some)
            Text(item.label).foregroundStyle(item.free.isEmpty ? LiteTokens.Color.fgSubtle : LiteTokens.Color.fg)
            Spacer(minLength: 0)
            if let details = item.details { Text(details).small() }
          }
        }
        .toggleStyle(RowToggle())
        .disabled(item.free.isEmpty)
        .accessibilityValue(count == 0 || count == ends.count ? Text(verbatim: "") : Text(labels.selectedOf(count, ends.count)))
      }
      .padding(.leading, CGFloat(level) * LiteTokens.Space.s6)
      if isOpen { ForEach(item.children) { TreeBranch(item: $0, level: level + 1, checked: $checked, open: $open) } }
    }
  }
}

/// A row that is a checkbox as a whole. The label draws the box.
struct RowToggle: ToggleStyle {
  func makeBody(configuration: Configuration) -> some View {
    Button {
      configuration.isOn.toggle()
    } label: {
      configuration.label.frame(minHeight: LiteTokens.Platform.sizeTarget).contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .accessibilityAddTraits(configuration.isOn ? .isSelected : [])
  }
}

/// Something to move between the lists of ``LiteTransferList``.
public struct LiteTransferItem: Identifiable, Sendable {
  public let id: String
  public var label: String
  public var details: String?
  public var isEnabled: Bool

  public init(id: String, label: String, details: String? = nil, isEnabled: Bool = true) {
    self.id = id
    self.label = label
    self.details = details
    self.isEnabled = isEnabled
  }
}

/// Two lists: what there is and what was chosen. They stand side by side on wide screens and above each other on a phone. Check
/// items and move them with the buttons between the lists.
public struct LiteTransferList: View {
  @Environment(\.liteInputLabels) private var labels
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @State private var picked: Set<String> = []
  let items: [LiteTransferItem]
  @Binding var chosen: [String]
  let availableTitle: String?
  let chosenTitle: String?
  let isSearchable: Bool

  /// - Parameter chosen: the ids in the second list, in their order.
  public init(
    _ items: [LiteTransferItem],
    chosen: Binding<[String]>,
    availableTitle: String? = nil,
    chosenTitle: String? = nil,
    isSearchable: Bool = true
  ) {
    self.items = items
    _chosen = chosen
    self.availableTitle = availableTitle
    self.chosenTitle = chosenTitle
    self.isSearchable = isSearchable
  }

  public var body: some View {
    let right = chosen.compactMap { id in items.first { $0.id == id } }
    let left = items.filter { !chosen.contains($0.id) }
    let from = pane(availableTitle ?? labels.available, left)
    let to = pane(chosenTitle ?? labels.chosen, right)
    ViewThatFits(in: .horizontal) {
      HStack(spacing: LiteTokens.Space.s3) {
        from
        VStack(spacing: LiteTokens.Space.s2) { buttons(left, right, isDown: false) }
        to
      }
      .frame(minWidth: 480)
      VStack(spacing: LiteTokens.Space.s3) {
        from
        HStack(spacing: LiteTokens.Space.s2) { buttons(left, right, isDown: true) }
        to
      }
    }
  }

  private func pane(_ title: String, _ items: [LiteTransferItem]) -> some View {
    TransferPane(title: title, items: items, isSearchable: isSearchable, picked: $picked)
  }

  @ViewBuilder
  private func buttons(_ left: [LiteTransferItem], _ right: [LiteTransferItem], isDown: Bool) -> some View {
    let to = chosenTitle ?? labels.chosen
    let from = availableTitle ?? labels.available
    button(labels.moveAll(to), isDown ? "chevron.down.2" : "chevron.right.2", free(left)) { chosen += $0 }
    button(labels.moveSelected(to), isDown ? "chevron.down" : "chevron.right", free(left).filter(picked.contains)) { chosen += $0 }
    button(labels.moveSelected(from), isDown ? "chevron.up" : "chevron.left", free(right).filter(picked.contains), move: remove)
    button(labels.moveAll(from), isDown ? "chevron.up.2" : "chevron.left.2", free(right), move: remove)
  }

  private func free(_ items: [LiteTransferItem]) -> [String] { items.filter(\.isEnabled).map(\.id) }

  private func remove(_ ids: [String]) { chosen.removeAll { ids.contains($0) } }

  private func button(_ title: String, _ systemImage: String, _ ids: [String], move: @escaping ([String]) -> Void) -> some View {
    ChatIconButton(title, systemImage: systemImage, color: LiteTokens.Color.fg) {
      withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) {
        move(ids)
        picked.subtract(ids)
      }
    }
    .background(LiteTokens.Color.muted, in: Circle())
    .disabled(ids.isEmpty)
  }
}

private struct TransferPane: View {
  @Environment(\.liteInputLabels) private var labels
  @State private var query = ""
  let title: String
  let items: [LiteTransferItem]
  let isSearchable: Bool
  @Binding var picked: Set<String>

  var body: some View {
    let words = forSearch(query.trimmingCharacters(in: .whitespaces))
    let rows = items.filter { words.isEmpty || forSearch("\($0.label) \($0.details ?? "")").contains(words) }
    VStack(spacing: 0) {
      VStack(spacing: LiteTokens.Space.s2) {
        HStack {
          Text(title).font(.headline).foregroundStyle(LiteTokens.Color.fg)
          Spacer(minLength: LiteTokens.Space.s2)
          Text(labels.selectedOf(items.filter { picked.contains($0.id) }.count, items.count)).small()
        }
        if isSearchable { LiteSearchField(text: $query, prompt: labels.searchIn(title), clearLabel: labels.clearSearch) }
      }
      .padding(LiteTokens.Space.s3)
      Line()
      ScrollView {
        VStack(spacing: 0) {
          ForEach(rows) { item in
            Toggle(isOn: Binding(get: { picked.contains(item.id) }, set: { _ in picked.flip(item.id) })) {
              HStack(spacing: LiteTokens.Space.s2) {
                CheckMark(state: picked.contains(item.id) ? .on : .off)
                Text(item.label).foregroundStyle(item.isEnabled ? LiteTokens.Color.fg : LiteTokens.Color.fgSubtle)
                Spacer(minLength: 0)
                if let details = item.details { Text(details).small() }
              }
            }
            .toggleStyle(RowToggle())
            .disabled(!item.isEnabled)
          }
          if rows.isEmpty { Text(items.isEmpty ? labels.nothingHere : labels.nothingFound).small().padding(.vertical, LiteTokens.Space.s6) }
        }
        .padding(.horizontal, LiteTokens.Space.s3)
        .padding(.vertical, LiteTokens.Space.s1)
      }
      .frame(height: 184)
    }
    .chatCard()
  }
}

/// One filter that is on or off. Put several in ``LiteFilterChips``.
public struct LiteFilterChip: View {
  let label: String
  @Binding var isOn: Bool

  public init(_ label: String, isOn: Binding<Bool>) {
    self.label = label
    _isOn = isOn
  }

  public var body: some View {
    Button {
      isOn.toggle()
    } label: {
      ChipLabel(text: label, isOn: isOn, showsCheck: true)
    }
    .buttonStyle(.plain)
    .accessibilityAddTraits(isOn ? .isSelected : [])
  }
}

private struct ChipLabel: View {
  @Environment(\.isEnabled) private var isEnabled
  let text: String
  let isOn: Bool
  var showsCheck = false
  var systemImage: String?

  var body: some View {
    HStack(spacing: LiteTokens.Space.s1) {
      if isOn, showsCheck { Image(systemName: "checkmark").font(.caption.weight(.semibold)) }
      Text(text).font(ChatMetrics.caption.weight(.medium))
      if let systemImage { Image(systemName: systemImage).font(.caption2.weight(.semibold)) }
    }
    .lineLimit(1)
    .foregroundStyle(!isEnabled ? LiteTokens.Color.fgSubtle : isOn ? LiteTokens.Color.link : LiteTokens.Color.fg)
    .padding(.horizontal, LiteTokens.Space.s3)
    .frame(minHeight: LiteTokens.Platform.sizeTarget - 8)
    .background(isOn ? LiteTokens.Color.primarySubtle : .clear, in: Capsule())
    .overlay(Capsule().strokeBorder(isOn ? LiteTokens.Color.link : LiteTokens.Color.lineStrong, lineWidth: LiteTokens.Border.default))
    .padding(.vertical, 4)
    .contentShape(Capsule())
  }
}

/// One filter with several options in a menu. The chip shows the option that is on, or how many are.
public struct LiteFilterChipMenu: View {
  let label: String
  let options: [String]
  @Binding var selection: Set<Int>

  public init(_ label: String, options: [String], selection: Binding<Set<Int>>) {
    self.label = label
    self.options = options
    _selection = selection
  }

  static func text(_ label: String, _ options: [String], _ selection: Set<Int>) -> String {
    let on = selection.filter(options.indices.contains).sorted()
    return on.isEmpty ? label : "\(label): \(on.count == 1 ? options[on[0]] : "\(on.count)")"
  }

  public var body: some View {
    Menu {
      ForEach(options.indices, id: \.self) { index in
        Toggle(
          options[index],
          isOn: Binding(get: { selection.contains(index) }, set: { _ in selection.flip(index) })
        )
      }
    } label: {
      ChipLabel(text: Self.text(label, options, selection), isOn: !selection.isEmpty, systemImage: "chevron.down")
    }
    .menuStyle(.button)
    .buttonStyle(.plain)
    .menuIndicator(.hidden)
    .fixedSize()
  }
}

/// A row of filters over a list, made of ``LiteFilterChip`` and ``LiteFilterChipMenu``.
public struct LiteFilterChips<Chips: View>: View {
  @Environment(\.liteInputLabels) private var labels
  let isScrolling: Bool
  let onClear: (() -> Void)?
  let chips: Chips

  /// - Parameters:
  ///   - isScrolling: keeps the chips in one row that scrolls sideways, instead of going on in the next row.
  ///   - onClear: shows Clear all when set. Set it only while a filter is on.
  public init(isScrolling: Bool = true, onClear: (() -> Void)? = nil, @ViewBuilder chips: () -> Chips) {
    self.isScrolling = isScrolling
    self.onClear = onClear
    self.chips = chips()
  }

  public var body: some View {
    if isScrolling {
      ScrollView(.horizontal, showsIndicators: false) {
        HStack(spacing: LiteTokens.Space.s2) {
          chips
          clear
        }
      }
    } else {
      FlowLayout {
        chips
        clear
      }
    }
  }

  @ViewBuilder
  private var clear: some View {
    if let onClear {
      Button(labels.clearAll, action: onClear)
        .buttonStyle(.plain)
        .font(ChatMetrics.caption.weight(.medium))
        .foregroundStyle(LiteTokens.Color.link)
        .frame(minHeight: LiteTokens.Platform.sizeTarget)
        .padding(.horizontal, LiteTokens.Space.s1)
    }
  }
}

/// An answer of a ``LitePoll``. The votes are those of other people; the vote given here is added to them.
public struct LitePollOption: Identifiable, Sendable {
  public let id: String
  public var label: String
  public var votes: Int

  public init(id: String, label: String, votes: Int = 0) {
    self.id = id
    self.label = label
    self.votes = votes
  }
}

/// A question people vote on. After the vote, the answers turn into bars that grow to their share.
public struct LitePoll: View {
  @Environment(\.liteInputLabels) private var labels
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @State private var picked: Set<String> = []
  @State private var isChanging = false
  let question: String
  let options: [LitePollOption]
  @Binding var voted: Set<String>
  let allowsMany: Bool
  let isClosed: Bool
  let note: String?

  /// - Parameters:
  ///   - voted: the ids this person voted for. An empty set shows the choices.
  ///   - allowsMany: lets people choose more than one answer.
  ///   - isClosed: voting is over: only the results show.
  ///   - note: text after the number of votes, such as "2 days left".
  public init(
    _ question: String,
    options: [LitePollOption],
    voted: Binding<Set<String>>,
    allowsMany: Bool = false,
    isClosed: Bool = false,
    note: String? = nil
  ) {
    self.question = question
    self.options = options
    _voted = voted
    self.allowsMany = allowsMany
    self.isClosed = isClosed
    self.note = note
  }

  public var body: some View {
    let showsResults = isClosed || !voted.isEmpty && !isChanging
    let counts = options.map { $0.votes + (voted.contains($0.id) ? 1 : 0) }
    let total = counts.reduce(0, +)
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      Text(question).font(.headline).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
      ForEach(options.indices, id: \.self) { index in
        if showsResults {
          PollResult(
            label: options[index].label, part: total == 0 ? 0 : Double(counts[index]) / Double(total),
            isMost: total > 0 && counts[index] == counts.max(), isMine: voted.contains(options[index].id)
          )
        } else {
          choice(options[index])
        }
      }
      HStack(spacing: LiteTokens.Space.s3) {
        if !showsResults {
          Button(labels.vote) {
            withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) {
              voted = picked
              isChanging = false
            }
          }
          .buttonStyle(.lite)
          .disabled(picked.isEmpty)
        }
        Text([isClosed ? labels.finalResults : nil, labels.votes(total), note].compactMap { $0 }.joined(separator: " · ")).small()
        Spacer(minLength: 0)
        if showsResults, !isClosed {
          Button(labels.changeVote) {
            picked = voted
            isChanging = true
          }
          .buttonStyle(.lite(.plain))
        }
      }
    }
    .padding(ChatMetrics.cardPadding)
    .chatCard()
  }

  private func choice(_ option: LitePollOption) -> some View {
    let isOn = picked.contains(option.id)
    let shape = RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous)
    return Button {
      if allowsMany { picked.flip(option.id) } else { picked = [option.id] }
    } label: {
      HStack(spacing: LiteTokens.Space.s2) {
        if allowsMany {
          CheckMark(state: isOn ? .on : .off)
        } else {
          Image(systemName: isOn ? "largecircle.fill.circle" : "circle").foregroundStyle(isOn ? LiteTokens.Color.primary : LiteTokens.Color.fgMuted)
        }
        Text(option.label).foregroundStyle(LiteTokens.Color.fg)
        Spacer(minLength: 0)
      }
      .padding(.horizontal, LiteTokens.Space.s3)
      .frame(minHeight: LiteTokens.Platform.sizeTarget + 4)
      .background(isOn ? LiteTokens.Color.primarySubtle : .clear, in: shape)
      .overlay(shape.strokeBorder(isOn ? LiteTokens.Color.primary : LiteTokens.Color.line, lineWidth: LiteTokens.Border.default))
      .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .accessibilityAddTraits(isOn ? .isSelected : [])
  }
}

private struct PollResult: View {
  @Environment(\.liteInputLabels) private var labels
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @State private var shown = 0.0
  let label: String
  let part: Double
  let isMost: Bool
  let isMine: Bool

  var body: some View {
    let percent = "\(Int((part * 100).rounded()))%"
    let shape = RoundedRectangle(cornerRadius: LiteTokens.Radius.md, style: .continuous)
    HStack(spacing: LiteTokens.Space.s2) {
      Text(label).foregroundStyle(LiteTokens.Color.fg)
      if isMine { Image(systemName: "checkmark.circle").foregroundStyle(LiteTokens.Color.link) }
      Spacer(minLength: 0)
      Text(percent).monospacedDigit().foregroundStyle(isMost ? LiteTokens.Color.fg : LiteTokens.Color.fgMuted)
    }
    .fontWeight(isMost ? .medium : .regular)
    .padding(.horizontal, LiteTokens.Space.s3)
    .frame(minHeight: LiteTokens.Platform.sizeTarget + 4)
    .background {
      GeometryReader { place in
        shape.fill(isMine ? LiteTokens.Color.primarySubtle : LiteTokens.Color.muted).frame(width: place.size.width * shown)
      }
    }
    .background(LiteTokens.Color.surface, in: shape)
    .onAppear { grow() }
    .onChange(of: part) { _ in grow() }
    .accessibilityElement(children: .ignore)
    .accessibilityLabel([label, percent, isMine ? labels.yourVote : nil].compactMap { $0 }.joined(separator: ", "))
  }

  private func grow() {
    withAnimation(reduceMotion ? nil : .easeOut(duration: LiteTokens.Platform.motionSlowest)) { shown = part }
  }
}

/// A main action with a menu of actions close to it.
public struct LiteSplitButton<Items: View>: View {
  @Environment(\.liteInputLabels) private var labels
  @Environment(\.isEnabled) private var isEnabled
  let title: String
  let variant: LiteButtonVariant
  let menuLabel: String?
  let action: () -> Void
  let items: Items

  /// - Parameters:
  ///   - menuLabel: what the arrow opens, for VoiceOver.
  ///   - items: the buttons in the menu.
  public init(
    _ title: String,
    variant: LiteButtonVariant = .filled,
    menuLabel: String? = nil,
    action: @escaping () -> Void,
    @ViewBuilder items: () -> Items
  ) {
    self.title = title
    self.variant = variant
    self.menuLabel = menuLabel
    self.action = action
    self.items = items()
  }

  private var colors: (background: Color, text: Color) {
    if !isEnabled { return (LiteTokens.Color.muted, LiteTokens.Color.fgSubtle) }
    switch variant {
    case .filled: return (LiteTokens.Color.primary, LiteTokens.Color.primaryFg)
    case .tinted: return (LiteTokens.Color.primarySubtle, LiteTokens.Color.link)
    case .bordered: return (LiteTokens.Color.muted, LiteTokens.Color.fg)
    case .plain: return (.clear, LiteTokens.Color.link)
    }
  }

  public var body: some View {
    let height = LiteTokens.Platform.sizeTarget
    HStack(spacing: 1) {
      Button(action: action) {
        Text(title).padding(.horizontal, LiteTokens.Space.s4).frame(minHeight: height).background(colors.background).contentShape(Rectangle())
      }
      Menu {
        items
      } label: {
        Image(systemName: "chevron.down")
          .font(.system(size: LiteTokens.Platform.iconInline * 0.8, weight: .semibold))
          .frame(width: height, height: height)
          .background(colors.background)
          .contentShape(Rectangle())
      }
      .menuStyle(.button)
      .menuIndicator(.hidden)
      .accessibilityLabel(menuLabel ?? labels.moreActions)
    }
    .buttonStyle(.plain)
    .fontWeight(.medium)
    .foregroundStyle(colors.text)
    .fixedSize()
    .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusControl, style: .continuous))
  }
}
