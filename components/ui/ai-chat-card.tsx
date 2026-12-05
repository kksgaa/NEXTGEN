"use client"

import * as React from "react"
import { motion } from "motion/react"
import { ArrowUp, MessageCircleDashed, Plus, RefreshCw } from "lucide-react"

import { cn } from "@/lib/utils"

export interface AIChatCardProps {
  title?: string
  subtitle?: string
  greeting?: string
  prompt?: string
  placeholder?: string
  icon?: React.ReactNode
  /** Pilihan pertanyaan template untuk dikirim cepat. */
  chips?: string[]
  onSend?: (message: string) => void
  onReset?: () => void
  onAttach?: () => void
  className?: string
}

const DEFAULT_CHIPS = [
  "Jadwal kelas coding",
  "Cara pendaftaran",
  "Biaya program",
  "Fasilitas sekolah",
]

export function AIChatCard({
  title = "Chat Baru",
  subtitle = "Ada yang bisa kami bantu?",
  greeting = "Selamat datang di NextGen!",
  prompt = "Pilih pertanyaan di bawah atau ketik sendiri",
  placeholder = "Tanyakan apa saja...",
  icon,
  chips = DEFAULT_CHIPS,
  onSend,
  onReset,
  onAttach,
  className,
}: AIChatCardProps) {
  const [userMessage, setUserMessage] = React.useState("")
  const [spins, setSpins] = React.useState(0)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)

  const handleSend = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    onSend?.(trimmed)
    setUserMessage("")
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      handleSend(userMessage)
    }
  }

  return (
    <div
      className={cn(
        "flex w-full flex-col rounded-[24px] bg-white",
        "shadow-[0_0_16.4px_1px_rgba(10,10,10,0.05),0_1px_3px_0_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)]",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 border-b border-border px-5 pb-4 pt-5">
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
          className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[18px] border border-border bg-white text-text-muted transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-biru-primer focus-visible:outline-none"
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

      {/* Empty state */}
      <div className="flex flex-1 flex-col items-center justify-center px-8 py-10 text-center">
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
          className="mt-1.5 max-w-[190px] text-sm leading-[22.75px] text-text-muted"
        >
          {prompt}
        </motion.p>

        {/* Suggest chips */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {chips.map((chip) => (
            <motion.button
              key={chip}
              type="button"
              onClick={() => handleSend(chip)}
              whileTap={{ scale: 0.96 }}
              className="rounded-full border border-biru-primer/30 bg-biru-primer-soft px-3.5 py-1.5 text-xs font-medium text-biru-primer transition-colors hover:bg-biru-primer/10 focus-visible:ring-2 focus-visible:ring-biru-primer focus-visible:outline-none"
            >
              {chip}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Composer */}
      <div className="px-5 pb-5">
        <div className="rounded-[18px] bg-neutral-200/50 p-3 transition-colors focus-within:bg-neutral-200/70">
          <textarea
            ref={textareaRef}
            value={userMessage}
            onChange={(event) => setUserMessage(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            rows={2}
            className="w-full resize-none bg-transparent text-sm leading-5 text-ink outline-none placeholder:text-text-muted"
            aria-label="Ketik pesan"
          />
          <div className="mt-2 flex items-center justify-between">
            <motion.button
              type="button"
              onClick={onAttach}
              whileHover={{ rotate: 90 }}
              whileTap={{ scale: 0.88 }}
              transition={{ type: "spring", bounce: 0.4, duration: 0.4 }}
              aria-label="Lampirkan file"
              className="flex h-[30px] w-[30px] items-center justify-center rounded-[18px] border border-border bg-white text-ink focus-visible:ring-2 focus-visible:ring-biru-primer focus-visible:outline-none"
            >
              <Plus className="h-4 w-4" />
            </motion.button>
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
              className="group flex h-[30px] w-[30px] items-center justify-center rounded-[18px] bg-biru-primer text-white hover:bg-biru-primer/90 focus-visible:ring-2 focus-visible:ring-biru-primer focus-visible:outline-none disabled:opacity-40"
              disabled={!userMessage.trim()}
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
