import { VideoPlayer } from "@/components/ui/video-player";

<VideoPlayer src="https://example.com/tour.mp4" title="A tour of the app" />

{/* A film in the app itself */}
<VideoPlayer src={require("./tour.mp4")} title="A tour of the app" />
