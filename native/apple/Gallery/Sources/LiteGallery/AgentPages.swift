import LiteDS
import LiteDSComponents
import SwiftUI

struct AgentPage: View {
  static let names = [
    "agent-plan", "agent-queue", "agent-runs", "agent-code", "agent-errors", "agent-panels", "agent-voice", "agent-images", "agent-workflow",
  ]
  let name: String

  var body: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      switch name {
      case "agent-queue": queue
      case "agent-runs": runs
      case "agent-code": code
      case "agent-errors": errors
      case "agent-panels": panels
      case "agent-voice": voice
      case "agent-images": images
      case "agent-workflow": workflow
      default: plan
      }
    }
    .padding(LiteTokens.Space.s4)
  }

  @ViewBuilder
  private var plan: some View {
    LitePlan(
      "Move the shop to a new server",
      steps: [
        LitePlanStep(id: "1", title: "Copy the data", details: "About 2 GB, the shop stays open"),
        LitePlanStep(id: "2", title: "Test every page"),
        LitePlanStep(id: "3", title: "Switch the address"),
      ],
      summary: "Three steps, about an hour.",
      onStart: {},
      onEdit: {}
    )
    LiteTaskList([
      LiteTask(id: "1", title: "Read the brief", status: .done),
      LiteTask(id: "2", title: "Compare the prices", status: .running, details: "Page 3 of 8"),
      LiteTask(id: "3", title: "Pick a hotel", status: .waiting),
      LiteTask(id: "4", title: "Book the train", status: .error, details: "The card was refused"),
      LiteTask(id: "5", title: "Find a museum", status: .skipped),
      LiteTask(id: "6", title: "Write the summary"),
    ])
  }

  @ViewBuilder
  private var queue: some View {
    LiteCheckpoint("Before the redesign", details: "9:41", onRestore: {})
    LiteCheckpoint("After the redesign", isRestored: true)
    LiteQueue(
      .constant([
        LiteQueueItem(id: "1", text: "Make the header smaller"),
        LiteQueueItem(id: "2", text: "Then check it on a phone", details: "1 image"),
      ]),
      onSendNow: { _ in },
      onEdit: { _ in }
    )
    LiteAgentCard(
      "Researcher",
      role: "Finds and compares sources",
      status: .running,
      activity: "Reading 4 pages about Kyoto",
      tools: ["Search", "Browser", "Files"],
      facts: [LiteAgentFact("Tokens", value: "12.4k"), LiteAgentFact("Time", value: "1m 12s")]
    ) {
      Button("Stop") {}.buttonStyle(.lite(.bordered))
    }
    LiteAgentCard("Writer", role: "Writes the final text")
  }

  @ViewBuilder
  private var runs: some View {
    LiteSubagentTree(
      [
        LiteAgentNode(
          id: "lead", name: "Lead", status: .running, task: "Plans the trip", time: "2m 4s",
          children: [
            LiteAgentNode(
              id: "research", name: "Research", status: .done, task: "Found 12 places", time: "48s",
              children: [LiteAgentNode(id: "web", name: "Web search", status: .done, time: "31s")]
            ),
            LiteAgentNode(id: "book", name: "Booking", status: .error, task: "The site did not answer", time: "12s"),
            LiteAgentNode(id: "write", name: "Writer", task: "Waits for the others"),
          ]
        )
      ],
      selection: "research",
      onSelect: { _ in }
    )
    LiteRunTimeline(
      [
        LiteRunSpan(id: "1", name: "Plan the work", start: 0, end: 1.8, kind: .model),
        LiteRunSpan(id: "2", name: "Research", start: 1.8, end: 7.2, kind: .agent),
        LiteRunSpan(id: "3", name: "Search the web", start: 2.1, end: 4.6, depth: 1, details: "12 results"),
        LiteRunSpan(id: "4", name: "Open a page", start: 4.6, end: 5.1, depth: 1, hasFailed: true),
        LiteRunSpan(id: "5", name: "Allow the payment", start: 7.2, end: 9.4, kind: .wait),
        LiteRunSpan(id: "6", name: "Write the answer", start: 9.4, kind: .model),
      ],
      now: 11.6
    )
  }

  @ViewBuilder
  private var code: some View {
    let before = "struct Cart {\n  var items: [Item]\n\n  func total() -> Int {\n    var sum = 0\n    return sum\n  }\n}\n"
    let after = "struct Cart {\n  var items: [Item]\n\n  func total() -> Int {\n    return items.sum\n  }\n}\n"
    LiteDiffViewer("Sources/Shop/Cart.swift", before: before, after: after, onViewChange: { _ in }, context: 1, status: .waiting)
    LiteDiffViewer("Sources/Shop/Cart.swift", before: before, after: after, view: .sideBySide, context: 1, status: .accepted)
    LiteTerminal(
      [
        LiteTerminalEntry(
          id: "1", command: "swift test", output: "\u{1B}[32m✓\u{1B}[0m 18 passed\n\u{1B}[31m✗\u{1B}[0m 1 failed\n\u{1B}[90mCartTests\u{1B}[0m", exitCode: 1
        ),
        LiteTerminalEntry(id: "2", command: "swift build", output: "Building for debugging"),
      ],
      title: "~/shop"
    )
  }

  @ViewBuilder
  private var errors: some View {
    LiteStackTrace(
      """
      Fatal error: ShopError: The cart is empty
      0   Shop         0x0000000104a3 Cart.total() + 44
      1   Shop         0x0000000104b8 Checkout.pay() + 120
      2   SwiftUI      0x00000001a2f0 closure #1 + 88
      3   UIKitCore    0x00000001a4c4 -[UIApplication sendAction:] + 100
      """,
      excerpt: LiteStackExcerpt("func total() throws -> Int {\n  guard !items.isEmpty else { throw ShopError.empty }\n  return items.sum", start: 11, line: 12),
      onOpen: { _ in }
    )
    LiteTestResults(
      [
        LiteTestSuite("CartTests", tests: [
          LiteTestCase(id: "1", name: "Adds an item", status: .passed, seconds: 0.012),
          LiteTestCase(id: "2", name: "Removes an item", status: .failed, seconds: 0.031, error: "Expected 1 item, got 2"),
          LiteTestCase(id: "3", name: "Keeps the total", status: .passed, seconds: 0.008),
          LiteTestCase(id: "4", name: "Pays by card", status: .skipped),
        ])
      ],
      onRerun: {}
    )
  }

  @ViewBuilder
  private var panels: some View {
    LiteArtifactPanel(
      "Landing page", details: "Web page", code: "<h1>Kyoto</h1>", version: .constant(1), versions: 3, isFullScreen: .constant(false), onDownload: {}, onClose: {}
    ) {
      Text("Three days in Kyoto").padding(LiteTokens.Space.s4)
    }
    .frame(height: 260)
    LiteArtifactPanel("Budget", code: "Hotel, train, food", isWriting: true, onClose: {}).frame(height: 170)
    LiteWebPreview("Shop", page: .html(""), address: "localhost:3000", status: .error, onOpen: {}).frame(height: 230)
  }

  @ViewBuilder
  private var voice: some View {
    LiteVoiceInput(.idle, onStart: {}, onCancel: {}, onFinish: {})
    LiteVoiceInput(.listening, level: 0.7, onStart: {}, onCancel: {}, onFinish: {})
    LiteVoiceInput(.processing, onStart: {}, onCancel: {}, onFinish: {})
    LiteVoiceInput(.error, onStart: {}, onCancel: {}, onFinish: {})
    HStack(spacing: LiteTokens.Space.s6) {
      LiteVoiceOrb(.speaking, level: 0.6, showsLabel: true)
      LiteVoiceOrb(.idle, size: .small)
    }
    LiteTranscript(
      [
        LiteTranscriptSegment(id: "1", speaker: "Maya", start: 0, end: 4, text: "Shall we look at the plan for Kyoto?"),
        LiteTranscriptSegment(id: "2", speaker: "Tom", start: 5, end: 11, text: "Yes. I would start with the temples in the east."),
        LiteTranscriptSegment(id: "3", speaker: "Tom", start: 11, end: 14, text: "They are quiet before eight."),
        LiteTranscriptSegment(id: "4", speaker: "Maya", start: 15, end: 18, text: "Good idea."),
      ],
      time: 8,
      onSeek: { _ in }
    )
  }

  @ViewBuilder
  private var images: some View {
    LiteImageGeneration(
      [
        LiteGeneratedImage(id: "1", description: "Mountains", image: Image(systemName: "mountain.2.fill")),
        LiteGeneratedImage(id: "2", description: "A tree", image: Image(systemName: "tree.fill")),
        LiteGeneratedImage(id: "3", description: "A house", status: .creating, progress: 0.4),
        LiteGeneratedImage(id: "4", description: "A river", status: .error),
      ],
      prompt: "A quiet street in Kyoto at sunrise",
      ratio: 4 / 3,
      selection: .constant("1"),
      onDownload: { _ in },
      onRetry: { _ in }
    )
  }

  @ViewBuilder
  private var workflow: some View {
    LiteWorkflowCanvas(
      [
        LiteWorkflowStep(id: "a", title: "New order", details: "Trigger", status: .done, systemImage: "cart"),
        LiteWorkflowStep(id: "b", title: "Check the stock", details: "Tool", status: .done),
        LiteWorkflowStep(id: "c", title: "Ask the manager", details: "Over €500", status: .waiting),
        LiteWorkflowStep(id: "d", title: "Write the email", details: "Model", status: .running),
        LiteWorkflowStep(id: "e", title: "Send it"),
      ],
      links: [
        LiteWorkflowLink(from: "a", to: "b"),
        LiteWorkflowLink(from: "b", to: "c", label: "Large"),
        LiteWorkflowLink(from: "b", to: "d", label: "Small"),
        LiteWorkflowLink(from: "c", to: "e"),
        LiteWorkflowLink(from: "d", to: "e"),
      ],
      selection: "d",
      onSelect: { _ in }
    )
    .frame(height: 480)
  }
}
