/**
 * Reanimated for tests, without its native side: every animation is over at once, and what is drawn follows the shared
 * values. The mock of Reanimated itself never runs `useAnimatedReaction` and forgets values between renders.
 */
jest.mock("react-native-worklets", () => require("react-native-worklets/src/mock"));
jest.mock("react-native-reanimated", () => {
  const { useEffect, useMemo, useRef, useSyncExternalStore } = require("react");
  const { FlatList, Image, ScrollView, Text, View } = require("react-native");
  let version = 0;
  const listeners = new Set();
  const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  const useVersion = () => useSyncExternalStore(subscribe, () => version);
  const makeMutable = (start) => {
    let now = start;
    const set = (next) => {
      const value = typeof next === "function" ? next(now) : next;
      if (Object.is(value, now)) return;
      now = value;
      version += 1;
      listeners.forEach((listener) => listener());
    };
    return { get value() { return now; }, set value(next) { set(next); }, get: () => now, set, modify: (change) => set(change(now)), addListener() {}, removeListener() {} };
  };
  const useSharedValue = (start) => useMemo(() => makeMutable(start), []);
  const useNow = (read) => {
    useVersion();
    return read();
  };
  const chain = new Proxy(function () {}, { get: (_, key) => (key === "build" ? () => () => ({ initialValues: {}, animations: {} }) : () => chain), apply: () => chain });
  const interpolate = (x, input, output, extrapolate) => {
    let i = 1;
    while (i < input.length - 1 && x > input[i]) i += 1;
    const at = (x - input[i - 1]) / (input[i] - input[i - 1] || 1);
    const clamped = extrapolate === "clamp" || extrapolate === undefined ? Math.min(1, Math.max(0, at)) : at;
    return output[i - 1] + (output[i] - output[i - 1]) * clamped;
  };
  const ease = new Proxy({}, { get: (_, key) => (["linear", "quad", "cubic", "ease"].includes(key) ? (t) => t : () => (t) => t) });
  const end = (value, _config, done) => {
    done?.(true);
    return value;
  };
  const Animated = { View, Text, Image, ScrollView, FlatList, createAnimatedComponent: (Component) => Component };
  return {
    __esModule: true,
    default: Animated,
    ...Animated,
    makeMutable,
    useSharedValue,
    useAnimatedStyle: useNow,
    useAnimatedProps: useNow,
    useDerivedValue: (read) => {
      const value = useNow(read);
      return { value, get: () => value };
    },
    useAnimatedReaction: (prepare, react) => {
      const now = useNow(prepare);
      const before = useRef(null);
      useEffect(() => {
        react(now, before.current);
        before.current = now;
      });
    },
    useAnimatedRef: () => useRef(null),
    useAnimatedScrollHandler: (handler) => (event) => (typeof handler === "function" ? handler : handler.onScroll)?.(event.nativeEvent),
    useFrameCallback: () => ({ setActive() {}, isActive: false }),
    useReducedMotion: () => globalThis.lessMotion ?? false,
    withTiming: end,
    withSpring: end,
    withDecay: (config, done) => end(0, config, done),
    withDelay: (_, value) => value,
    withRepeat: (value) => value,
    withSequence: (...values) => values.at(-1),
    cancelAnimation() {},
    runOnJS: (run) => run,
    runOnUI: (run) => run,
    useEvent: () => () => {},
    useComposedEventHandler: () => () => {},
    setGestureState() {},
    isSharedValue: (value) => typeof value?.modify === "function",
    measure: () => null,
    scrollTo() {},
    interpolate,
    interpolateColor: (x, input, output) => output[x > (input[0] + input.at(-1)) / 2 ? output.length - 1 : 0],
    Easing: ease,
    Extrapolation: { CLAMP: "clamp", EXTEND: "extend", IDENTITY: "identity" },
    ReduceMotion: { System: "system", Always: "always", Never: "never" },
    LinearTransition: chain, FadeIn: chain, FadeOut: chain, FadeInDown: chain, FadeInUp: chain, FadeOutUp: chain, FadeOutDown: chain, ZoomIn: chain, ZoomOut: chain,
  };
});

jest.mock("react-native-webview", () => ({ WebView: require("react-native").View }));

// There are no pictures to measure in the tests.
require("react-native").Image.getSize = (src, found) => found(600, 400);

jest.mock("expo-audio", () => ({
  useAudioPlayer: () => ({ play() {}, pause() {}, seekTo: async () => {}, setPlaybackRate() {} }),
  useAudioPlayerStatus: () => ({ playing: false, currentTime: 12, duration: 90, error: null, didJustFinish: false }),
}));
jest.mock("expo-video", () => ({
  VideoView: require("react-native").View,
  useVideoPlayer: () => ({ playing: false, currentTime: 12, duration: 90, status: "readyToPlay", muted: false, availableSubtitleTracks: [], subtitleTrack: null, addListener: () => ({ remove() {} }), play() {}, pause() {} }),
}));
