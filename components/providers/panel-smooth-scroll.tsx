"use client";

import { ReactLenis, type LenisRef } from "lenis/react";
import { ReactNode, useEffect, useRef, useState } from "react";

interface PanelSmoothScrollProps {
  activeKey: string;
  children: ReactNode;
}

export function PanelSmoothScroll({ activeKey, children }: PanelSmoothScrollProps) {
  const lenisRef = useRef<LenisRef>(null);
  const nativeScrollRef = useRef<HTMLDivElement>(null);
  const [useNativeScroll, setUseNativeScroll] = useState(false);

  useEffect(() => {
    const checkNative = () => {
      const isCoarse = window.matchMedia("(pointer: coarse)").matches;
      const isSmall = window.innerWidth < 1024;
      setUseNativeScroll(isCoarse || isSmall);
    };
    checkNative();
    window.addEventListener("resize", checkNative);
    return () => window.removeEventListener("resize", checkNative);
  }, []);

  useEffect(() => {
    if (useNativeScroll) {
      nativeScrollRef.current?.scrollTo({ top: 0 });
      return;
    }
    const lenis = lenisRef.current?.lenis;
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else if (lenisRef.current?.wrapper) {
      lenisRef.current.wrapper.scrollTo({ top: 0 });
    }
  }, [activeKey, useNativeScroll]);

  if (useNativeScroll) {
    return (
      <div
        ref={nativeScrollRef}
        data-panel-scroll
        data-lenis-prevent
        className="flex-1 overflow-y-auto overscroll-y-contain min-h-0 touch-pan-y"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        <div className="min-h-full flex flex-col">{children}</div>
      </div>
    );
  }

  return (
    <ReactLenis
      ref={lenisRef}
      data-panel-scroll
      data-lenis-prevent
      className="flex-1 overflow-y-auto overscroll-contain min-h-0"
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
