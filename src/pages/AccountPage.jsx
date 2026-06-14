import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../context/AuthContext'

export default function AccountPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const { startSignup } = useAuth()
  const navigate = useNavigate()

  function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const result = startSignup(email, password)
    if (!result.ok) {
      setError(result.error)
      return
    }
    // Password is discarded here — never stored or passed forward
    setPassword('')
    navigate('/signup/profile')
  }

  return (
    <AuthLayout step={1}>
      <h2>Create your account</h2>
      <p className="sub muted">Email and password — at least 8 characters.</p>

      {error && <div className="auth-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="email">Email id</label>
          <input
            id="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            autoComplete="email"
          />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <div style={{ position: 'relative' }}>
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter at least 8 characters"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="new-password"
              style={{ paddingRight: 64 }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(s => !s)}
              style={{
                position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                background: 'transparent', border: 'none', color: 'var(--text-secondary)',
                fontSize: 13, fontWeight: 600, padding: '4px 8px',
              }}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>
        <button className="btn btn-primary btn-block" type="submit">Next</button>
      </form>

      <div className="privacy-note">
        <i className="ti ti-shield-check" aria-hidden="true" />
        <span>Your password is never saved — it's wiped from memory the moment you continue.</span>
      </div>
    </AuthLayout>
  )
}
