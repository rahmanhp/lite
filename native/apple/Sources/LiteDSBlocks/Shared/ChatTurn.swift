/// One turn of a chat with an assistant, in the AI chat blocks.
public struct LiteChatTurn: Identifiable, Equatable {
  public var id: String
  public var text: String
  public var isFromUser: Bool

  public init(id: String, text: String, isFromUser: Bool = false) {
    self.id = id
    self.text = text
    self.isFromUser = isFromUser
  }
}
