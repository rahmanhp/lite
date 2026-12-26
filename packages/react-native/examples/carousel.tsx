import { Image } from "react-native";
import { Carousel } from "@/components/ui/carousel";

<Carousel aria-label="Photos of the room" perView={3}>
  {photos.map((photo) => (
    <Image key={photo.src} source={{ uri: photo.src }} alt={photo.alt} style={{ height: 120 }} />
  ))}
</Carousel>
