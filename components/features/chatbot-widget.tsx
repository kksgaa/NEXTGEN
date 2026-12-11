"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { createLiveOrb, LiveOrbInstance } from "../ui/live-orb";
import AIChatCard, { ChatMessage } from "../ui/ai-chat-card";
import { Bot } from "lucide-react";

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

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = ORB_SIZE * dpr;
    canvas.height = ORB_SIZE * dpr;

    const rafId = requestAnimationFrame(() => {
      const instance = createLiveOrb(canvas, { 
        interactive: true, 
        blink: true,
        variant: "webgl",
        colors: ["#7C6AF7", "#7DD3C7", "#E8B4D4"],
        onHasGl: (ok) => {
          if (!ok) setOrbError(true);
        },
      });
      if (!instance) {
        setOrbError(true);
      } else {
        orbRef.current = instance;
      }
    });

    return () => {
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
      <button
        type="button"
        className="chatbot-orb-trigger fixed bottom-5 right-5 z-50 flex h-14 w-14 cursor-pointer select-none items-center justify-center rounded-full shadow-lg focus-visible:ring-2 focus-visible:ring-biru-primer focus-visible:outline-none"
        onClick={handleOrbClick}
        aria-label={isChatOpen ? "Tutup chat" : "Buka chat"}
        aria-expanded={isChatOpen}
        aria-controls="ai-chat-card"
      >
        <div className="h-full w-full overflow-hidden rounded-full flex items-center justify-center">
          {orbError ? (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#7C6AF7] to-[#7DD3C7] text-white">
              <Bot className="h-7 w-7" />
            </div>
          ) : (
            <canvas ref={canvasRef} className="h-full w-full" />
          )}
        </div>
      </button>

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
              title="Asisten NextGen"
              subtitle="Silakan ketik pertanyaanmu di bawah."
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