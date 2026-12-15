"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { createLiveOrb, LiveOrbInstance } from "../ui/live-orb";
import AIChatCard, { ChatMessage } from "../ui/ai-chat-card";
import { X } from "lucide-react";

const ORB_SIZE = 56; // px

const WHATSAPP_LINK = `https://wa.me/6287766892354`;

export default function ChatbotWidget() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const orbRef = useRef<LiveOrbInstance | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [orbError, setOrbError] = useState(false);
  const [isBubbleDismissed, setIsBubbleDismissed] = useState(false);
  const [isBubbleVisible, setIsBubbleVisible] = useState(true);

  useEffect(() => {
    if (isChatOpen || isBubbleDismissed) return;

    const duration = isBubbleVisible ? 5000 : 8000;
    const timer = setTimeout(() => {
      setIsBubbleVisible((prev) => !prev);
    }, duration);

    return () => clearTimeout(timer);
  }, [isChatOpen, isBubbleDismissed, isBubbleVisible]);

  const handleReset = () => {
    abortRef.current?.abort();
    setMessages([]);
    setIsLoading(false);
  };

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ question?: string }>).detail;
      setIsChatOpen(true);
      if (detail?.question) {
        setMessages([{ role: "user", content: detail.question }]);
        setIsLoading(true);
        setTimeout(() => {
          setIsLoading(false);
          setMessages((prev) => {
            if (prev.length > 0 && prev[prev.length - 1].role === "assistant") return prev;
            return [
              ...prev,
              {
                role: "assistant",
                content:
                  "Ada tim NextGen siap membantu. Tolong tunggu sebentar, kami arahkan ke konselor akademik untuk program yang Anda tanyakan.",
              },
            ];
          });
        }, 700);
      }
    };
    window.addEventListener("open-nextgen-chat", handler);
    return () => window.removeEventListener("open-nextgen-chat", handler);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = ORB_SIZE * dpr;
    canvas.height = ORB_SIZE * dpr;

    const rafId = requestAnimationFrame(() => {
      if (disposed) return;
      const instance = createLiveOrb(canvas, {
        interactive: true,
        blink: true,
        variant: "webgl",
        colors: ["#FF6B1A", "#2589C8", "#FF9A3C"],
        onHasGl: (ok) => {
          if (!disposed) setOrbError(!ok);
        },
      });
      if (!instance) {
        if (!disposed) setOrbError(true);
      } else {
        setOrbError(false);
        orbRef.current = instance;
      }
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      orbRef.current?.destroy();
      orbRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!isChatOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest(".chatbot-orb-trigger")) return;
      if (!target.closest(".ai-chat-card-container")) {
        setIsChatOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isChatOpen]);

  const handleOrbClick = () => {
    setIsChatOpen((prev) => !prev);
  };

  const handleSendMessage = async (msg: string) => {
    const updatedMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: msg },
    ];
    setMessages(updatedMessages);
    setIsLoading(true);

    const historyToSend = updatedMessages.slice(-10);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: historyToSend }),
        signal: controller.signal,
      });

      let data: { reply?: string; error?: string };
      try {
        data = await res.json();
      } catch {
        data = { error: "Respon tidak valid dari server." };
      }

      if (res.ok && data.reply) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.reply as string },
        ]);
      } else if (res.status === 429) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "Terlalu banyak permintaan, coba lagi sebentar.",
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "Untuk pertanyaan ini, silakan konfirmasi langsung ke tim NextGen agar jawabannya akurat.",
          },
        ]);
      }
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      console.error("[NextGen Chat] Error:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Koneksi terputus. Silakan coba lagi atau hubungi admin NextGen di " +
            WHATSAPP_LINK,
        },
      ]);
    } finally {
      abortRef.current = null;
      setIsLoading(false);
    }
  };

  const handleOpenWhatsApp = () => {
    window.open(WHATSAPP_LINK, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3">
        <AnimatePresence>
          {!isChatOpen && !isBubbleDismissed && isBubbleVisible && (
            <motion.div
              key="chatbot-greeting-bubble"
              initial={{ opacity: 0, x: 16, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1, y: [0, -3, 0] }}
              exit={{ opacity: 0, x: 16, scale: 0.9, transition: { duration: 0.3, ease: "easeIn" } }}
              transition={{
                opacity: { duration: 0.35, ease: "easeOut" },
                x: { duration: 0.35, ease: "easeOut" },
                scale: { duration: 0.35, ease: "easeOut" },
                y: { repeat: Infinity, duration: 2.6, ease: "easeInOut" },
              }}
              className="relative flex items-center gap-2 rounded-2xl rounded-br-sm border border-border bg-white/95 backdrop-blur-md px-3.5 py-2 shadow-lg"
            >
              <button
                type="button"
                onClick={handleOrbClick}
                className="text-left cursor-pointer focus:outline-none"
              >
                <p className="text-xs sm:text-[13px] font-semibold text-ink whitespace-nowrap">
                  <motion.span
                    className="inline-block mr-1.5 origin-[70%_70%]"
                    animate={{ rotate: [0, 18, -10, 18, 0] }}
                    transition={{ repeat: Infinity, repeatDelay: 2.2, duration: 1.1, ease: "easeInOut" }}
                  >
                    👋
                  </motion.span>
                  Hai, ada yang bisa saya bantu?
                </p>
                <p className="text-[11px] text-accent-strong font-medium">
                  Klik untuk tanya jadwal &amp; program
                </p>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsBubbleDismissed(true);
                }}
                aria-label="Tutup sapaan Nexplore"
                className="p-0.5 rounded-full text-text-muted hover:text-ink hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              {/* Speech bubble arrow pointing right toward orb */}
              <span
                aria-hidden="true"
                className="absolute -right-1.5 bottom-3 w-3 h-3 rotate-45 bg-white border-r border-b border-border"
              />
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          className="chatbot-orb-trigger relative flex h-14 w-14 shrink-0 cursor-pointer select-none items-center justify-center rounded-full shadow-lg focus-visible:ring-2 focus-visible:ring-biru-primer focus-visible:outline-none"
          onClick={handleOrbClick}
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.95 }}
          animate={
            !isChatOpen
              ? {
                  y: [0, -5, 0],
                  rotate: [0, -8, 8, -5, 4, 0],
                }
              : { y: 0, rotate: 0 }
          }
          transition={
            !isChatOpen
              ? {
                  repeat: Infinity,
                  repeatDelay: 2.2,
                  duration: 1.4,
                  ease: "easeInOut",
                }
              : { duration: 0.2 }
          }
          aria-label={isChatOpen ? "Tutup chat" : "Buka chat"}
          aria-expanded={isChatOpen}
          aria-controls="ai-chat-card"
        >
          {!isChatOpen && (
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-accent-strong/25 animate-ping"
              style={{ animationDuration: "2.8s" }}
            />
          )}
          <div className="relative h-full w-full overflow-hidden rounded-full flex items-center justify-center ring-2 ring-white/90">
            <canvas ref={canvasRef} className={orbError ? "hidden" : "h-full w-full"} />
            {orbError && (
              <div
                aria-hidden="true"
                className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full"
                style={{
                  background:
                    "radial-gradient(circle at 28% 28%, #FF9A3C 0%, #FF6B1A 38%, #2589C8 72%, #FF6B1A 100%)",
                }}
              >
                <div className="flex items-center gap-2.5 translate-y-[-1px]">
                  <span className="h-3 w-1 rounded-full bg-slate-950" />
                  <span className="h-3 w-1 rounded-full bg-slate-950" />
                </div>
              </div>
            )}
          </div>
        </motion.button>
      </div>

      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            key="ai-chat-card"
            className="ai-chat-card-container fixed bottom-24 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-90"
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <AIChatCard
              className="max-h-[70vh]"
              title="Nexplore"
              subtitle="Asisten NextGen • Silakan ketik pertanyaanmu di bawah."
              chips={[
                "Jadwal kelas coding",
                "Cara pendaftaran",
                "Biaya program",
                "Fasilitas",
                "Hubungi admin",
              ]}
              onWhatsAppClick={handleOpenWhatsApp}
              messages={messages}
              isLoading={isLoading}
              onSend={handleSendMessage}
              onReset={handleReset}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}