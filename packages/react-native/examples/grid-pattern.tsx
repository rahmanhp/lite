import { Box } from "@/components/ui/box";
import { GridPattern } from "@/components/ui/grid-pattern";
import { Text } from "@/components/ui/text";

<Box style={{ overflow: "hidden" }}>
  <GridPattern
    squares={[
      [2, 1],
      [6, 3],
    ]}
    pulse
  />
  <Text>…</Text>
</Box>
