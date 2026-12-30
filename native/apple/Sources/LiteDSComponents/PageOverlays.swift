import LiteDS
import SwiftUI

// MARK: - Lightbox

/// A picture in ``LiteLightbox``. The description says what it shows, the caption what it does not show.
public struct LiteLightboxPicture {
  public var image: Image
  public var description: String
  public var caption: String?

  public init(_ image: Image, description: String, caption: String? = nil) {
    self.image = image
    self.description = description
    self.caption = caption
  }
}

extension View {
  /// Pictures over the whole screen on iOS, and in a large sheet on macOS.
  ///
  /// - Parameter index: the picture to show, and nil while it is closed.
  public func liteLightbox(_ pictures: [LiteLightboxPicture], index: Binding<Int?>, showsThumbnails: Bool = true) -> some View {
    let isOpen = Binding { index.wrappedValue != nil } set: { if !$0 { index.wrappedValue = nil } }
    #if os(iOS)
    return fullScreenCover(isPresented: isOpen) { LiteLightbox(pictures, index: index, showsThumbnails: showsThumbnails) }
    #else
    return sheet(isPresented: isOpen) {
      LiteLightbox(pictures, index: index, showsThumbnails: showsThumbnails).frame(minWidth: 720, idealWidth: 960, minHeight: 480, idealHeight: 640)
    }
    #endif
  }
}

/// Pictures to look at closely. People swipe or use the arrow keys for the next one, and pinch or tap twice to look closer. Open
/// it with ``SwiftUI/View/liteLightbox(_:index:showsThumbnails:)``.
public struct LiteLightbox: View {
  @Environment(\.liteNavigationLabels) private var labels
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  let pictures: [LiteLightboxPicture]
  @Binding var index: Int?
  let showsThumbnails: Bool
  @State private var isClose = false

  /// - Parameter showsThumbnails: a strip with all pictures, when there is more than one.
  public init(_ pictures: [LiteLightboxPicture], index: Binding<Int?>, showsThumbnails: Bool = true) {
    self.pictures = pictures
    _index = index
    self.showsThumbnails = showsThumbnails
  }

  private var at: Int { min(max(0, index ?? 0), max(0, pictures.count - 1)) }

  public var body: some View {
    VStack(spacing: 0) {
      HStack(spacing: 0) {
        if pictures.count > 1 {
          Text(labels.counter(at + 1, pictures.count)).font(ChatMetrics.caption.monospacedDigit()).padding(.leading, LiteTokens.Space.s2)
        }
        Spacer()
        icon(isClose ? labels.zoomOut : labels.zoomIn, isClose ? "minus.magnifyingglass" : "plus.magnifyingglass") {
          withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) { isClose.toggle() }
        }
        icon(labels.closeOverlay, "xmark") { index = nil }.keyboardShortcut(.cancelAction)
      }
      .padding(LiteTokens.Space.s2)
      stage
      if pictures.indices.contains(at), let caption = pictures[at].caption {
        Text(caption).multilineTextAlignment(.center).padding(.horizontal, LiteTokens.Space.s4).padding(.top, LiteTokens.Space.s3)
      }
      if showsThumbnails, pictures.count > 1 { strip }
    }
    .padding(.bottom, LiteTokens.Space.s3)
    .foregroundStyle(LiteTokens.Primitive.white)
    .background(Color.black.ignoresSafeArea())
    .environment(\.colorScheme, .dark)
    .onChange(of: at) { _ in isClose = false }
    .accessibilityAddTraits(.isModal)
  }

  @ViewBuilder
  private var stage: some View {
    #if os(iOS)
    TabView(selection: Binding { at } set: { index = $0 }) {
      ForEach(pictures.indices, id: \.self) { index in
        ClosePicture(picture: pictures[index], isClose: index == at ? $isClose : .constant(false)).tag(index)
      }
    }
    .tabViewStyle(.page(indexDisplayMode: .never))
    #else
    ZStack {
      if pictures.indices.contains(at) { ClosePicture(picture: pictures[at], isClose: $isClose).id(at).transition(.opacity) }
      if pictures.count > 1 {
        HStack {
          icon(labels.previousPicture, "chevron.backward") { step(-1) }.keyboardShortcut(.leftArrow, modifiers: []).disabled(at == 0)
          Spacer()
          icon(labels.nextPicture, "chevron.forward") { step(1) }.keyboardShortcut(.rightArrow, modifiers: []).disabled(at == pictures.count - 1)
        }
        .padding(.horizontal, LiteTokens.Space.s2)
      }
    }
    #endif
  }

  private var strip: some View {
    ScrollViewReader { reader in
      ScrollView(.horizontal, showsIndicators: false) {
        HStack(spacing: LiteTokens.Space.s2) {
          ForEach(pictures.indices, id: \.self) { index in
            Button { self.index = index } label: {
              pictures[index].image
                .resizable()
                .scaledToFill()
                .frame(width: 56, height: 44)
                .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Radius.sm))
                .overlay {
                  if index == at { RoundedRectangle(cornerRadius: LiteTokens.Radius.sm).strokeBorder(LiteTokens.Primitive.white, lineWidth: 2) }
                }
                .opacity(index == at ? 1 : 0.6)
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel(labels.showPicture(index + 1, pictures[index].description))
            .accessibilityAddTraits(index == at ? .isSelected : [])
          }
        }
        .padding(.horizontal, LiteTokens.Space.s4)
      }
      .frame(height: 44)
      .padding(.top, LiteTokens.Space.s4)
      .onChange(of: at) { now in withAnimation(reduceMotion ? nil : LiteTokens.Spring.snappy) { reader.scrollTo(now, anchor: .center) } }
    }
  }

  private func step(_ by: Int) {
    withAnimation(.easeOut(duration: LiteTokens.Platform.motionNormal)) { index = min(max(0, at + by), pictures.count - 1) }
  }

  private func icon(_ name: String, _ image: String, action: @escaping () -> Void) -> some View {
    Button(action: action) {
      Image(systemName: image)
        .font(.system(size: LiteTokens.Platform.iconInline, weight: .medium))
        .frame(width: 44, height: 44)
        .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .help(name)
    .accessibilityLabel(name)
  }
}

