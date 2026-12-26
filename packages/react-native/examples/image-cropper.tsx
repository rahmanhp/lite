import { useState } from "react";
import { Button } from "@/components/ui/button";
import { type CropArea, ImageCropper } from "@/components/ui/image-cropper";

const [area, setArea] = useState<CropArea>();

<ImageCropper src={src} round onCropChange={setArea} />
{/* `area` is in pixels of the photo: cut it with expo-image-manipulator, or on your server */}
<Button onPress={() => upload(src, area)}>Use this photo</Button>
