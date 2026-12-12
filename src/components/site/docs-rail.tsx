"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * The sticky docs sidebar (above 1024px), always from the header down to the bottom of the screen, like Notion's: the
 * search stays at the top and only the list scrolls. When the footer comes into view the sidebar gets shorter by the
 * part the footer covers (`--footer-cut`), so it ends at the footer instead of being pushed up with the page.
 */
export function DocsRail({ children }: { children: ReactNode }) {
  const rail = useRef<HTMLElement>(null);

  useEffect(() => {
    const aside = rail.current;
    const footer = document.querySelector("[data-site-footer]");
    if (!aside || !footer) return;
    let frame = 0;
    const fit = () => {
      frame = 0;
      const cut = Math.max(0, window.innerHeight - footer.getBoundingClientRect().top);
      aside.style.setProperty("--footer-cut", `${cut}px`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(fit);
    };
    fit();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <aside
      ref={rail}
      className="sticky top-16 flex h-[calc(100dvh-4rem-var(--footer-cut,0px))] flex-col bg-material-bar backdrop-blur-bar"
    >
      {children}
    </aside>
  );
}
