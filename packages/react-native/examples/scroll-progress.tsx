import { type ComponentRef, useRef } from "react";
import Animated from "react-native-reanimated";
import { ScrollProgress, ScrollToTop, useScrollProgress } from "@/components/ui/scroll-progress";

const page = useRef<ComponentRef<typeof Animated.ScrollView>>(null);
const { progress, scrollProps } = useScrollProgress();

<ScrollProgress progress={progress} />
<Animated.ScrollView ref={page} {...scrollProps}>
  {children}
</Animated.ScrollView>
<ScrollToTop
  progress={progress}
  onPress={() => page.current?.scrollTo({ y: 0 })}
  style={{ position: "absolute", right: 16, bottom: 16 }}
/>