/// A picture that fits its room, and moves under the finger once it is larger.
private struct ClosePicture: View {
  let picture: LiteLightboxPicture
  @Binding var isClose: Bool
  @State private var scale: CGFloat = 1
  @State private var moved = CGSize.zero
  @GestureState private var pinch: CGFloat = 1
  @GestureState private var pull = CGSize.zero

  var body: some View {
    GeometryReader { room in
      picture.image
        .resizable()
        .scaledToFit()
        .frame(width: room.size.width, height: room.size.height)
        .scaleEffect(max(1, scale * pinch))
        .offset(limited(room.size))
        .contentShape(Rectangle())
        .onTapGesture(count: 2) { withAnimation(LiteTokens.Spring.snappy) { isClose.toggle() } }
        .simultaneousGesture(
          MagnificationGesture()
            .updating($pinch) { value, pinch, _ in pinch = value }
            .onEnded { value in
              scale = (scale * value).between(1, 4)
              isClose = scale > 1
            }
        )
        .gesture(
          DragGesture()
            .updating($pull) { value, pull, _ in pull = value.translation }
            .onEnded { value in
              moved.width += value.translation.width
              moved.height += value.translation.height
              moved = limited(room.size)
            },
          including: scale > 1 ? .all : .subviews
        )
    }
    .clipped()
    .onChange(of: isClose) { close in
      if close, scale == 1 { scale = 2 }
      if !close {
        scale = 1
        moved = .zero
      }
    }
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(picture.description)
    .accessibilityAddTraits(.isImage)
  }

  /// The picture never leaves its room.
  private func limited(_ room: CGSize) -> CGSize {
    let x = room.width * (scale - 1) / 2
    let y = room.height * (scale - 1) / 2
    return CGSize(width: (moved.width + pull.width).between(-x, x), height: (moved.height + pull.height).between(-y, y))
  }
}

// MARK: - Coachmark

/// A step of ``SwiftUI/View/liteCoachmark(step:steps:onComplete:)``.
public struct LiteCoachmarkStep: Sendable {
  public var target: String
  public var title: String
  public var description: String

  /// - Parameter target: the id of a ``SwiftUI/View/liteCoachmarkTarget(_:)``.
  public init(target: String, title: String, description: String) {
    self.target = target
    self.title = title
    self.description = description
  }
}

extension View {
  /// Marks something a tour can point at.
  public func liteCoachmarkTarget(_ id: String) -> some View {
    anchorPreference(key: TourPlaces.self, value: .bounds) { [id: $0] }.id("liteds-tour-\(id)")
  }

