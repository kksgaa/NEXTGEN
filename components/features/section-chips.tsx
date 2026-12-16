"use client";

import { useEffect, useRef, useState } from "react";

interface SectionItem {
  id: string;
  label: string;
}

const BASE_SECTIONS: SectionItem[] = [
  { id: "tentang", label: "Tentang" },
  { id: "program-jenjang", label: "Program" },
  { id: "fasilitas", label: "Fasilitas" },
  { id: "jadwal", label: "Jadwal" },
  { id: "faq", label: "FAQ" },
];

export function SectionChips() {
  const [items, setItems] = useState<SectionItem[]>(() =>
    BASE_SECTIONS.filter((s) => s.id !== "faq")
  );
  const [visible, setVisible] = useState(false);
  const [activeId, setActiveId] = useState<string>("");
  const chipRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      const present = BASE_SECTIONS.filter((s) => Boolean(document.getElementById(s.id)));
      if (present.length > 0) {
        setItems(present);
      }
    });

    const heroEl = document.getElementById("hero");
    let heroObserver: IntersectionObserver | null = null;
    if (heroEl) {
      heroObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          setVisible(!entry.isIntersecting && entry.boundingClientRect.bottom < 80);
        },
        { threshold: 0 }
      );
      heroObserver.observe(heroEl);
    }

    const sectionEls = BASE_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );

    const visibleRatios = new Map<string, number>();
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleRatios.set(entry.target.id, entry.intersectionRatio);
          } else {
            visibleRatios.delete(entry.target.id);
          }
        }

        let bestId = "";
        let bestRatio = -1;
        for (const s of BASE_SECTIONS) {
          const ratio = visibleRatios.get(s.id);
          if (ratio !== undefined && ratio > bestRatio) {
            bestRatio = ratio;
            bestId = s.id;
          }
        }
        if (bestId) {
          setActiveId(bestId);
        }
      },
      {
        rootMargin: "-120px 0px -45% 0px",
        threshold: [0, 0.15, 0.35, 0.6],
      }
    );

    for (const el of sectionEls) {
      sectionObserver.observe(el);
    }

    return () => {
      cancelAnimationFrame(rafId);
      heroObserver?.disconnect();
      sectionObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!activeId || !visible) return;
    const chipEl = chipRefs.current[activeId];
    if (!chipEl) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    chipEl.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: prefersReduced ? "auto" : "smooth",
    });
  }, [activeId, visible]);

  const handleChipClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setActiveId(id);
    target.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <div
      className={`md:hidden relative w-full max-w-full overflow-hidden rounded-full bg-white/90 backdrop-blur-md shadow-sm border border-slate-200/70 transition-[opacity,transform] duration-300 motion-reduce:transition-none motion-reduce:transform-none ${
        visible
          ? "pointer-events-auto opacity-100 translate-y-0"
          : "pointer-events-none opacity-0 -translate-y-2"
      }`}
      aria-hidden={!visible}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-5 bg-gradient-to-r from-white/95 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-5 bg-gradient-to-l from-white/95 to-transparent"
      />

      <nav
        aria-label="Bagian halaman"
        className="flex items-center gap-2 overflow-x-auto snap-x snap-mandatory px-3 py-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item) => {
          const isActive = activeId === item.id;
          return (
            <a
              key={item.id}
              ref={(el) => {
                chipRefs.current[item.id] = el;
              }}
              href={`#${item.id}`}
              tabIndex={visible ? undefined : -1}
              aria-current={isActive ? "location" : undefined}
              onClick={(e) => handleChipClick(e, item.id)}
              className={`snap-start shrink-0 min-h-[44px] px-3.5 inline-flex items-center justify-center rounded-full text-sm font-medium whitespace-nowrap transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isActive
                  ? "bg-primary-soft text-primary font-semibold"
                  : "text-ink hover:bg-slate-100"
              }`}
            >
              {item.label}
            </a>
          );
        })}
      </nav>
    </div>
  );
}
