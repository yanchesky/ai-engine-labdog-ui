"use client"

import { useState, useEffect } from "react"

interface DynamicCompanyStatusProps {
  query?: string
}

const createUniversalMessages = (query: string) => {
  const truncatedQuery = query.length > 45 ? query.substring(0, 45) + "..." : query
  const currentTime = new Date().toLocaleTimeString('en-US', { hour12: false }).slice(0, 5)

  // Add random elements for more variation
  const departments = Math.floor(Math.random() * 3) + 3 // 3-5 departments
  const profiles = Math.floor(Math.random() * 50) + 100 // 100-149 profiles
  const matches = Math.floor(Math.random() * 5) + 2 // 2-6 matches

  return [
    `🏢 [COMPANY] NexGen Therapeutics: Received query: '${truncatedQuery}'`,
    `[${currentTime}]🏢 [COMPANY] Delegating to ${departments} departments...`,
    "🔍 [SEARCH] Scanning organizational knowledge base...",
    `[${currentTime}]📊 [ANALYTICS] Analyzing ${profiles} employee profiles...`,
    "🤖 [AI] Processing natural language query...",
    `[${currentTime}]💡 [INTELLIGENCE] Found ${matches} highly relevant candidates...`,
    "📋 [SYSTEM] Cross-referencing project history and expertise...",
    `[${currentTime}]⚡ [PROCESSING] Ranking results by relevance...`,
    "🎯 [MATCHING] Finalizing best matches...",
    `[${currentTime}]✅ [COMPLETE] Query processed. Displaying results...`,
  ]
}

export function DynamicCompanyStatus({ query = "your query" }: DynamicCompanyStatusProps) {
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0)
  const messages = createUniversalMessages(query)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentMessageIndex((prevIndex) =>
        (prevIndex + 1) % messages.length
      )
    }, 3000) // Change every 3 seconds

    return () => clearInterval(interval)
  }, [messages.length])

  return (
    <div className="bg-slate-900/90 text-green-400 p-2 rounded border font-mono text-xs">
      <div className="overflow-hidden">
        <div
          className="transition-all duration-300 ease-in-out"
          key={currentMessageIndex}
        >
          {messages[currentMessageIndex]}
        </div>
      </div>
    </div>
  )
}