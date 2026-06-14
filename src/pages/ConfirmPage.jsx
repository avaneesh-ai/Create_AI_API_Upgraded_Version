import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import '../components/MockInbox.css'
import { useAuth } from '../context/AuthContext'

export default function ConfirmPage() {
  const [stage, setStage] = useState('sent') // 'sent' | 'confirm'
  const { pendingEmail, confirmLogin, maskEmail } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { name, mobile } = location.state || {}

  if (!pendingEmail || !name || !mobile) {
    navigate('/')
    return null
  }

  function handleConfirm() {
    confirmLogin(name, mobile)
    navigate('/app')
  }

  return (
    <AuthLayout step={3}>
      {stage === 'sent' && (
        <>
          <h2>Open the login link</h2>
          <p className="sub muted">We sent a link to {maskEmail(pendingEmail)}.</p>

          <div className="mock-inbox glass">
            <div className="mock-inbox-header">
              <img src="/assets/logo.png" alt="" className="mock-inbox-logo" />
              <div>
                <p style={{ fontWeight: 600, fontSize: 14 }}>Create_AI_API · Confirm your login</p>
                <p className="muted" style={{ fontSize: 12.5 }}>to {maskEmail(pendingEmail)}</p>
              </div>
            </div>
            <p className="muted" style={{ fontSize: 13.5, margin: '12px 0 16px' }}>
              Tap the secure link below to finish signing in and generate your API key.
            </p>
            <button className="btn btn-primary btn-block" onClick={() => setStage('confirm')}>
              Open your login link
            </button>
          </div>

          <button className="btn btn-ghost btn-block" style={{ marginTop: 14 }} onClick={() => navigate('/signup/profile')}>
            Edit details
          </button>
        </>
      )}

      {stage === 'confirm' && (
        <>
          <h2>Do you want to login to this app?</h2>
          <p className="sub muted">
            Confirming will create your API key, powered by your Ollama-backed chatbot.
          </p>
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn btn-ghost btn-block" onClick={() => setStage('sent')}>Cancel</button>
            <button className="btn btn-primary btn-block" onClick={handleConfirm}>Okay</button>
          </div>
        </>
      )}
    </AuthLayout>
  )
}
