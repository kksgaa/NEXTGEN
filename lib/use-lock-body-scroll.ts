import { useEffect } from "react";
import { useLenis } from "lenis/react";

export function useLockBodyScroll(locked: boolean): void {
  const lenis = useLenis();

  useEffect(() => {
    if (!locked) return;
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;

    html.dataset.scrollLocked = "true";
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    lenis?.stop();

    return () => {
      delete html.dataset.scrollLocked;
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      lenis?.start();
    };
  }, [locked, lenis]);
}