  /// A short tour of a new screen: it lights up one thing at a time and says what it is for. Two to four steps are enough. Put
  /// it on the whole screen, show it once, and let people start it again from the help.
  ///
  /// - Parameters:
  ///   - step: the open step from 0, and nil while the tour is closed.
  ///   - onComplete: is called after the last step, and not when people close the tour before.
  public func liteCoachmark(step: Binding<Int?>, steps: [LiteCoachmarkStep], onComplete: @escaping () -> Void = {}) -> some View {
    ScrollViewReader { reader in
      overlayPreferenceValue(TourPlaces.self) { places in
        if let at = step.wrappedValue, steps.indices.contains(at) {
          Tour(step: step, steps: steps, at: at, place: places[steps[at].target], onComplete: onComplete)
            .transition(.opacity)
        }
      }
      .onChange(of: step.wrappedValue) { at in
        if let at, steps.indices.contains(at) { withAnimation { reader.scrollTo("liteds-tour-\(steps[at].target)", anchor: .center) } }
      }
    }
  }
}

private struct TourPlaces: PreferenceKey {
  static let defaultValue: [String: Anchor<CGRect>] = [:]
  static func reduce(value: inout [String: Anchor<CGRect>], nextValue: () -> [String: Anchor<CGRect>]) {
    value.merge(nextValue()) { $1 }
  }
}

private struct Tour: View {
  @Environment(\.liteNavigationLabels) private var labels
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @AccessibilityFocusState private var hasFocus: Bool
  @Binding var step: Int?
  let steps: [LiteCoachmarkStep]
  let at: Int
  let place: Anchor<CGRect>?
  let onComplete: () -> Void

  var body: some View {
    GeometryReader { room in
      let light = place.map { room[$0].insetBy(dx: -6, dy: -6) }
      ZStack {
        Spotlight(light: light ?? CGRect(x: room.size.width / 2, y: room.size.height / 2, width: 0, height: 0))
          .fill(LiteTokens.Color.materialScrim, style: FillStyle(eoFill: true))
          .contentShape(Rectangle())
          .onTapGesture {}
          .accessibilityHidden(true)
        BesideTarget(target: light) { card }
      }
    }
    .accessibilityAddTraits(.isModal)
    .animation(reduceMotion ? nil : LiteTokens.Spring.snappy, value: at)
    .onAppear { hasFocus = true }
    .onChange(of: at) { _ in hasFocus = true }
  }

  private var card: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      HStack(alignment: .top, spacing: LiteTokens.Space.s2) {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s1) {
          Text(steps[at].title).font(.headline).foregroundStyle(LiteTokens.Color.fg)
          Text(steps[at].description).foregroundStyle(LiteTokens.Color.fgMuted).fixedSize(horizontal: false, vertical: true)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
        .accessibilityFocused($hasFocus)
        ChatIconButton(labels.skipTour, systemImage: "xmark") { step = nil }.keyboardShortcut(.cancelAction).padding(.top, -8).padding(.trailing, -8)
      }
      HStack(spacing: LiteTokens.Space.s2) {
        if steps.count > 1 { Text(labels.counter(at + 1, steps.count)).small() }
        Spacer()
        if at > 0 { Button(labels.back) { step = at - 1 }.buttonStyle(.lite(.plain)) }
        Button(at < steps.count - 1 ? labels.next : labels.done) {
          if at < steps.count - 1 {
            step = at + 1
          } else {
            step = nil
            onComplete()
          }
        }
        .buttonStyle(.lite(.filled))
        .keyboardShortcut(.defaultAction)
      }
    }
    .padding(LiteTokens.Space.s4)
    .frame(maxWidth: 320)
    .floating(LiteTokens.Radius.lg)
  }
}

/// Everything except a round hole. It goes on over the edges by itself: `ignoresSafeArea` would move the hole.
private struct Spotlight: Shape {
  var light: CGRect

  var animatableData: CGRect.AnimatableData {
    get { light.animatableData }
    set { light.animatableData = newValue }
  }

  func path(in rect: CGRect) -> Path {
    var path = Path(rect.insetBy(dx: -200, dy: -200))
    path.addRoundedRect(in: light, cornerSize: CGSize(width: LiteTokens.Radius.lg, height: LiteTokens.Radius.lg), style: .continuous)
    return path
  }
}

/// Puts its one view under the target, over it when there is no room, or in the middle without a target.
private struct BesideTarget: Layout {
  let target: CGRect?

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize { proposal.replacingUnspecifiedDimensions() }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    let gap = LiteTokens.Space.s3
    for view in subviews {
      let size = view.sizeThatFits(ProposedViewSize(width: max(0, bounds.width - gap * 2), height: nil))
      let at = TourMath.origin(card: size, target: target, room: bounds.size)
      view.place(at: CGPoint(x: bounds.minX + at.x, y: bounds.minY + at.y), proposal: ProposedViewSize(size))
    }
  }
}

