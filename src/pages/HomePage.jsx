import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import InstallPrompt from '../components/InstallPrompt'
import './PageCommon.css'

export default function HomePage() {
  const { account, maskEmail } = useAuth()
  const navigate = useNavigate()
  const [showInstall, setShowInstall] = useState(false)

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h2>Welcome, {account?.name?.split(' ')[0]}</h2>
          <p className="muted">Your API key is ready, powered by your Ollama-backed chatbot.</p>
        </div>
      </header>

      <div className="grid-2">
        <div className="card glass">
          <div className="card-icon"><i className="ti ti-sparkles" /></div>
          <h3>AI Chatbot</h3>
          <p className="muted small">Chat with Qwen models on your Ollama server using your API key.</p>
          <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={() => navigate('/app/chat')}>
            Open chatbot
          </button>
        </div>

        <div className="card glass">
          <div className="card-icon"><i className="ti ti-key" /></div>
          <h3>API key</h3>
          <p className="muted small">View, copy, or regenerate your key in Settings.</p>
          <button className="btn btn-ghost" style={{ marginTop: 14 }} onClick={() => navigate('/app/settings')}>
            Go to settings
          </button>
        </div>

        <div className="card glass">
          <div className="card-icon"><i className="ti ti-brand-whatsapp" /></div>
          <h3>WhatsApp</h3>
          <p className="muted small">Configure a chatbot on WhatsApp that answers questions about the app.</p>
          <button className="btn btn-ghost" style={{ marginTop: 14 }} onClick={() => navigate('/app/whatsapp')}>
            Configure
          </button>
        </div>

        <div className="card glass">
          <div className="card-icon"><i className="ti ti-download" /></div>
          <h3>Install the app</h3>
          <p className="muted small">Add Create_AI_API to your device so your details stay saved.</p>
          <button className="btn btn-ghost" style={{ marginTop: 14 }} onClick={() => setShowInstall(true)}>
            Install
          </button>
        </div>

        <div className="card glass">
          <div className="card-icon"><i className="ti ti-rocket" /></div>
          <h3>{account?.plan === 'pro' ? 'Create_AI_API Pro' : 'Go Pro'}</h3>
          <p className="muted small">
            {account?.plan === 'pro'
              ? 'You\'re subscribed for $25/year.'
              : '$25/year, pay by scanning a QR code in Settings.'}
          </p>
          <button className="btn btn-ghost" style={{ marginTop: 14 }} onClick={() => navigate('/app/settings')}>
            {account?.plan === 'pro' ? 'View subscription' : 'Upgrade'}
          </button>
        </div>
      </div>

      <section style={{ marginTop: 28 }}>
        <h3 style={{ marginBottom: 12, fontSize: 16 }}>Account</h3>
        <div className="card glass">
          <div className="account-row">
            <span className="muted">Email</span>
            <span>{maskEmail(account?.email)}</span>
          </div>
          <div className="account-row">
            <span className="muted">Mobile</span>
            <span>{account?.mobile}</span>
          </div>
          <div className="account-row">
            <span className="muted">Session</span>
            <span><i className="ti ti-clock-shield" style={{ marginRight: 6 }} />Auto-lock after 2 min idle</span>
          </div>
        </div>
      </section>

      {showInstall && <InstallPrompt onClose={() => setShowInstall(false)} />}
    </div>
  )
}
