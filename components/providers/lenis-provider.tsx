"use client";

import { ReactLenis } from "lenis/react";
import { ReactNode } from "react";

export function LenisProvider({ children }: { children: ReactNode }) {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.1,
        duration: 1.5,
        smoothWheel: true,
        autoResize: true,
        anchors: true,
        prevent: (node) =>
          Boolean(
            node?.closest?.('[role="dialog"], [data-lenis-prevent]') ||
              document.documentElement.dataset.scrollLocked === "true"
          ),
      }}
    >
      {children}
    </ReactLenis>
  );
}