enum TourMath {
  static func origin(card: CGSize, target: CGRect?, room: CGSize) -> CGPoint {
    let gap = LiteTokens.Space.s3
    guard let target else { return CGPoint(x: (room.width - card.width) / 2, y: (room.height - card.height) / 2) }
    let below = target.maxY + gap
    return CGPoint(
      x: (target.midX - card.width / 2).between(gap, room.width - card.width - gap),
      y: below + card.height <= room.height ? below : max(gap, target.minY - gap - card.height)
    )
  }
}

// MARK: - Notification center

/// A message in ``LiteNotificationList``.
public struct LiteNotification: Identifiable {
  public let id: String
  public var title: String
  /// When it came, as people say it, such as "5 min ago".
  public var time: String
  public var description: String?
  public var isUnread: Bool
  /// Who it is about. Without a person it shows a bell.
  public var person: LitePerson?
  /// Up to two answers, such as Accept and Decline.
  public var actions: [(name: String, action: () -> Void)]

  public init(
    id: String, title: String, time: String, description: String? = nil, isUnread: Bool = false, person: LitePerson? = nil,
    actions: [(name: String, action: () -> Void)] = []
  ) {
    self.id = id
    self.title = title
    self.time = time
    self.description = description
    self.isUnread = isUnread
    self.person = person
    self.actions = actions
  }
}

/// What happened while people were away, with All and Unread. A tap opens a message; mark it as read in `onSelect`.
public struct LiteNotificationList<Footer: View>: View {
  @Environment(\.liteNavigationLabels) private var labels
  let items: [LiteNotification]
  let onSelect: (LiteNotification) -> Void
  let onMarkAllRead: () -> Void
  let footer: Footer
  @State private var onlyUnread = false

  /// - Parameter footer: something under the list, such as a See all button.
  public init(
    _ items: [LiteNotification], onSelect: @escaping (LiteNotification) -> Void, onMarkAllRead: @escaping () -> Void,
    @ViewBuilder footer: () -> Footer = { EmptyView() }
  ) {
    self.items = items
    self.onSelect = onSelect
    self.onMarkAllRead = onMarkAllRead
    self.footer = footer()
  }

  public var body: some View {
    let shown = onlyUnread ? items.filter(\.isUnread) : items
    VStack(spacing: 0) {
      HStack {
        Text(labels.notifications).font(.headline).foregroundStyle(LiteTokens.Color.fg).accessibilityAddTraits(.isHeader)
        Spacer()
        Button(labels.markAllRead, action: onMarkAllRead).buttonStyle(.borderless).tint(LiteTokens.Color.link).disabled(!items.contains(where: \.isUnread))
      }
      .padding(.horizontal, LiteTokens.Space.s4)
      .frame(minHeight: 44)
      Picker(labels.notifications, selection: $onlyUnread) {
        Text(labels.all).tag(false)
        Text(labels.unread).tag(true)
      }
      .litePicker(.segmented)
      .labelsHidden()
      .padding(.horizontal, LiteTokens.Space.s4)
      .padding(.bottom, LiteTokens.Space.s3)
      Line()
      if shown.isEmpty {
        VStack(spacing: LiteTokens.Space.s1) {
          IconTile(systemImage: "bell").padding(.bottom, LiteTokens.Space.s2)
          Text(onlyUnread ? labels.caughtUp : labels.noNotifications).fontWeight(.medium).foregroundStyle(LiteTokens.Color.fg)
          Text(onlyUnread ? labels.caughtUpText : labels.noNotificationsText).small()
        }
        .padding(LiteTokens.Space.s10)
        .frame(maxWidth: .infinity)
        .accessibilityElement(children: .combine)
      } else {
        ScrollView {
          LazyVStack(spacing: 0) {
            ForEach(shown) { item in
              row(item)
              Line()
            }
          }
        }
      }
      footer.padding(LiteTokens.Space.s2)
    }
    .background(LiteTokens.Color.bg)
  }

