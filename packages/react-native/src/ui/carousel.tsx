import { Children, useRef, useState, type ComponentRef } from "react";
import { ScrollView } from "react-native";
import { fill } from "@/lib/fill";
import { Box, type BoxProps } from "./box";
import { Pressable } from "./pressable";

const LABELS = { previous: "Previous slide", next: "Next slide", slide: "{index} of {total}", go: "Go to slide {index}" };

export type CarouselProps = BoxProps & {
  /** What the slides are, such as "Photos of the room". */
  "aria-label": string;
  /** Slides next to each other where there is room, as on a tablet. A phone always shows one, with a bit of the next. */
  perView?: 1 | 2 | 3;
  /** Dots under the slides. */
  dots?: boolean;
  onSlideChange?: (index: number) => void;
  labels?: Partial<typeof LABELS>;
};
const GAP = 16;

/** Slides in a row that people swipe through. It never moves by itself. */
export function Carousel({ perView = 1, dots = true, onSlideChange, labels, children, "aria-label": label, ...props }: CarouselProps) {
  const l = { ...LABELS, ...labels };
  const slides = Children.toArray(children);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const fit = width >= 832 ? perView : width >= 576 ? Math.min(2, perView) : 1;
  const slide = fit > 1 ? (width - GAP * (fit - 1)) / fit : perView === 1 ? width : width * 0.88;
  const last = Math.max(0, slides.length - fit);
  const go = (to: number) => {
    const next = Math.min(last, Math.max(0, to));
    scroll.current?.scrollTo({ x: next * (slide + GAP), animated: true });
    change(next);
  };
  const change = (next: number) => {
    if (next === index) return;
    setIndex(next);
    onSlideChange?.(next);
  };
  return (
    <Box gap={3} role="region" aria-label={label} onLayout={(event) => setWidth(event.nativeEvent.layout.width)} {...props}>
      <ScrollView
        ref={scroll}
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={slide + GAP}
        disableIntervalMomentum
        scrollEventThrottle={32}
        onScroll={(event) => change(Math.min(last, Math.max(0, Math.round(event.nativeEvent.contentOffset.x / (slide + GAP)))))}
        contentContainerStyle={{ gap: GAP }}
      >
        {width > 0 &&
          slides.map((child, i) => (
            <Box key={i} w={slide} role="group" aria-label={fill(l.slide, { index: i + 1, total: slides.length })}>
              {child}
            </Box>
          ))}
      </ScrollView>
      {dots && last > 0 && (
        <Box
          row
          self="center"
          accessible
          role="slider"
          aria-label={label}
          aria-valuetext={fill(l.slide, { index: index + 1, total: slides.length })}
          accessibilityActions={[
            { name: "increment", label: l.next },
            { name: "decrement", label: l.previous },
          ]}
          onAccessibilityAction={(event) => go(index + (event.nativeEvent.actionName === "increment" ? 1 : -1))}
        >
          {Array.from({ length: last + 1 }, (_, i) => (
            <Pressable key={i} px={1} py={2} hitSlop={{ top: 12, bottom: 12 }} aria-label={fill(l.go, { index: i + 1 })} onPress={() => go(i)}>
              <Box h={8} w={i === index ? 20 : 8} radius="full" bg={i === index ? "primary" : "lineStrong"} />
            </Pressable>
          ))}
        </Box>
      )}
    </Box>
  );
}
