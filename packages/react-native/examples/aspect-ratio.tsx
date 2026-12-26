import { Image } from "react-native";
import { AspectRatio } from "@/components/ui/aspect-ratio";

<AspectRatio ratio={16 / 9}>
  <Image source={{ uri: "https://example.com/cover.jpg" }} alt="The team at work" style={{ width: "100%", height: "100%" }} />
</AspectRatio>
