"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { createLiveOrb, LiveOrbInstance, LiveOrbVariant } from "../ui/live-orb"
import AIChatCard, { ChatMessage } from "../ui/ai-chat-card"

// Fallback rule-based lokal: dipakai bila /api/chat gagal total
// (jaringan, 429 rate-limit, atau respon invalid), agar user tetap dapat
// jawaban FAQ dasar di sisi client.
const LOCAL_FAQ_RULES: Array<{ keywords: string[]; answer: string }> = [
  {
    keywords: ["harga", "biaya", "fee", "kost", "berapa", "bayar"],
    answer:
      "Biaya program NextGen bervariasi tergantung program (Calistung, Bahasa Inggris, Tutor VIP, atau Coding). Untuk rincian resmi, silakan hubungi tim pendaftaran kami atau datang langsung ke kantor NextGen.",
  },
  {
    keywords: ["jadwal", "kapan", "jam", "durasi", "berapa lama"],
    answer:
      "Jadwal kelas NextGen tersedia dalam beberapa pilihan hari dan waktu, termasuk hari kerja sore/malam serta akhir pekan. Detail jadwal per program bisa dicek ke tim pendaftaran kami.",
  },
  {
    keywords: ["lokasi", "alamat", "di mana", "dimana", "ke mana", "kemanakah", "tempat"],
    answer:
      "NextGen Academia memiliki beberapa titik belajar. Untuk alamat terdekat, silakan hubungi tim pendaftaran kami atau cek halaman kontak di website.",
  },
  {
    keywords: ["daftar", "pendaftaran", "register", "signup", "cara ikut"],
    answer:
      "Pendaftaran NextGen mudah: isi form pendaftaran di website, tim kami akan menghubungi Anda untuk konfirmasi dan penjadwalan tes kemampuan. Anda juga bisa datang langsung ke kantor.",
  },
  {
    keywords: ["fasilitas", "fasilitas sekolah", "kepan"],
    answer:
      "Fasilitas NextGen meliputi ruang belajar nyaman, pengajar berlisensi, program terstruktur per jenjang, dan pelaporan perkembangan belajar untuk orang tua.",
  },
]

const LOCAL_FAQ_DEFAULT =
  "Maaf, kami belum bisa menjawab otomatis pertanyaan itu. Silakan tanyakan seputar program bimbel NextGen (jadwal, biaya, pendaftaran, lokasi, fasilitas), atau hubungi tim kami untuk bantuan lebih lanjut."

function matchLocalFaq(message: string): string {
  const lower = message.toLowerCase()
  for (const rule of LOCAL_FAQ_RULES) {
    if (rule.keywords.some((k) => lower.includes(k))) {
      return rule.answer
    }
  }
  return LOCAL_FAQ_DEFAULT
}

const ORB_SIZE = 56 // px

export default function ChatbotWidget() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const orbRef = useRef<LiveOrbInstance | null>(null)
  const [isChatOpen, setIsChatOpen] = useState(false)

  // State untuk menyimpan riwayat chat & status loading
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)

  // Buka chatbot dari luar (mis. tombol program/konsultasi di landing)
  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ question?: string }>).detail
      setIsChatOpen(true)
      if (detail?.question) {
        setMessages([{ role: "user", content: detail.question }])
        setIsLoading(true)
        setTimeout(() => {
          setIsLoading(false)
          setMessages((prev) => {
            if (prev.length > 0 && prev[prev.length - 1].role === "assistant") return prev
            return [
              ...prev,
              {
                role: "assistant",
                content:
                  "Ada tim NextGen siap membantu. Tolong tunggu sebentar, kami arahkan ke konselor akademik untuk program yang Anda tanyakan.",
              },
            ]
          })
        }, 700)
      }
    }
    window.addEventListener("open-nextgen-chat", handler)
    return () => window.removeEventListener("open-nextgen-chat", handler)
  }, [])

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

    // Batasi riwayat yang dikirim ke server: 10 pesan terakhir saja
    // (selaras dengan validasi Zod di /api/chat, maks 10 pesan).
    const historyToSend = updatedMessages.slice(-10)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: historyToSend }),
      })

      let data: { reply?: string; error?: string }
      try {
        data = await res.json()
      } catch {
        data = { error: "Respon tidak valid dari server." }
      }

      if (res.ok && data.reply) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.reply as string },
        ])
      } else if (res.status === 429) {
        // Pesan spesifik untuk rate-limit, bukan "kendala koneksi" generik.
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "Terlalu banyak permintaan, coba lagi sebentar.",
          },
        ])
      } else {
        // 503/500/400/other: fallback rule-based lokal.
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: matchLocalFaq(msg) },
        ])
      }
    } catch (error) {
      // Gagal total (offline, DNS, CORS, timeout fetch): fallback lokal.
      console.error("[NextGen Chat] Error:", error)
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: matchLocalFaq(msg) },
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