import { useEffect, useState } from 'react'
import './InstallPrompt.css'

export default function InstallPrompt({ onClose }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [installed, setInstalled] = useState(false)

  useEffect(() => {
    function handler(e) {
      e.preventDefault()
      setDeferredPrompt(e)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  async function handleInstall() {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') setInstalled(true)
    setDeferredPrompt(null)
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="card glass modal-card" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">
          <i className="ti ti-x" />
        </button>
        <img src="/assets/logo.png" alt="" className="modal-logo" />
        <h3 style={{ marginBottom: 4 }}>Install Create_AI_API</h3>
        <p className="muted small" style={{ marginBottom: 16 }}>
          Install the app to your device so your account, API key, and chat history stay saved —
          no need to log in again and again.
        </p>

        {deferredPrompt && !installed && (
          <button className="btn btn-primary btn-block" onClick={handleInstall}>
            <i className="ti ti-download" /> Install now
          </button>
        )}

        {installed && (
          <div className="install-success">
            <i className="ti ti-check" /> Installed — open Create_AI_API from your home screen or app list.
          </div>
        )}

        {!deferredPrompt && !installed && (
          <div className="install-steps">
            <div className="install-step">
              <p style={{ fontWeight: 600, fontSize: 13.5 }}>Desktop (Chrome / Edge)</p>
              <p className="muted small">Click the install icon in the address bar, or open the browser menu and choose "Install Create_AI_API".</p>
            </div>
            <div className="install-step">
              <p style={{ fontWeight: 600, fontSize: 13.5 }}>Mobile</p>
              <p className="muted small">Open the browser menu and choose "Add to Home screen".</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
