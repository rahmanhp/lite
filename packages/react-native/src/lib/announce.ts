import { useEffect, useRef } from "react";
import { AccessibilityInfo } from "react-native";

/** Tells screen readers when the text changes, not when it first shows. */
export function useAnnounce(text: string | undefined) {
  const last = useRef(text);
  useEffect(() => {
    if (last.current === text) return;
    last.current = text;
    if (text) AccessibilityInfo.announceForAccessibility(text);
  }, [text]);
}