  private func row(_ item: LiteNotification) -> some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
      Button { onSelect(item) } label: {
        HStack(alignment: .top, spacing: LiteTokens.Space.s3) {
          mark(item)
          VStack(alignment: .leading, spacing: 2) {
            Text(item.title).fontWeight(item.isUnread ? .medium : .regular).foregroundStyle(LiteTokens.Color.fg)
            if let description = item.description { Text(description).foregroundStyle(LiteTokens.Color.fgMuted).lineLimit(2) }
            Text(item.time).small()
          }
          .multilineTextAlignment(.leading)
          .frame(maxWidth: .infinity, alignment: .leading)
          Dot(color: item.isUnread ? LiteTokens.Color.link : .clear).padding(.top, 6)
        }
        .contentShape(Rectangle())
      }
      .buttonStyle(.plain)
      .accessibilityElement(children: .combine)
      .accessibilityValue(item.isUnread ? labels.unread : "")
      if !item.actions.isEmpty {
        HStack(spacing: LiteTokens.Space.s2) {
          ForEach(item.actions.prefix(2).indices, id: \.self) { index in
            Button(item.actions[index].name, action: item.actions[index].action).buttonStyle(.lite(index == 0 ? .tinted : .plain))
          }
        }
        .padding(.leading, 40 + LiteTokens.Space.s3)
      }
    }
    .padding(LiteTokens.Space.s4)
  }

  @ViewBuilder
  private func mark(_ item: LiteNotification) -> some View {
    if let person = item.person { PersonMark(person: person, size: 40) } else { IconTile(systemImage: "bell").frame(width: 40) }
  }
}

/// A bell for the toolbar with the number of unread messages. It opens ``LiteNotificationList`` in a sheet on iPhone and in a
/// panel on iPad and Mac.
public struct LiteNotificationCenter<Footer: View>: View {
  @Environment(\.liteNavigationLabels) private var labels
  let items: [LiteNotification]
  let onSelect: (LiteNotification) -> Void
  let onMarkAllRead: () -> Void
  let footer: Footer
  @State private var isOpen = false

  public init(
    _ items: [LiteNotification], onSelect: @escaping (LiteNotification) -> Void, onMarkAllRead: @escaping () -> Void,
    @ViewBuilder footer: () -> Footer = { EmptyView() }
  ) {
    self.items = items
    self.onSelect = onSelect
    self.onMarkAllRead = onMarkAllRead
    self.footer = footer()
  }

  public var body: some View {
    let unread = items.filter(\.isUnread).count
    let name = unread > 0 ? labels.notificationsUnread(LiteBadge.text(for: unread, max: 99)) : labels.notifications
    Button { isOpen = true } label: {
      Image(systemName: "bell")
        .font(.system(size: LiteTokens.Platform.iconControl))
        .foregroundStyle(LiteTokens.Color.fg)
        .overlay(alignment: .topTrailing) { if unread > 0 { LiteBadge(unread).fixedSize().offset(x: 10, y: -8) } }
        .frame(width: 44, height: 44)
        .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .help(name)
    .accessibilityLabel(name)
    .popover(isPresented: $isOpen, arrowEdge: .bottom) {
      LiteNotificationList(items, onSelect: { item in
        isOpen = false
        onSelect(item)
      }, onMarkAllRead: onMarkAllRead) { footer }
        .frame(idealWidth: 400, idealHeight: 480)
        .padding(.top, LiteTokens.Space.s2)
        #if os(iOS)
        .presentationDetents([.medium, .large])
        .presentationDragIndicator(.visible)
        #endif
    }
  }
}

// MARK: - Morphing dialog

/// A card that grows into a dialog and shrinks back into its place, so people see where it came from. The picture and the title
/// move along; the content fades in when it is open. Put ``SwiftUI/View/liteMorphingDialogs()`` on the whole screen once.
/// Without it, the card opens a sheet.
public struct LiteMorphingDialog<Picture: View, Content: View>: View {
  @Environment(\.canMorph) private var canMorph
  let title: String
  let details: String?
  let pictureRatio: CGFloat
  let picture: Picture
  let content: Content
  @Namespace private var id
  @State private var isOpen: Bool

  /// - Parameters:
  ///   - pictureRatio: the width of the picture divided by its height.
  ///   - initiallyOpen: opens it at once.
  ///   - picture: fills the width it gets.
  public init(
    _ title: String, details: String? = nil, pictureRatio: CGFloat = 16 / 9, initiallyOpen: Bool = false,
    @ViewBuilder picture: () -> Picture = { EmptyView() }, @ViewBuilder content: () -> Content
  ) {
    self.title = title
    self.details = details
    self.pictureRatio = pictureRatio
    self.picture = picture()
    self.content = content()
    _isOpen = State(initialValue: initiallyOpen)
  }

