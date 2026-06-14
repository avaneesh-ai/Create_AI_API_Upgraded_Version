import { useState } from 'react'
import './PageCommon.css'
import './ContactPage.css'

export default function ContactPage() {
  const [calling, setCalling] = useState(false)
  const [callState, setCallState] = useState('idle') // idle | ringing | connected | ended

  function startCall() {
    setCalling(true)
    setCallState('ringing')
    setTimeout(() => setCallState('connected'), 1400)
  }

  function endCall() {
    setCallState('ended')
    setTimeout(() => {
      setCalling(false)
      setCallState('idle')
    }, 800)
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h2>Contact us</h2>
          <p className="muted small">Reach Create_AI by phone, with an AI chatbot that can answer anything</p>
        </div>
      </header>

      <div className="card glass" style={{ maxWidth: 460 }}>
        <div className="card-icon"><i className="ti ti-phone" /></div>
        <h3>Talk to Create_AI</h3>
        <p className="muted small" style={{ marginBottom: 16 }}>
          Start a call and the Create_AI assistant will answer — ask it anything about
          Create_AI_API, your account, or how a feature works, just like talking to a person.
        </p>

        {!calling ? (
          <button className="btn btn-primary btn-block" onClick={startCall}>
            <i className="ti ti-phone-outgoing" /> Call Create_AI
          </button>
        ) : (
          <div className="call-card">
            <div className="call-avatar">
              <img src="/assets/logo.png" alt="" />
              {callState === 'connected' && <span className="call-pulse" />}
            </div>
            <p style={{ fontWeight: 600, marginTop: 10 }}>Create_AI</p>
            <p className="muted small">
              {callState === 'ringing' && 'Calling…'}
              {callState === 'connected' && 'Connected — ask your question'}
              {callState === 'ended' && 'Call ended'}
            </p>

            {callState === 'connected' && (
              <div className="call-transcript">
                <p className="call-line call-line-ai">
                  Hi, this is Create_AI. How can I help with your app today?
                </p>
              </div>
            )}

            <button className="btn btn-danger" style={{ marginTop: 16 }} onClick={endCall}>
              <i className="ti ti-phone-off" /> End call
            </button>
          </div>
        )}
      </div>

      <div className="card glass" style={{ maxWidth: 460, marginTop: 16 }}>
        <h3 style={{ marginBottom: 8, fontSize: 15 }}>Other ways to reach us</h3>
        <div className="account-row">
          <span className="muted">WhatsApp</span>
          <span>Configure in the WhatsApp tab</span>
        </div>
        <div className="account-row">
          <span className="muted">In-app chat</span>
          <span>Open AI Chatbot</span>
        </div>
      </div>
    </div>
  )
}
