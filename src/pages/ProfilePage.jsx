import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../context/AuthContext'

export default function ProfilePage() {
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [error, setError] = useState('')
  const { pendingEmail, completeProfile } = useAuth()
  const navigate = useNavigate()

  if (!pendingEmail) {
    navigate('/')
    return null
  }

  function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const result = completeProfile(name, mobile)
    if (!result.ok) {
      setError(result.error)
      return
    }
    navigate('/signup/sent', { state: { name: result.name, mobile: result.mobile } })
  }

  return (
    <AuthLayout step={2}>
      <h2>Tell us about you</h2>
      <p className="sub muted">We'll send a login link to {pendingEmail}.</p>

      {error && <div className="auth-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input
            id="name"
            type="text"
            placeholder="Your name"
            value={name}
            onChange={e => setName(e.target.value)}
            autoComplete="name"
          />
        </div>
        <div className="field">
          <label htmlFor="mobile">Mobile number</label>
          <input
            id="mobile"
            type="tel"
            placeholder="+91 90000 00000"
            value={mobile}
            onChange={e => setMobile(e.target.value)}
            autoComplete="tel"
          />
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button type="button" className="btn btn-ghost btn-block" onClick={() => navigate('/')}>Back</button>
          <button className="btn btn-primary btn-block" type="submit">Next</button>
        </div>
      </form>

      <div className="privacy-note">
        <i className="ti ti-lock" aria-hidden="true" />
        <span>Your name and mobile number stay on this device and are never sent to the chatbot.</span>
      </div>
    </AuthLayout>
  )
}
