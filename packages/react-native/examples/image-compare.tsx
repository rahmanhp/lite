import { Image } from "react-native";
import { ImageCompare } from "@/components/ui/image-compare";

<ImageCompare
  before={<Image source={{ uri: "https://example.com/old.jpg" }} alt="The kitchen with brown tiles" style={{ width: "100%", height: "100%" }} />}
  after={<Image source={{ uri: "https://example.com/new.jpg" }} alt="The kitchen with white walls" style={{ width: "100%", height: "100%" }} />}
/>
