"use client"

import { useEffect, useState } from "react"

export type TypewriterPhase = "typing" | "holding" | "deleting" | "gap"

interface TypewriterOptions {
  typeMs?: number
  deleteMs?: number
  holdMs?: number
  gapMs?: number
  enabled?: boolean
}

export function useTypewriter(
  prompts: string[],
  {
    typeMs = 48,
    deleteMs = 14,
    holdMs = 3400,
    gapMs = 900,
    enabled = true,
  }: TypewriterOptions = {},
) {
  const [index, setIndex] = useState(0)
  const [text, setText] = useState("")
  const [phase, setPhase] = useState<TypewriterPhase>("typing")

  useEffect(() => {
    if (!enabled) return

    const currentPrompt = prompts[index % prompts.length]
    if (!currentPrompt) return

    let timeout: ReturnType<typeof setTimeout>

    switch (phase) {
      case "typing": {
        if (text === currentPrompt) {
          setPhase("holding")
          timeout = setTimeout(() => {
            setPhase("deleting")
          }, holdMs)
        } else {
          timeout = setTimeout(() => {
            setText(currentPrompt.slice(0, text.length + 1))
          }, typeMs)
        }
        break
      }
      case "holding": {
        timeout = setTimeout(() => {
          setPhase("deleting")
        }, holdMs)
        break
      }
      case "deleting": {
        if (text === "") {
          setPhase("gap")
          timeout = setTimeout(() => {
            setIndex((prev) => prev + 1)
            setPhase("typing")
          }, gapMs)
        } else {
          timeout = setTimeout(() => {
            setText(text.slice(0, -1))
          }, deleteMs)
        }
        break
      }
      case "gap": {
        timeout = setTimeout(() => {
          setIndex((prev) => prev + 1)
          setPhase("typing")
        }, gapMs)
        break
      }
    }

    return () => clearTimeout(timeout)
  }, [text, phase, index, prompts, typeMs, deleteMs, holdMs, gapMs, enabled])

  return { text, phase }
  }
