import { SunStrokeIcon } from "@liteds/icons-react-native";
import { Image } from "react-native";
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";

<BentoGrid>
  <BentoCard columns={2} title="At home on every screen" description="From a phone to a wide display.">
    <Image source={{ uri: src }} alt="" style={{ height: 120 }} />
  </BentoCard>
  <BentoCard title="Light and dark" description="Both come from the same tokens." icon={<SunStrokeIcon />} />
</BentoGrid>
