import { useState, useEffect, useRef } from 'react'
import ClippyCharacter from './components/ClippyCharacter'
import { getResponse } from './utils/responses'
import './App.css'

interface Message {
  id: number
  text: string
  from: 'user' | 'clippy'
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 0, text: "Hi! I'm Clippy. Press Ctrl+/ anytime to summon me!", from: 'clippy' }
  ])
  const [input, setInput] = useState('')
  const [clippyState, setClippyState] = useState<'idle' | 'talking' | 'thinking'>('idle')
  const inputRef = useRef<HTMLInputElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    window.api.onWindowShown(() => inputRef.current?.focus())
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleClear = () => {
    setMessages([{ id: Date.now(), text: "Hi! I'm Clippy. Press Ctrl+/ anytime to summon me!", from: 'clippy' }])
    setClippyState('idle')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const text = input.trim()
    if (!text) return
    setMessages((prev) => [...prev, { id: Date.now(), text, from: 'user' }])
    setInput('')
    setClippyState('thinking')
    const reply = await getResponse(text)
    setMessages((prev) => [...prev, { id: Date.now() + 1, text: reply, from: 'clippy' }])
    setClippyState('talking')
    setTimeout(() => setClippyState('idle'), 2000)
  }

  return (
    <div className="app">
      {/* Clippy — drag the window by grabbing him */}
      <div className="drag-handle">
        <ClippyCharacter state={clippyState} />
      </div>

      {/* Floating speech bubbles */}
      <div className="messages">
        {messages.map((msg) => (
          <div key={msg.id} className={`bubble bubble-${msg.from}`}>
            {msg.text}
          </div>
        ))}
        {clippyState === 'thinking' && (
          <div className="bubble bubble-clippy thinking-dots">
            <span>·</span>
            <span>·</span>
            <span>·</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Floating input bar */}
      <form onSubmit={handleSubmit} className="input-bar">
        <button type="button" className="clear-btn" onClick={handleClear} title="Clear conversation">✕</button>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Clippy something..."
          autoFocus
        />
        <button type="submit">→</button>
      </form>
    </div>
  )
}
