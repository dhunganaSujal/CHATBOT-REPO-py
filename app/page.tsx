"use client"

import React, { useState, useRef, useEffect } from "react"
import { Send } from "lucide-react"

interface Message {
  id: number
  type: "user" | "bot"
  disease: string
  confidence: string
  response?: string
}

/* Typing dots */
function TypingIndicator() {
  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center">
        <span className="text-cyan-400 text-xs font-bold">VP</span>
      </div>
      <div className="bg-zinc-800 rounded-xl px-4 py-3">
        <div className="flex gap-1">
          <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" />
          <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce delay-150" />
          <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce delay-300" />
        </div>
      </div>
    </div>
  )
}

/* User bubble */
function UserMessage({ disease, confidence }: { disease: string; confidence: string }) {
  return (
    <div className="flex justify-end">
      <div className="bg-cyan-500/20 border border-cyan-500/30 rounded-xl px-4 py-3 max-w-md">
        <p className="text-cyan-200 text-sm">
          <strong>Disease:</strong> {disease}
        </p>
        <p className="text-cyan-200 text-sm mt-1">
          <strong>Confidence:</strong> {confidence}%
        </p>
      </div>
    </div>
  )
}

/* Bot bubble */
function BotMessage({ response }: { response: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center">
        <span className="text-cyan-400 text-xs font-bold">VP</span>
      </div>
      <div className="bg-zinc-800 rounded-xl px-4 py-3 max-w-lg">
        <pre className="text-zinc-100 text-sm whitespace-pre-wrap leading-relaxed">
          {response}
        </pre>
      </div>
    </div>
  )
}

export default function VitaPredica() {
  const [messages, setMessages] = useState<Message[]>([])
  const [disease, setDisease] = useState("")
  const [confidence, setConfidence] = useState("")
  const [isTyping, setIsTyping] = useState(false)

  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isTyping])

  /* REAL response logic */
  const generateBotResponse = (diseaseName: string, confidenceLevel: string) => {
    const conf = parseInt(confidenceLevel)

    let risk = "Low"
    let advice = "Monitor symptoms and maintain a healthy lifestyle."

    if (conf >= 80) {
      risk = "High"
      advice = "Immediate consultation with a medical specialist is strongly advised."
    } else if (conf >= 50) {
      risk = "Moderate"
      advice = "Please consult a healthcare professional for proper evaluation."
    }

    return `
🩺 Disease Assessed:
${diseaseName}

📊 Confidence Level:
${confidenceLevel}%

⚠️ Risk Level:
${risk}

🛡️ Precautions:
• Avoid smoking and alcohol
• Maintain a balanced diet
• Get enough rest
• Avoid polluted environments

💡 Recommendation:
${advice}

❗ Disclaimer:
This is an AI-assisted assessment for informational purposes only.
Always consult a qualified doctor for diagnosis and treatment.
`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!disease.trim() || !confidence.trim()) return

    const confNum = parseInt(confidence)
    if (isNaN(confNum) || confNum < 0 || confNum > 100) {
      alert("Confidence must be between 0 and 100")
      return
    }

    const userMsg: Message = {
      id: Date.now(),
      type: "user",
      disease,
      confidence,
    }

    setMessages((prev) => [...prev, userMsg])
    setDisease("")
    setConfidence("")
    setIsTyping(true)

    await new Promise((r) => setTimeout(r, 1500))

    const botMsg: Message = {
      id: Date.now() + 1,
      type: "bot",
      disease,
      confidence,
      response: generateBotResponse(disease, confidence),
    }

    setIsTyping(false)
    setMessages((prev) => [...prev, botMsg])
  }

  return (
    <div className="h-screen w-screen bg-black flex justify-center items-center p-4">
      <div className="w-full max-w-2xl h-[85vh] flex flex-col bg-zinc-900 rounded-2xl border border-zinc-800">
        <header className="text-center py-4 border-b border-zinc-800 text-zinc-100 text-xl font-bold">
          VitaPredica
        </header>

        <form onSubmit={handleSubmit} className="p-4 flex gap-2 border-b border-zinc-800">
          <input
            className="flex-1 px-3 py-2 rounded-lg bg-zinc-100 text-black text-sm"
            placeholder="Disease name"
            value={disease}
            onChange={(e) => setDisease(e.target.value)}
          />
          <input
            className="w-28 px-3 py-2 rounded-lg bg-zinc-100 text-black text-sm"
            placeholder="%"
            value={confidence}
            onChange={(e) => setConfidence(e.target.value)}
          />
          <button
            type="submit"
            className="px-4 py-2 bg-cyan-400 rounded-full hover:bg-cyan-300"
          >
            <Send className="w-4 h-4 text-black" />
          </button>
        </form>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m) =>
            m.type === "user" ? (
              <UserMessage key={m.id} disease={m.disease} confidence={m.confidence} />
            ) : (
              <BotMessage key={m.id} response={m.response || ""} />
            )
          )}
          {isTyping && <TypingIndicator />}
          <div ref={bottomRef} />
        </div>

        <footer className="text-center text-xs text-zinc-500 py-2 border-t border-zinc-800">
          VitaPredica AI • Informational use only
        </footer>
      </div>
    </div>
  )
}