  public var body: some View {
    let look = MorphLook(
      title: title, details: details, pictureRatio: pictureRatio, picture: Picture.self == EmptyView.self ? nil : AnyView(picture),
      content: AnyView(content)
    )
    Button { isOpen = true } label: {
      MorphHead(look: look, share: 0)
        .background(LiteTokens.Color.bg)
        .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
        .overlay { RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous).strokeBorder(LiteTokens.Color.line) }
        .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .opacity(isOpen && canMorph ? 0 : 1)
    .accessibilityElement(children: .combine)
    .anchorPreference(key: MorphOpen.self, value: .bounds) { isOpen ? Morph(id: id, place: $0, look: look, close: { isOpen = false }) : nil }
    .sheet(isPresented: Binding { isOpen && !canMorph } set: { isOpen = $0 }) {
      MorphSheet(look: look) { isOpen = false }
    }
  }
}

extension View {
  /// Lets every ``LiteMorphingDialog`` inside this view grow over all of it.
  public func liteMorphingDialogs() -> some View {
    environment(\.canMorph, true).overlayPreferenceValue(MorphOpen.self) { morph in
      GeometryReader { room in
        if let morph { MorphCard(morph: morph, from: room[morph.place], room: room.size).id(morph.id) }
      }
    }
  }
}

private struct CanMorphKey: EnvironmentKey {
  static let defaultValue = false
}

extension EnvironmentValues {
  fileprivate var canMorph: Bool {
    get { self[CanMorphKey.self] }
    set { self[CanMorphKey.self] = newValue }
  }
}

private struct MorphLook {
  let title: String
  let details: String?
  let pictureRatio: CGFloat
  let picture: AnyView?
  let content: AnyView
}

private struct Morph {
  let id: Namespace.ID
  let place: Anchor<CGRect>
  let look: MorphLook
  let close: () -> Void
}

private struct MorphOpen: PreferenceKey {
  static var defaultValue: Morph? { nil }
  static func reduce(value: inout Morph?, nextValue: () -> Morph?) { value = value ?? nextValue() }
}

/// The picture and the title, from the card at 0 to the dialog at 1.
private struct MorphHead: View {
  let look: MorphLook
  let share: CGFloat

  var body: some View {
    VStack(alignment: .leading, spacing: 0) {
      if let picture = look.picture {
        Color.clear.aspectRatio(look.pictureRatio, contentMode: .fit).overlay { picture }.clipped()
      }
      VStack(alignment: .leading, spacing: 2) {
        Text(look.title).font(share > 0.5 ? .title3.weight(.semibold) : .headline).foregroundStyle(LiteTokens.Color.fg)
        if let details = look.details { Text(details).foregroundStyle(LiteTokens.Color.fgMuted) }
      }
      .multilineTextAlignment(.leading)
      .padding(LiteTokens.Space.s4.to(LiteTokens.Space.s6, share))
      .frame(maxWidth: .infinity, alignment: .leading)
    }
  }
}

private struct MorphCard: View {
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.liteNavigationLabels) private var labels
  let morph: Morph
  let from: CGRect
  let room: CGSize
  @State private var isGrown = false
  @State private var isClosing = false
  @State private var height: CGFloat = 0

  var body: some View {
    ZStack(alignment: .topLeading) {
      // Measures how high the open dialog is.
      inside(1).frame(width: width).fixedSize(horizontal: false, vertical: true).hidden()
        .background(GeometryReader { size in Color.clear.onAppear { grow(size.size.height) }.onChange(of: size.size.height) { height = $0 } })
        .accessibilityHidden(true)
        .allowsHitTesting(false)
      Stepwise(share: isGrown ? 1 : 0) { card($0) }
    }
  }

  private var width: CGFloat { min(room.width - LiteTokens.Space.s4 * 2, 480) }

