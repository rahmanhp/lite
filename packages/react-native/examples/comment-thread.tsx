import { CommentThread } from "@/components/ui/comment-thread";

<CommentThread
  comments={comments}
  me={me}
  people={team}
  onReply={(text, mentioned) => send(text, mentioned)}
  resolved={resolved}
  onResolvedChange={setResolved}
/>
