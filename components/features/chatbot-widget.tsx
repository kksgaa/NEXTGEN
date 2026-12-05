"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { createLiveOrb, LiveOrbInstance, LiveOrbVariant } from "../ui/live-orb"
import AIChatCard, { ChatMessage } from "../ui/ai-chat-card"

const ORB_SIZE = 56 // px

export default function ChatbotWidget() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const orbRef = useRef<LiveOrbInstance | null>(null)
  const [isChatOpen, setIsChatOpen] = useState(false)

  // State untuk menyimpan riwayat chat & status loading
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = ORB_SIZE * dpr
    canvas.height = ORB_SIZE * dpr

    const rafId = requestAnimationFrame(() => {
      const instance = createLiveOrb(canvas, {
        variant: "webgl" as LiveOrbVariant,
        interactive: true,
        blink: true,
      })
      orbRef.current = instance
    })

    return () => {
      cancelAnimationFrame(rafId)
      orbRef.current?.destroy()
      orbRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!isChatOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      // Tutup hanya jika klik di luar area kartu chat
      if (!target.closest(".ai-chat-card-container")) {
        setIsChatOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [isChatOpen])

  const handleOrbClick = () => {
    setIsChatOpen((prev) => !prev)
  }

  // Fungsi kirim pesan ke app/api/chat/route.ts
  const handleSendMessage = async (msg: string) => {
    const updatedMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: msg },
    ]
    setMessages(updatedMessages)
    setIsLoading(true)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updatedMessages }),
      })

      let data: { reply?: string; error?: string }
      try {
        data = await res.json()
      } catch {
        data = { error: "Respon tidak valid dari server." }
      }

      if (res.ok && data.reply) {
        const reply = data.reply
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: reply },
        ])
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.error || "Maaf, sedang ada kendala koneksi.",
          },
        ])
      }
    } catch (error) {
      console.error("[NextGen Chat] Error:", error)
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Gagal terhubung ke server." },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <div
        className="chatbot-orb-trigger fixed bottom-5 right-5 z-50 flex h-14 w-14 cursor-pointer select-none items-center justify-center rounded-full shadow-lg"
        onClick={handleOrbClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            handleOrbClick()
          }
        }}
        aria-label={isChatOpen ? "Tutup chat" : "Buka chat"}
      >
        <div className="h-full w-full overflow-hidden rounded-full">
          <canvas ref={canvasRef} className="h-full w-full" />
        </div>
      </div>

      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            key="ai-chat-card"
            className="ai-chat-card-container fixed bottom-24 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-[360px]"
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <AIChatCard
              className="h-[520px] max-h-[70vh]"
              messages={messages}
              isLoading={isLoading}
              onSend={handleSendMessage}
              onReset={() => setMessages([])}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}