  private func card(_ share: CGFloat) -> some View {
    let shape = RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous)
    let full = min(room.height - LiteTokens.Space.s4 * 2, height)
    let to = CGRect(x: (room.width - width) / 2, y: (room.height - full) / 2, width: width, height: full)
    let way = reduceMotion ? 1 : share
    let now = CGRect(
      x: from.minX.to(to.minX, way), y: from.minY.to(to.minY, way), width: from.width.to(to.width, way), height: from.height.to(to.height, way)
    )
    return ZStack(alignment: .topLeading) {
      LiteTokens.Color.materialScrim.ignoresSafeArea().opacity(share).onTapGesture(perform: close).accessibilityHidden(true)
      ScrollView { inside(way) }
        .scrollDisabled(height <= full)
        .frame(width: max(0, now.width), height: max(0, now.height))
        .background(LiteTokens.Color.bg)
        .overlay(alignment: .topTrailing) {
          ChatIconButton(labels.closeOverlay, systemImage: "xmark", color: LiteTokens.Color.fg, action: close)
            .keyboardShortcut(.cancelAction)
            .background(LiteTokens.Color.bg, in: Circle())
            .padding(LiteTokens.Space.s2)
            .opacity(share)
        }
        .clipShape(shape)
        .overlay { shape.strokeBorder(LiteTokens.Color.line).allowsHitTesting(false) }
        .shadow(color: .black.opacity(0.16 * share), radius: 16, y: 6)
        .offset(x: now.minX, y: now.minY)
        .opacity(reduceMotion ? share : 1)
        .accessibilityElement(children: .contain)
        .accessibilityAddTraits(.isModal)
        .accessibilityAction(.escape, close)
    }
  }

  private func inside(_ share: CGFloat) -> some View {
    VStack(alignment: .leading, spacing: 0) {
      MorphHead(look: morph.look, share: share)
      VStack(alignment: .leading, spacing: LiteTokens.Space.s4) { morph.look.content }
        .foregroundStyle(LiteTokens.Color.fg)
        .padding([.horizontal, .bottom], LiteTokens.Space.s6)
        .opacity(share)
    }
    .frame(maxWidth: .infinity, alignment: .leading)
  }

  private var move: Animation { reduceMotion ? .easeOut(duration: LiteTokens.Platform.motionNormal) : LiteTokens.Spring.snappy }

  private func grow(_ size: CGFloat) {
    height = size
    withAnimation(move) { isGrown = true }
  }

  private func close() {
    guard !isClosing else { return }
    isClosing = true
    withAnimation(move) { isGrown = false }
    Task {
      try? await Task.sleep(nanoseconds: 350_000_000)
      morph.close()
    }
  }
}

private struct MorphSheet: View {
  @Environment(\.liteNavigationLabels) private var labels
  let look: MorphLook
  let close: () -> Void

  var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: 0) {
        MorphHead(look: look, share: 1)
        VStack(alignment: .leading, spacing: LiteTokens.Space.s4) { look.content }.padding([.horizontal, .bottom], LiteTokens.Space.s6)
      }
    }
    .overlay(alignment: .topTrailing) {
      ChatIconButton(labels.closeOverlay, systemImage: "xmark", color: LiteTokens.Color.fg, action: close)
        .keyboardShortcut(.cancelAction)
        .background(LiteTokens.Color.bg, in: Circle())
        .padding(LiteTokens.Space.s2)
    }
    .background(LiteTokens.Color.bg)
    #if os(macOS)
    .frame(width: 480, height: 480)
    #endif
  }
}

// MARK: - Image cropper

/// The picture of ``LiteImageCropper`` and the part people chose. Keep it in a `@StateObject`.
@MainActor
public final class LiteImageCropperState: ObservableObject {
  public let image: CGImage
  /// The width of the part divided by its height.
  public let aspect: CGFloat
  public let maxZoom: CGFloat
  /// From 1, where the picture just fills the frame, to ``maxZoom``.
  @Published public private(set) var zoom: CGFloat = 1
  @Published private var middle: CGPoint

  /// A `UIImage` or `NSImage` gives its `CGImage`. Draw a photo upright first: a `CGImage` doesn't know how the phone was held.
  public init(_ image: CGImage, aspect: CGFloat = 1, maxZoom: CGFloat = 4) {
    self.image = image
    self.aspect = aspect
    self.maxZoom = maxZoom
    middle = CGPoint(x: CGFloat(image.width) / 2, y: CGFloat(image.height) / 2)
  }

  private var part: CGSize {
    let width = min(CGFloat(image.width), CGFloat(image.height) * aspect) / zoom
    return CGSize(width: width, height: width / aspect)
  }

  /// The chosen part, in pixels of the picture.
  public var area: CGRect {
    CGRect(origin: CGPoint(x: middle.x - part.width / 2, y: middle.y - part.height / 2), size: part)
  }

  /// Zooms around the middle of the frame.
  public func zoom(to value: CGFloat) {
    zoom = value.between(1, maxZoom)
    move(by: .zero)
  }

  /// Moves the frame over the picture, in pixels of the picture.
  public func move(by: CGSize) {
    middle = CGPoint(
      x: (middle.x + by.width).between(part.width / 2, CGFloat(image.width) - part.width / 2),
      y: (middle.y + by.height).between(part.height / 2, CGFloat(image.height) - part.height / 2)
    )
  }

  /// A new picture with only the chosen part.
  public func crop() -> CGImage? { image.cropping(to: area.integral) }
}

