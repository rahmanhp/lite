import LiteDS
import LiteDSComponents
import SwiftUI

/// A note in ``LiteNoteEditorBlock``.
public struct LiteNote: Identifiable, Equatable, Sendable {
  public var id: String
  /// the id of its folder.
  public var folder: String
  public var title: String
  public var text: LiteRichText

  public init(id: String, folder: String, title: String, text: LiteRichText = LiteRichText()) {
    self.id = id
    self.folder = folder
    self.title = title
    self.text = text
  }

  /// The example notes.
  public static let examples = [
    LiteNote(
      id: "kickoff",
      folder: "team",
      title: "Kickoff, spring campaign",
      text: LiteRichText(
        html: "<p>Goal: <strong>500 new sign-ups</strong> before the end of March.</p><ul><li>Dina writes the page</li>"
          + "<li>Bima plans the letters</li><li>Nadia sets up the numbers</li></ul><p>We meet again on Thursday.</p>"
      )
    ),
    LiteNote(
      id: "retro", folder: "team", title: "What went well", text: LiteRichText(html: "<p>The checklist saved us a day.</p>")
    ),
    LiteNote(
      id: "ideas", folder: "own", title: "Ideas for later",
      text: LiteRichText(html: "<p>A page that shows every change of the year.</p>")
    ),
  ]
}

/// The words of ``LiteNoteEditorBlock``. The defaults are an example: replace them with your own.
public struct LiteNoteEditorContent {
  public var title = "Notes"
  public var add = "New note"
  public var untitled = "Untitled"
  public var name = "Title"
  public var text = "Text of the note"
  public var placeholder = "Write something"
  public var saving = "Saving"
  public var saved = "Saved"
  public var nothingOpen = "Choose a note to read it here."
  public var folders = [(id: "team", name: "Team"), (id: "own", name: "Only you")]

  public init() {
    #if os(macOS)
    add = "New Note"
    folders = [(id: "team", name: "Team"), (id: "own", name: "Only You")]
    #endif
  }
}

/// Notes in folders: the list and the open note side by side on iPad and Mac, one after the other on iPhone. The title is edited
/// in place, and saving happens by itself.
public struct LiteNoteEditorBlock: View {
  @Binding var notes: [LiteNote]
  @State private var openID: String?
  let isSaving: Bool
  let content: LiteNoteEditorContent

  /// - Parameters:
  ///   - notes: start with ``LiteNote/examples``. Save them a moment after people stop typing.
  ///   - isSaving: true while the last change is on its way.
  ///   - openID: the note that is open first.
  public init(
    notes: Binding<[LiteNote]>,
    isSaving: Bool,
    openID: String? = nil,
    content: LiteNoteEditorContent = LiteNoteEditorContent()
  ) {
    _notes = notes
    self.isSaving = isSaving
    _openID = State(initialValue: openID)
    self.content = content
  }

  public var body: some View {
    NavigationSplitView {
      List(selection: $openID) {
        ForEach(content.folders, id: \.id) { folder in
          Section(folder.name) {
            ForEach(notes.filter { $0.folder == folder.id }) { note in
              NavigationLink(value: note.id) {
                Label(note.title.isEmpty ? content.untitled : note.title, systemImage: "doc.text").lineLimit(1)
              }
            }
          }
        }
      }
      .liteList(.sidebar)
      .toolbar {
        Button(action: add) { Label(content.add, systemImage: "square.and.pencil") }.help(content.add)
      }
      #if os(iOS)
      .liteNavigationBar(content.title)
      #else
      .navigationSplitViewColumnWidth(min: 200, ideal: 240)
      #endif
    } detail: {
      if let index = notes.firstIndex(where: { $0.id == openID }) {
        open(index).id(notes[index].id)
      } else {
        Text(content.nothingOpen)
          .foregroundStyle(LiteTokens.Color.fgMuted)
          .frame(maxWidth: .infinity, maxHeight: .infinity)
          .background(LiteTokens.Color.bg)
          .blockTitle(content.title)
      }
    }
    .navigationSplitViewStyle(.balanced)
  }

  private func open(_ index: Int) -> some View {
    ScrollView {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
        LiteStatusIndicator(
          isSaving ? content.saving : content.saved,
          tone: isSaving ? .blue : .green,
          pulses: isSaving,
          isSmall: true
        )
        LiteInlineEdit(
          content.name,
          text: notes[index].title,
          placeholder: content.untitled,
          font: .title2.weight(.semibold)
        ) { title in
          notes[index].title = title
          return true
        }
        LiteRichTextEditor(content.text, text: $notes[index].text, placeholder: content.placeholder)
      }
      .foregroundStyle(LiteTokens.Color.fg)
      .padding(LiteTokens.Space.s4)
      .frame(maxWidth: 720)
      .frame(maxWidth: .infinity)
    }
    .background(LiteTokens.Color.bg)
    .blockTitle(content.title)
  }

  /// A new note goes in the last folder.
  private func add() {
    let note = LiteNote(id: UUID().uuidString, folder: content.folders.last?.id ?? "", title: "")
    notes.append(note)
    openID = note.id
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
