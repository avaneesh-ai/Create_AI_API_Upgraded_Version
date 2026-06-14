import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { sendChatMessage, QWEN_MODELS, PROMPT_CHIPS } from '../lib/chatbot'
import './PageCommon.css'
import './ChatPage.css'

const HISTORY_KEY = 'caiapi_chat_history'
const GREETING = "Hi, I'm the Create_AI chatbot — now running through your Create_AI_API key. Ask me anything about your app, or pick a prompt below to get started."

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveHistory(messages) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(messages))
}

export default function ChatPage() {
  const { account } = useAuth()
  const [model, setModel] = useState(QWEN_MODELS[0].id)
  const [messages, setMessages] = useState(() => loadHistory())
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const scrollRef = useRef(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, streaming])

  function persist(next) {
    setMessages(next)
    saveHistory(next)
  }

  function clearChat() {
    persist([])
  }

  async function handleSend(textOverride) {
    const text = (textOverride ?? input).trim()
    if (!text || streaming) return

    const userMsg = { role: 'user', content: text, id: crypto.randomUUID() }
    const withUser = [...messages, userMsg]
    persist(withUser)
    setInput('')
    setStreaming(true)

    const assistantMsg = { role: 'assistant', content: '', id: crypto.randomUUID() }
    let working = [...withUser, assistantMsg]
    setMessages(working)

    let buffer = ''
    // Only role + content are sent — no email, name, or mobile ever leaves the device
    const apiMessages = withUser.map(m => ({ role: m.role, content: m.content }))

    await sendChatMessage({
      apiKey: account.apiKey,
      model,
      messages: apiMessages,
      onToken: (chunk) => {
        buffer += chunk
        working = working.map(m => (m.id === assistantMsg.id ? { ...m, content: buffer } : m))
        setMessages(working)
      },
      onDone: () => {
        persist(working)
        setStreaming(false)
      },
      onError: () => {
        working = working.map(m => (m.id === assistantMsg.id
          ? { ...m, content: "I couldn't reach the Create_AI chatbot right now. Please check your connection and try again." }
          : m))
        persist(working)
        setStreaming(false)
      },
    })
  }

  function handleSubmit(e) {
    e.preventDefault()
    handleSend()
  }

  return (
    <div className="page chat-page">
      <header className="page-header">
        <div>
          <h2>AI Chatbot</h2>
          <p className="muted small">ChatGPT-style chat, powered by your Create_AI_API key</p>
        </div>
        <div className="chat-header-actions">
          <ModelPicker value={model} onChange={setModel} />
          <button className="btn btn-ghost" onClick={clearChat}>
            <i className="ti ti-trash" /> Clear
          </button>
        </div>
      </header>

      <div className="chat-window glass">
        <div className="chat-scroll" ref={scrollRef}>
          {messages.length === 0 && (
            <div className="bubble bubble-ai">
              <div className="bubble-avatar"><img src="/assets/logo.png" alt="" /></div>
              <div className="bubble-content">{GREETING}</div>
            </div>
          )}
          {messages.map(m => (
            <div key={m.id} className={`bubble ${m.role === 'user' ? 'bubble-user' : 'bubble-ai'}`}>
              {m.role === 'assistant' && (
                <div className="bubble-avatar"><img src="/assets/logo.png" alt="" /></div>
              )}
              <div className="bubble-content">
                {m.content || (streaming && <span className="typing-dots"><span /><span /><span /></span>)}
              </div>
            </div>
          ))}
        </div>

        {messages.length === 0 && (
          <div className="prompt-chips">
            {PROMPT_CHIPS.map(chip => (
              <button key={chip.label} className="chip" onClick={() => handleSend(chip.prompt)}>
                {chip.label}
              </button>
            ))}
          </div>
        )}

        <form className="chat-input" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Message AI Chatbot..."
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={streaming}
          />
          <button className="btn btn-primary" type="submit" disabled={streaming || !input.trim()} aria-label="Send">
            {streaming ? <span className="spinner" /> : <i className="ti ti-arrow-up" />}
          </button>
        </form>
      </div>
    </div>
  )
}

function ModelPicker({ value, onChange }) {
  return (
    <div className="model-picker">
      <i className="ti ti-cpu" aria-hidden="true" />
      <select value={value} onChange={e => onChange(e.target.value)} aria-label="Choose model">
        {QWEN_MODELS.map(m => (
          <option key={m.id} value={m.id}>{m.name} — {m.tag}</option>
        ))}
      </select>
      <i className="ti ti-chevron-down" aria-hidden="true" />
    </div>
  )
}
