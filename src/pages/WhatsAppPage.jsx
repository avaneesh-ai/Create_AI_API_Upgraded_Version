import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import './PageCommon.css'
import './WhatsAppPage.css'

export default function WhatsAppPage() {
  const { account } = useAuth()
  const [number, setNumber] = useState('')
  const [connected, setConnected] = useState(false)
  const [saving, setSaving] = useState(false)

  function handleConnect(e) {
    e.preventDefault()
    if (!number.trim()) return
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      setConnected(true)
    }, 700)
  }

  function handleDisconnect() {
    setConnected(false)
    setNumber('')
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h2>Configure WhatsApp</h2>
          <p className="muted small">Bring the Create_AI chatbot to your WhatsApp</p>
        </div>
      </header>

      {!connected ? (
        <div className="card glass" style={{ maxWidth: 460 }}>
          <div className="card-icon" style={{ background: 'rgba(45, 168, 86, 0.12)', color: '#1f7a3f' }}>
            <i className="ti ti-brand-whatsapp" />
          </div>
          <h3>Connect your WhatsApp number</h3>
          <p className="muted small" style={{ marginBottom: 16 }}>
            Add your WhatsApp number to receive a friendly chatbot that can answer questions about
            Create_AI_API — like a normal friend, right in your chats.
          </p>
          <form onSubmit={handleConnect}>
            <div className="field" style={{ marginBottom: 16 }}>
              <label htmlFor="wa-number">WhatsApp number</label>
              <input
                id="wa-number"
                type="tel"
                placeholder="+91 90000 00000"
                value={number}
                onChange={e => setNumber(e.target.value)}
              />
            </div>
            <button className="btn btn-primary btn-block" type="submit" disabled={saving}>
              {saving ? <span className="spinner" /> : 'Configure WhatsApp'}
            </button>
          </form>
          <div className="privacy-note" style={{ marginTop: 16 }}>
            <i className="ti ti-shield-check" aria-hidden="true" />
            <span>Your number is stored on this device only and used solely to set up the WhatsApp chatbot.</span>
          </div>
        </div>
      ) : (
        <div className="card glass" style={{ maxWidth: 460 }}>
          <div className="card-icon" style={{ background: 'rgba(45, 168, 86, 0.12)', color: '#1f7a3f' }}>
            <i className="ti ti-circle-check" />
          </div>
          <h3>WhatsApp connected</h3>
          <p className="muted small" style={{ marginBottom: 16 }}>
            {number} is now connected. Message the Create_AI chatbot on WhatsApp anytime — it'll chat
            like a friend and can answer questions about how Create_AI_API works.
          </p>

          <div className="wa-preview">
            <div className="wa-preview-header">
              <div className="wa-avatar"><img src="/assets/logo.png" alt="" /></div>
              <div>
                <p style={{ fontWeight: 600, fontSize: 14 }}>Create_AI</p>
                <p className="muted" style={{ fontSize: 12 }}>via WhatsApp</p>
              </div>
            </div>
            <div className="wa-bubble wa-bubble-in">
              Hey! 👋 I'm the Create_AI assistant. Ask me anything about your app — features, your API
              key, billing, whatever's on your mind.
            </div>
            <div className="wa-bubble wa-bubble-out">
              How do I find my API key again?
            </div>
            <div className="wa-bubble wa-bubble-in">
              Open Create_AI_API and go to Settings — your key's right there, with a copy button. Want
              me to walk you through it?
            </div>
          </div>

          <button className="btn btn-ghost btn-block" style={{ marginTop: 16 }} onClick={handleDisconnect}>
            Disconnect
          </button>
        </div>
      )}
    </div>
  )
}
