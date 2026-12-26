import { Box } from "@/components/ui/box";
import { SourceMark, Sources } from "@/components/ui/sources";
import { Text } from "@/components/ui/text";

<Box>
  <Text>Start with one goal and one date.</Text>
  <SourceMark source={sources[0]} number={1} />
</Box>
<Sources items={sources} />
