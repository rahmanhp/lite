import LiteDS
import LiteDSComponents
import SwiftUI

/// A shape of the pictures in ``LiteImageStudioBlock``. `ratio` is the width divided by the height.
public struct LiteImageShape: Hashable, Sendable {
  public var name: String
  public var ratio: CGFloat

  public init(_ name: String, ratio: CGFloat) {
    self.name = name
    self.ratio = ratio
  }
}

/// What ``LiteImageStudioBlock`` asks for.
public struct LiteImageRequest: Hashable, Sendable {
  public var prompt: String
  public var shape: LiteImageShape
  public var style: String

  public init(prompt: String, shape: LiteImageShape, style: String) {
    self.prompt = prompt
    self.shape = shape
    self.style = style
  }
}

/// The words of ``LiteImageStudioBlock``. The defaults are an example: replace them with your own.
public struct LiteImageStudioContent {
  public var title = "Image studio"
  public var prompt = "Describe the picture"
  public var shape = "Shape"
  public var shapes = [
    LiteImageShape("Square", ratio: 1),
    LiteImageShape("Wide", ratio: 4 / 3),
    LiteImageShape("Tall", ratio: 3 / 4),
  ]
  public var style = "Style"
  public var styles = ["Flat", "Painted", "Photo"]
  public var create = "Create 4 pictures"
  public var creating = "Creating"
  public var stop = "Stop"
  public var pick = "Pick one to go on with."
  public var picked: (_ name: String) -> String = { "Picked: \($0)" }
  public var more = "Make more like it"
  public var download = "Download"

  public init() {
    #if os(macOS)
    title = "Image Studio"
    create = "Create 4 Pictures"
    more = "Make More Like It"
    download = "Download…"
    #endif
  }
}

/// Pictures from a description: the words, the shape and the style, then the results to pick from. In a wide window the results
/// stay beside the choices.
public struct LiteImageStudioBlock: View {
  @State private var shape = 0
  @State private var style = 0

  private var words: String { prompt.trimmingCharacters(in: .whitespacesAndNewlines) }
  private var chosen: LiteGeneratedImage? { images.first { $0.id == selection } }
  @State private var prompt: String
  @Binding var selection: String?
  let images: [LiteGeneratedImage]
  let isCreating: Bool
  let content: LiteImageStudioContent
  let onCreate: (_ request: LiteImageRequest) -> Void
  let onStop: () -> Void
  let onMore: (_ imageID: String) -> Void
  let onDownload: (_ imageID: String) -> Void

  /// - Parameters:
  ///   - images: the pictures, also while they are made. Leave it empty until the first ones are asked for.
  ///   - isCreating: pictures are being made: Create becomes Stop.
  public init(
    images: [LiteGeneratedImage],
    isCreating: Bool = false,
    prompt: String = "Quiet hills for the cover of our yearly report",
    selection: Binding<String?>,
    content: LiteImageStudioContent = LiteImageStudioContent(),
    onCreate: @escaping (_ request: LiteImageRequest) -> Void,
    onStop: @escaping () -> Void,
    onMore: @escaping (_ imageID: String) -> Void,
    onDownload: @escaping (_ imageID: String) -> Void
  ) {
    self.images = images
    self.isCreating = isCreating
    _prompt = State(initialValue: prompt)
    _selection = selection
    self.content = content
    self.onCreate = onCreate
    self.onStop = onStop
    self.onMore = onMore
    self.onDownload = onDownload
  }

  public var body: some View {
    GeometryReader { space in
      let isWide = space.size.width >= 560
      ScrollView {
        Group {
          if isWide {
            HStack(alignment: .top, spacing: LiteTokens.Space.s6) {
              choices.frame(width: 224)
              results
            }
          } else {
            VStack(alignment: .leading, spacing: LiteTokens.Space.s6) {
              choices
              results
            }
          }
        }
        .padding(LiteTokens.Space.s4)
        .frame(maxWidth: 880)
        .frame(maxWidth: .infinity)
      }
    }
    .foregroundStyle(LiteTokens.Color.fg)
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  private var choices: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
        Text(content.prompt).font(.callout.weight(.medium)).accessibilityHidden(true)
        TextField(content.prompt, text: $prompt, prompt: Text(""), axis: .vertical)
          .lineLimit(3...6)
          .labelsHidden()
          .padding(.vertical, LiteTokens.Space.s2)
          .liteTextField()
      }
      choice(content.shape, content.shapes.map(\.name), $shape)
      choice(content.style, content.styles, $style)
      if isCreating {
        Button(action: onStop) { Text(content.stop).frame(maxWidth: .infinity) }.buttonStyle(.lite(.tinted))
      } else {
        Button {
          onCreate(LiteImageRequest(prompt: words, shape: content.shapes[shape], style: content.styles[style]))
        } label: {
          Label(content.create, systemImage: "sparkles").frame(maxWidth: .infinity)
        }
        .buttonStyle(.lite)
        .disabled(words.isEmpty)
      }
    }
  }

  private func choice(_ title: String, _ options: [String], _ selection: Binding<Int>) -> some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
      Text(title).font(.callout.weight(.medium)).accessibilityHidden(true)
      Picker(title, selection: selection) {
        ForEach(options.indices, id: \.self) { Text(options[$0]).tag($0) }
      }
      .labelsHidden()
      .litePicker(.segmented)
      .disabled(isCreating)
    }
  }

  @ViewBuilder private var results: some View {
    if !images.isEmpty {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
        LiteImageGeneration(images, ratio: content.shapes[shape].ratio, selection: isCreating ? nil : $selection)
        Text(isCreating ? content.creating : chosen.map { content.picked($0.description) } ?? content.pick)
          .foregroundStyle(LiteTokens.Color.fgMuted)
          .accessibilityAddTraits(.updatesFrequently)
        if let chosen, !isCreating {
          HStack(spacing: LiteTokens.Space.s2) {
            Button(content.more) { onMore(chosen.id) }.buttonStyle(.lite(.bordered))
            Button(content.download) { onDownload(chosen.id) }.buttonStyle(.lite)
          }
        }
      }
    }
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
