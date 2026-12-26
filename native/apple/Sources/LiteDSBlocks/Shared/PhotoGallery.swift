import LiteDS
import LiteDSComponents
import SwiftUI

/// A photo in ``LitePhotoGalleryBlock``.
public struct LiteGalleryPhoto: Identifiable {
  public var image: Image
  /// says what the photo shows.
  public var description: String
  public var caption: String
  /// a place in the tags of the content.
  public var tag: Int

  public init(image: Image, description: String, caption: String, tag: Int) {
    self.image = image
    self.description = description
    self.caption = caption
    self.tag = tag
  }

  public var id: String { description }
  
  /// The example photos: drawings, so the example needs no files.
  public static let examples = [
    LiteGalleryPhoto(
      image: hills([0xDFEAFF, 0xFFF5EC, 0x6C9AFF, 0x0833AF], sun: 0.48),
      description: "First light over the hills", caption: "Monday, 5:40", tag: 0
    ),
    LiteGalleryPhoto(
      image: hills([0xECF9FF, 0xFEE4CF, 0x7BD38F, 0x006C2F], sun: 0.22),
      description: "Green hills at noon", caption: "Tuesday, 12:10", tag: 1
    ),
    LiteGalleryPhoto(
      image: hills([0xFBCBA3, 0xFFF4F2, 0xFF9E93, 0x660005], sun: 0.5),
      description: "A red evening", caption: "Wednesday, 17:55", tag: 2
    ),
    LiteGalleryPhoto(
      image: hills([0x02165A, 0xDFEAFF, 0x0D41DA, 0x052482], sun: 0.25),
      description: "The moon above the valley", caption: "Thursday, 21:30", tag: 2
    ),
    LiteGalleryPhoto(
      image: hills([0x65CBF1, 0xFFFFFF, 0x3BBA63, 0x006C2F], sun: 0.28),
      description: "A clear afternoon", caption: "Saturday, 14:45", tag: 1
    ),
  ]
  
  /// Stands in for a real photo: the colors of the sky, the sun, the far hill and the near one.
  private static func hills(_ colors: [UInt32], sun height: CGFloat) -> Image {
    let size = CGSize(width: 1200, height: 1200)
    return Image(size: size) { context in
      let paint = colors.map { hex in
        GraphicsContext.Shading.color(
          Color(red: Double(hex >> 16 & 255) / 255, green: Double(hex >> 8 & 255) / 255, blue: Double(hex & 255) / 255)
        )
      }
      context.fill(Path(CGRect(origin: .zero, size: size)), with: paint[0])
      context.fill(Path(ellipseIn: CGRect(x: 684, y: size.height * height - 132, width: 264, height: 264)), with: paint[1])
      context.fill(hill(size, from: 0.68, by: 0.44, to: 0.57), with: paint[2])
      context.fill(hill(size, from: 0.83, by: 0.64, to: 0.75), with: paint[3])
    }
  }
  
  private static func hill(_ size: CGSize, from left: CGFloat, by top: CGFloat, to right: CGFloat) -> Path {
    Path { path in
      path.move(to: CGPoint(x: 0, y: left * size.height))
      path.addCurve(
        to: CGPoint(x: size.width, y: right * size.height),
        control1: CGPoint(x: size.width * 0.3, y: top * size.height),
        control2: CGPoint(x: size.width * 0.6, y: right * size.height * 1.2)
      )
      path.addLine(to: CGPoint(x: size.width, y: size.height))
      path.addLine(to: CGPoint(x: 0, y: size.height))
      path.closeSubpath()
    }
  }
}

/// The words of ``LitePhotoGalleryBlock``. The defaults are an example: replace them with your own.
public struct LitePhotoGalleryContent {
  public var title = "A week in the hills"
  public var lead = "Five photos, December 2026"
  public var open: (_ photo: String) -> String = { "Open \($0)" }
  public var tags = ["Morning", "Day", "Evening"]

  public init() {
    #if os(macOS)
    title = "A Week in the Hills"
    #endif
  }
}

/// Photos in a grid with a large first one. A tap opens a photo in full, and people swipe to the next.
public struct LitePhotoGalleryBlock: View {
  @State private var tag: Int?
  @State private var open: Int?
  let photos: [LiteGalleryPhoto]
  let content: LitePhotoGalleryContent

  /// - Parameter photos: start with ``LiteGalleryPhoto/examples``.
  public init(
    photos: [LiteGalleryPhoto],
    content: LitePhotoGalleryContent = LitePhotoGalleryContent()
  ) {
    self.photos = photos
    self.content = content
  }

  public var body: some View {
    let shown = photos.filter { tag == nil || $0.tag == tag }
    GeometryReader { box in
      let isWide = box.size.width >= 680
      ScrollView {
        VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
          Text(content.lead).foregroundStyle(LiteTokens.Color.fgMuted)
          LiteFilterChips(onClear: tag == nil ? nil : { tag = nil }) {
            ForEach(content.tags.indices, id: \.self) { index in
              LiteFilterChip(content.tags[index], isOn: Binding { tag == index } set: { tag = $0 ? index : nil })
            }
          }
          if let first = shown.first { tile(first, at: 0, shape: isWide ? 2.4 : 1.5) }
          let columns = Array(repeating: GridItem(.flexible(), spacing: LiteTokens.Space.s2), count: isWide ? 4 : 2)
          LazyVGrid(columns: columns, spacing: LiteTokens.Space.s2) {
            ForEach(Array(shown.enumerated().dropFirst()), id: \.element.id) { index, photo in tile(photo, at: index, shape: 1) }
          }
        }
        .padding(isWide ? LiteTokens.Space.s6 : LiteTokens.Space.s4)
        .frame(maxWidth: 1120)
        .frame(maxWidth: .infinity)
      }
    }
    .background(LiteTokens.Color.bg)
    .liteLightbox(shown.map { LiteLightboxPicture($0.image, description: $0.description, caption: $0.caption) }, index: $open)
    .blockTitle(content.title)
  }

  private func tile(_ photo: LiteGalleryPhoto, at index: Int, shape: CGFloat) -> some View {
    Button { open = index } label: {
      Color.clear
        .aspectRatio(shape, contentMode: .fit)
        .overlay { photo.image.resizable().scaledToFill() }
        .clipShape(RoundedRectangle(cornerRadius: LiteTokens.Platform.radiusCard, style: .continuous))
        .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .accessibilityLabel(content.open(photo.description))
  }
}

extension View {
  /// The title of a screen on iOS, of the window on macOS.
  fileprivate func blockTitle(_ title: String) -> some View {
    #if os(iOS)
    liteNavigationBar(title, largeTitle: false)
    #else
    navigationTitle(title)
    #endif
  }
}
