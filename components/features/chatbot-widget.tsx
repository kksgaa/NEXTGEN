"use client"

import { useEffect, useRef } from "react"
import { createLiveOrb, LiveOrbInstance, LiveOrbVariant } from "../ui/live-orb"

const ORB_SIZE = 56 // px

export default function ChatbotWidget() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const orbRef = useRef<LiveOrbInstance | null>(null)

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
    }
  }, [])

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Lebar/tinggi eksplisit via style agar resize() selalu dapat nilai yang benar */}
      <div
        className="rounded-full overflow-hidden shadow-lg border-2 border-white cursor-pointer"
        style={{ width: ORB_SIZE, height: ORB_SIZE }}
      >
        <canvas
          ref={canvasRef}
          style={{ width: ORB_SIZE, height: ORB_SIZE, display: "block" }}
        />
      </div>
    </div>
  )
}