/// Chooses the part of a picture to use. The frame stays and the picture moves under it: drag it, and zoom with two fingers or
/// the slider. The picture always fills the frame. Get the result from ``LiteImageCropperState/crop()``.
public struct LiteImageCropper: View {
  @Environment(\.liteNavigationLabels) private var labels
  @ObservedObject var state: LiteImageCropperState
  let isRound: Bool
  @State private var last = CGSize.zero
  @State private var isMoving = false
  @State private var startZoom: CGFloat?

  /// - Parameter isRound: a round frame, for profile pictures. The result itself is still a square.
  public init(_ state: LiteImageCropperState, isRound: Bool = false) {
    self.state = state
    self.isRound = isRound
  }

  public var body: some View {
    VStack(spacing: LiteTokens.Space.s3) {
      GeometryReader { room in stage(frame(in: room.size), room.size) }
        .frame(height: 288)
        .background(LiteTokens.Color.muted)
        .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Radius.lg, style: .continuous))
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(labels.picture)
        .accessibilityAddTraits(.isImage)
        .accessibilityAction(named: labels.moveLeft) { state.move(by: CGSize(width: state.area.width / 10, height: 0)) }
        .accessibilityAction(named: labels.moveRight) { state.move(by: CGSize(width: -state.area.width / 10, height: 0)) }
        .accessibilityAction(named: labels.moveUp) { state.move(by: CGSize(width: 0, height: state.area.width / 10)) }
        .accessibilityAction(named: labels.moveDown) { state.move(by: CGSize(width: 0, height: -state.area.width / 10)) }
      HStack(spacing: LiteTokens.Space.s3) {
        Text(labels.zoom).foregroundStyle(LiteTokens.Color.fg).accessibilityHidden(true)
        Slider(value: Binding { state.zoom } set: { state.zoom(to: $0) }, in: 1...state.maxZoom) { Text(labels.zoom) }
          .labelsHidden()
          .tint(LiteTokens.Color.primary)
      }
    }
  }

  private func frame(in room: CGSize) -> CGRect {
    let edge = LiteTokens.Space.s6 * 2
    let width = max(1, min(room.width - edge, (room.height - edge) * state.aspect))
    let height = width / state.aspect
    return CGRect(x: (room.width - width) / 2, y: (room.height - height) / 2, width: width, height: height)
  }

  private func stage(_ frame: CGRect, _ room: CGSize) -> some View {
    let area = state.area
    let scale = frame.width / area.width
    let hole = isRound ? Path(ellipseIn: frame) : Path(roundedRect: frame, cornerRadius: LiteTokens.Radius.sm)
    var around = Path(CGRect(origin: .zero, size: room))
    around.addPath(hole)
    var thirds = Path()
    for third in 1...2 {
      let x = frame.minX + frame.width * CGFloat(third) / 3
      let y = frame.minY + frame.height * CGFloat(third) / 3
      thirds.move(to: CGPoint(x: x, y: frame.minY))
      thirds.addLine(to: CGPoint(x: x, y: frame.maxY))
      thirds.move(to: CGPoint(x: frame.minX, y: y))
      thirds.addLine(to: CGPoint(x: frame.maxX, y: y))
    }
    return ZStack(alignment: .topLeading) {
      Image(decorative: state.image, scale: 1)
        .resizable()
        .frame(width: CGFloat(state.image.width) * scale, height: CGFloat(state.image.height) * scale)
        .offset(x: frame.minX - area.minX * scale, y: frame.minY - area.minY * scale)
      around.fill(LiteTokens.Color.bg.opacity(0.7), style: FillStyle(eoFill: true))
      thirds.stroke(LiteTokens.Primitive.white.opacity(0.7), lineWidth: 1)
        .clipShape(hole)
        .opacity(isMoving ? 1 : 0)
        .animation(.easeOut(duration: LiteTokens.Platform.motionNormal), value: isMoving)
      hole.stroke(LiteTokens.Primitive.white, lineWidth: 2)
    }
    .frame(width: room.width, height: room.height, alignment: .topLeading)
    .contentShape(Rectangle())
    .gesture(
      DragGesture(minimumDistance: 1)
        .onChanged { drag in
          isMoving = true
          state.move(by: CGSize(width: -(drag.translation.width - last.width) / scale, height: -(drag.translation.height - last.height) / scale))
          last = drag.translation
        }
        .onEnded { _ in
          isMoving = false
          last = .zero
        }
    ) {
      isMoving = false
      last = .zero
    }
    .gesture(
      MagnificationGesture()
        .onChanged { value in
          if startZoom == nil { startZoom = state.zoom }
          state.zoom(to: (startZoom ?? 1) * value)
        }
        .onEnded { _ in startZoom = nil },
      isSimultaneous: true
    ) { startZoom = nil }
  }
}
