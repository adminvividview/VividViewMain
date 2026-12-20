"use client";
import { usePathname } from "next/navigation";
import { ReactLenis, useLenis } from "lenis/react";
import { Suspense, useEffect, useLayoutEffect, useRef } from "react";

/** Links open the new page at the top; Back and Forward keep the position the browser restores. */
function ScrollToTop() {
  const pathname = usePathname();
  const lenis = useLenis();
  const clicked = useRef<string | null>(null);

  // Clicks rather than popstate: Next changes the page inside its own popstate listener, before ours runs.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest("a") : null;
      clicked.current = link && !link.hash ? link.pathname : null;
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useLayoutEffect(() => {
    if (clicked.current !== pathname) return;
    clicked.current = null;
    const top = () => {
      window.scrollTo({ top: 0, behavior: "instant" });
      lenis?.scrollTo(0, { immediate: true, force: true }); // also drops leftover momentum
    };
    top();
    // Next may then scroll to the page's first element, which can sit a little lower.
    const frame = requestAnimationFrame(top);
    return () => cancelAnimationFrame(frame);
  }, [pathname, lenis]);

  return null;
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis root options={{ autoRaf: true, lerp: 0.1, smoothWheel: true }}>
      {/* The URL is unknown while Next prebuilds the [slug] shells. */}
      <Suspense fallback={null}>
        <ScrollToTop />
      </Suspense>
      {children}
    </ReactLenis>
  );
}
