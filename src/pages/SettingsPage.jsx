import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import InstallPrompt from '../components/InstallPrompt'
import QRCodeView from '../components/QRCodeView'
import './PageCommon.css'
import './SettingsPage.css'

export default function SettingsPage() {
  const { account, maskEmail, maskKey, regenerateApiKey, logout, upgradeToPro } = useAuth()
  const navigate = useNavigate()
  const [showKey, setShowKey] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showInstall, setShowInstall] = useState(false)
  const [confirmingClear, setConfirmingClear] = useState(false)
  const [confirmingRegen, setConfirmingRegen] = useState(false)
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [paying, setPaying] = useState(false)

  const apiKey = account?.apiKey || ''
  const displayKey = showKey ? apiKey : maskKey(apiKey)

  function handleCopy() {
    navigator.clipboard.writeText(apiKey)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  function handleRegen() {
    regenerateApiKey()
    setConfirmingRegen(false)
    setShowKey(false)
  }

  function handleClearData() {
    logout()
    navigate('/')
  }

  function handleConfirmPayment() {
    setPaying(true)
    setTimeout(() => {
      upgradeToPro()
      setPaying(false)
      setShowUpgrade(false)
    }, 900)
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://your-app.vercel.app'

  const snippetKey = showKey ? apiKey : maskKey(apiKey)
  const snippet = `curl ${origin}/api/chat \\
  -H "Authorization: Bearer ${snippetKey}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "qwen3.5",
    "messages": [
      { "role": "user", "content": "Hello!" }
    ]
  }'`

  function handleCopySnippet() {
    const realSnippet = `curl ${origin}/api/chat \\
  -H "Authorization: Bearer ${apiKey}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "qwen3.5",
    "messages": [
      { "role": "user", "content": "Hello!" }
    ]
  }'`
    navigator.clipboard.writeText(realSnippet)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h2>Settings</h2>
          <p className="muted small">Manage your API key, account, and security</p>
        </div>
      </header>

      <section className="settings-section">
        <h3>API key</h3>
        <div className="card glass">
          <p className="muted small" style={{ marginBottom: 12 }}>
            This key is powered by your Ollama server, connected through this app's chat endpoint. Use it
            in your own app to call the chatbot, the same way OpenAI, Anthropic, and Ollama Cloud API
            keys work.
          </p>
          <div className="key-row">
            <code className="key-display">{displayKey}</code>
            <button className="icon-btn" onClick={() => setShowKey(s => !s)} aria-label={showKey ? 'Hide key' : 'Show key'}>
              <i className={`ti ${showKey ? 'ti-eye-off' : 'ti-eye'}`} />
            </button>
            <button className="icon-btn" onClick={handleCopy} aria-label="Copy key">
              <i className={`ti ${copied ? 'ti-check' : 'ti-copy'}`} />
            </button>
          </div>

          {!confirmingRegen ? (
            <button className="btn btn-ghost" style={{ marginTop: 14 }} onClick={() => setConfirmingRegen(true)}>
              <i className="ti ti-refresh" /> Regenerate key
            </button>
          ) : (
            <div className="confirm-box">
              <p className="muted small">Regenerating will invalidate your current key. Continue?</p>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <button className="btn btn-ghost btn-block" onClick={() => setConfirmingRegen(false)}>Cancel</button>
                <button className="btn btn-primary btn-block" onClick={handleRegen}>Regenerate</button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="settings-section">
        <h3>Use it in your app</h3>
        <div className="card glass">
          <p className="muted small" style={{ marginBottom: 12 }}>
            Send this request from your own app to chat with your Ollama models using your key.
          </p>
          <div className="snippet-wrap">
            <pre className="snippet">{snippet}</pre>
            <button className="icon-btn snippet-copy" onClick={handleCopySnippet} aria-label="Copy snippet">
              <i className={`ti ${copied ? 'ti-check' : 'ti-copy'}`} />
            </button>
          </div>
          <p className="muted small" style={{ marginTop: 10 }}>
            The key in this snippet is masked on screen, but copy always copies your real key.
          </p>
        </div>
      </section>

      <section className="settings-section">
        <h3>Account</h3>
        <div className="card glass">
          <div className="account-row">
            <span className="muted">Email</span>
            <span>{maskEmail(account?.email)}</span>
          </div>
          <div className="account-row">
            <span className="muted">Name</span>
            <span>{account?.name}</span>
          </div>
          <div className="account-row">
            <span className="muted">Mobile</span>
            <span>{account?.mobile}</span>
          </div>
        </div>
      </section>

      <section className="settings-section">
        <h3>Subscription</h3>
        {account?.plan === 'pro' ? (
          <div className="card glass pro-card pro-card-active">
            <div className="card-icon pro-icon"><i className="ti ti-rocket" /></div>
            <div>
              <p style={{ fontWeight: 600 }}>You're on Create_AI_API Pro</p>
              <p className="muted small">
                $25/year — active since {account.proSince ? new Date(account.proSince).toLocaleDateString() : '—'}.
              </p>
            </div>
          </div>
        ) : (
          <div className="card glass pro-card">
            <div className="card-icon pro-icon"><i className="ti ti-rocket" /></div>
            <div className="pro-card-body">
              <p style={{ fontWeight: 600 }}>Upgrade to Pro</p>
              <p className="muted small">
                $25 per year — pay by scanning a QR code. Pro is recorded on this account and visible
                in the Admin tab.
              </p>
              <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => setShowUpgrade(true)}>
                Upgrade for $25/year
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="settings-section">
        <h3>Security &amp; privacy</h3>
        <div className="card glass security-list">
          <SecurityItem icon="ti-key-off" title="Password never saved" desc="Cleared from memory after the account step." status="on" />
          <SecurityItem icon="ti-database-off" title="Details stay on this device" desc="Email, name, and mobile are never sent anywhere, including to the chatbot." status="on" />
          <SecurityItem icon="ti-eye-off" title="API key masked by default" desc="Shown only when you choose to reveal it." status="on" />
          <SecurityItem icon="ti-clock-pause" title="Idle auto-lock" desc="Locks the screen after 2 minutes of inactivity." status="on" />
          <SecurityItem icon="ti-trash" title="Log out wipes everything" desc="Account, key, and chat history are all cleared." status="on" />
        </div>
        <div className="privacy-note" style={{ marginTop: 12 }}>
          <i className="ti ti-info-circle" aria-hidden="true" />
          <span>
            These protections reduce on-screen exposure on this device. Full protection against data
            breaches requires a server that hashes passwords, encrypts personal data, and stores only
            hashed API keys.
          </span>
        </div>
      </section>

      <section className="settings-section">
        <h3>App</h3>
        <div className="card glass" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button className="btn btn-ghost btn-block" onClick={() => setShowInstall(true)}>
            <i className="ti ti-download" /> Install app
          </button>
          {!confirmingClear ? (
            <button className="btn btn-ghost btn-block" onClick={() => setConfirmingClear(true)}>
              <i className="ti ti-trash" /> Clear local data
            </button>
          ) : (
            <div className="confirm-box">
              <p className="muted small">This logs you out and removes your account, key, and chat history from this device.</p>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <button className="btn btn-ghost btn-block" onClick={() => setConfirmingClear(false)}>Cancel</button>
                <button className="btn btn-danger" onClick={handleClearData}>Clear data</button>
              </div>
            </div>
          )}
        </div>
      </section>

      {showInstall && <InstallPrompt onClose={() => setShowInstall(false)} />}

      {showUpgrade && account?.plan !== 'pro' && (
        <div className="modal-backdrop" onClick={() => setShowUpgrade(false)}>
          <div className="card glass modal-card" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowUpgrade(false)} aria-label="Close">
              <i className="ti ti-x" />
            </button>
            <h3 style={{ marginBottom: 4 }}>Pay with QR code</h3>
            <p className="muted small" style={{ marginBottom: 16 }}>
              Scan this code with your payment app to subscribe to Create_AI_API Pro for $25/year.
            </p>
            <div className="qr-wrap">
              <QRCodeView value={`${origin}/pay?plan=pro&amount=25&currency=USD`} />
            </div>
            <p className="muted small" style={{ textAlign: 'center', marginTop: 12 }}>$25.00 / year</p>
            <button className="btn btn-primary btn-block" style={{ marginTop: 16 }} onClick={handleConfirmPayment} disabled={paying}>
              {paying ? <span className="spinner" /> : "I've completed the payment"}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function SecurityItem({ icon, title, desc, status }) {
  return (
    <div className="security-item">
      <div className="security-icon"><i className={`ti ${icon}`} /></div>
      <div className="security-text">
        <p style={{ fontWeight: 600, fontSize: 13.5 }}>{title}</p>
        <p className="muted small">{desc}</p>
      </div>
      <span className={`status-pill status-${status}`}>{status === 'on' ? 'On' : 'Off'}</span>
    </div>
  )
}
