import { type ComponentRef, useRef } from "react";
import type { View } from "react-native";
import { AnimatedBeam } from "@/components/ui/animated-beam";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";

const box = useRef<ComponentRef<typeof View>>(null);
const files = useRef<ComponentRef<typeof View>>(null);
const app = useRef<ComponentRef<typeof View>>(null);

<Box row justify="between" ref={box}>
  <Box ref={files}>
    <Text>Files</Text>
  </Box>
  <Box ref={app}>
    <Text>App</Text>
  </Box>
  <AnimatedBeam container={box} from={files} to={app} curve={40} />
</Box>
