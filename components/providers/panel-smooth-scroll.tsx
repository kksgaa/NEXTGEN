"use client";

import { ReactLenis, type LenisRef } from "lenis/react";
import { ReactNode, useEffect, useRef } from "react";

interface PanelSmoothScrollProps {
  activeKey: string;
  children: ReactNode;
}

export function PanelSmoothScroll({ activeKey, children }: PanelSmoothScrollProps) {
  const lenisRef = useRef<LenisRef>(null);

  useEffect(() => {
    const lenis = lenisRef.current?.lenis;
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else if (lenisRef.current?.wrapper) {
      lenisRef.current.wrapper.scrollTo({ top: 0 });
    }
  }, [activeKey]);

  return (
    <ReactLenis
      ref={lenisRef}
      data-panel-scroll
      data-lenis-prevent
      className="flex-1 overflow-y-auto overscroll-contain min-h-0 scroll-smooth"
      options={{
        lerp: 0.1,
        duration: 1.5,
        smoothWheel: true,
        autoResize: true,
        prevent: (node) =>
          Boolean(
            node?.closest?.('[role="dialog"]') ||
              document.documentElement.dataset.scrollLocked === "true"
          ),
      }}
    >
      <div className="min-h-full flex flex-col">{children}</div>
    </ReactLenis>
  );
}
