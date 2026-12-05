"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { createLiveOrb, LiveOrbInstance, LiveOrbVariant } from "../ui/live-orb"
import AIChatCard from "../ui/ai-chat-card"

const ORB_SIZE = 56 // px

export default function ChatbotWidget() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const orbRef = useRef<LiveOrbInstance | null>(null)
  const [isChatOpen, setIsChatOpen] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    // Pastikan canvas punya dimensi eksplisit sebelum WebGL init,
    // karena resize() membaca parentElement.clientWidth/Height yang bisa
    // masih 0 jika browser belum selesai layout.
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = ORB_SIZE * dpr
    canvas.height = ORB_SIZE * dpr

    // Gunakan RAF agar browser menyelesaikan paint pertama dulu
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

  // Tutup kartu chat saat klik di luar orb dan kartu
  useEffect(() => {
    if (!isChatOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      if (
        !target.closest(".chatbot-orb-trigger") &&
        !target.closest(".ai-chat-card-container")
      ) {
        setIsChatOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [isChatOpen])

  const handleOrbClick = () => {
    setIsChatOpen((prev) => !prev)
  }

  return (
    <>
      {/* Orb toggle: selalu di bawah kanan layar, di atas konten apapun */}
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

      {/* Kartu chat muncul di atas orb */}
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
              className="min-h-[520px] max-h-[70vh]"
              onSend={(msg) => {
                console.log("[NextGen Chat] Pesan dikirim:", msg)
                setIsChatOpen(false)
              }}
              onReset={() => setIsChatOpen(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
