import { Conversation } from "@/components/ui/conversation";
import { Message } from "@/components/ui/message";

<Conversation key={chat.id} empty={<Welcome />} onReachStart={loadOlder}>
  {messages.map((message) => (
    <Message key={message.id} from={message.from}>
      {message.text}
    </Message>
  ))}
</Conversation>
