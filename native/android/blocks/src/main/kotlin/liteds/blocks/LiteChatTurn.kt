package liteds.blocks



/** One turn of a chat with an assistant, in the AI chat blocks. */
public data class LiteChatTurn(val id: String, val text: String, val isFromUser: Boolean = false)
