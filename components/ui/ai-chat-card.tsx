"use client"

import * as React from "react"
import { motion } from "motion/react"
import { ArrowUp, MessageCircleDashed, RefreshCw } from "lucide-react"

import { cn } from "@/lib/utils"

export interface ChatMessage {
  role: "user" | "assistant"
  content: string
}

export interface AIChatCardProps {
  title?: string
  subtitle?: string
  greeting?: string
  prompt?: string
  placeholder?: string
  icon?: React.ReactNode
  chips?: string[]
  onWhatsAppClick?: () => void
  messages?: ChatMessage[]
  isLoading?: boolean
  onSend?: (message: string) => void
  onReset?: () => void
  className?: string
}

const DEFAULT_CHIPS = [
  "Jadwal kelas coding",
  "Cara pendaftaran",
  "Biaya program",
  "Fasilitas",
]

export function AIChatCard({
  title = "Chat Baru",
  subtitle = "Ada yang bisa kami bantu?",
  greeting = "Selamat datang di NextGen!",
  prompt = "Pilih pertanyaan di bawah atau ketik sendiri",
  placeholder = "Tanyakan apa saja...",
  icon,
  chips = DEFAULT_CHIPS,
  onWhatsAppClick,
  messages = [],
  isLoading = false,
  onSend,
  onReset,
  className,
}: AIChatCardProps) {
  const [userMessage, setUserMessage] = React.useState("")
  const [spins, setSpins] = React.useState(0)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const messagesEndRef = React.useRef<HTMLDivElement>(null)

  // Auto-scroll ke pesan paling bawah setiap ada pesan baru
  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isLoading])

  // Kembalikan fokus ke textarea setelah balasan AI masuk,
  // agar pengguna keyboard tidak kehilangan posisi kontrol.
  const prevMessagesLengthRef = React.useRef(messages.length)
  React.useEffect(() => {
    if (
      messages.length > prevMessagesLengthRef.current &&
      messages[messages.length - 1]?.role === "assistant"
    ) {
      textareaRef.current?.focus()
    }
    prevMessagesLengthRef.current = messages.length
  }, [messages])

  const handleSend = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || isLoading) return
    onSend?.(trimmed)
    setUserMessage("")
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      handleSend(userMessage)
    }
  }

  const handleChipClick = (chip: string) => {
    if (chip === "Hubungi admin") {
      onWhatsAppClick?.()
      return
    }
    handleSend(chip)
  }

  return (
    <div
      className={cn(
        "flex w-full flex-col rounded-3xl bg-white overflow-hidden",
        "shadow-[0_0_16.4px_1px_rgba(10,10,10,0.05),0_1px_3px_0_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)]",
        className,
      )}
    >
      {/* Header */}
      <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border px-5 pb-4 pt-5">
        <div>
          <h3 className="text-[16px] font-medium leading-6 text-ink">
            {title}
          </h3>
          <p className="mt-0.5 text-sm leading-5 text-text-muted">
            {subtitle}
          </p>
        </div>
        <motion.button
          type="button"
          onClick={() => {
            setSpins((count) => count + 1)
            setUserMessage("")
            onReset?.()
          }}
          whileTap={{ scale: 0.9 }}
          aria-label="Reset percakapan"
          className="flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-[18px] border border-border bg-white text-text-muted transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-biru-primer focus-visible:outline-none"
        >
          <motion.span
            animate={{ rotate: spins * 360 }}
            transition={{ type: "spring", bounce: 0.2, duration: 0.7 }}
            className="flex"
          >
            <RefreshCw className="h-4 w-4" />
          </motion.span>
        </motion.button>
      </div>

      {/* Body: Tampilkan Empty State jika belum ada chat, atau daftar pesan jika sudah ada */}
      {messages.length === 0 ? (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-8 py-10 text-center">
          <motion.div
            animate={{ y: [0, -3, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-biru-primer-soft"
          >
            {icon ?? <MessageCircleDashed className="h-5 w-5 text-biru-primer" />}
          </motion.div>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15, ease: "easeOut" }}
            className="mt-4 text-[18px] font-medium leading-7 tracking-[-0.45px] text-ink"
          >
            {greeting}
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.25, ease: "easeOut" }}
            className="mt-1.5 max-w-47.5 text-sm leading-[22.75px] text-text-muted"
          >
            {prompt}
          </motion.p>

          {/* Suggest chips */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {chips.map((chip) => (
              <motion.button
                key={chip}
                type="button"
                disabled={isLoading}
                onClick={() => handleChipClick(chip)}
                whileTap={{ scale: 0.96 }}
                className="rounded-full border border-biru-primer/30 bg-biru-primer-soft px-3.5 py-1.5 text-xs font-medium text-biru-primer transition-colors hover:bg-biru-primer/10 focus-visible:ring-2 focus-visible:ring-biru-primer focus-visible:outline-none disabled:opacity-50"
              >
                {chip}
              </motion.button>
            ))}
          </div>
        </div>
      ) : (
        <div
          data-lenis-prevent
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-5 py-4"
        >
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={cn(
                "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap",
                msg.role === "user"
                  ? "self-end bg-biru-primer text-white rounded-br-sm"
                  : "self-start bg-neutral-100 text-ink rounded-bl-sm"
              )}
            >
              {msg.content}
            </div>
          ))}
          {isLoading && (
            <div
              role="status"
              className="self-start rounded-2xl rounded-bl-sm bg-neutral-100 px-3.5 py-2.5 text-sm text-text-muted"
            >
              Mengetik...
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      )}

      {/* Composer */}
      <div className="shrink-0 px-5 pb-5 pt-2">
        <div className="rounded-[18px] bg-neutral-200/50 p-3 transition-colors focus-within:bg-neutral-200/70">
          <textarea
            ref={textareaRef}
            value={userMessage}
            onChange={(event) =>
              setUserMessage(event.target.value.slice(0, 300))
            }
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            readOnly={isLoading}
            rows={2}
            maxLength={300}
            aria-busy={isLoading}
            className="w-full resize-none bg-transparent text-sm leading-5 text-ink outline-none placeholder:text-text-muted disabled:opacity-60"
            aria-label="Ketik pesan"
          />
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[11px] text-text-muted tabular-nums">
              {userMessage.length}/300
            </span>
            <motion.button
              type="button"
              onClick={() => handleSend(userMessage)}
              whileHover={{
                scale: 1.08,
                transition: { type: "spring", bounce: 0.5, duration: 0.4 },
              }}
              whileTap={{
                scale: 0.88,
                transition: { type: "spring", bounce: 0.5, duration: 0.4 },
              }}
              aria-label="Kirim pesan"
              className="group flex h-7.5 w-7.5 items-center justify-center rounded-[18px] bg-biru-primer text-white hover:bg-biru-primer/90 focus-visible:ring-2 focus-visible:ring-biru-primer focus-visible:outline-none disabled:opacity-40"
              disabled={!userMessage.trim() || isLoading}
            >
              <ArrowUp className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-px" />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AIChatCard