import { MessageActions } from "@/components/ui/message-actions";
import { Message } from "@/components/ui/message";

<Message from="user">What should I do first?</Message>
<Message status={isWriting ? "writing" : "done"} actions={<MessageActions text={reply} />}>
  {reply}
</Message>
