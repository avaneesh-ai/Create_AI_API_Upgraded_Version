import { useAuth } from '../context/AuthContext'
import './LockScreen.css'

export default function LockScreen() {
  const { unlock, account } = useAuth()

  return (
    <div className="lock-shell">
      <div className="lock-card glass">
        <img src="/assets/logo.png" alt="" className="lock-logo" />
        <h2>Session locked</h2>
        <p className="muted" style={{ margin: '8px 0 20px' }}>
          You were inactive for a couple of minutes, so Create_AI_API locked the screen to keep your
          details private.
        </p>
        <button className="btn btn-primary btn-block" onClick={unlock}>
          <i className="ti ti-lock-open" /> Unlock
        </button>
        {account && <p className="muted small" style={{ marginTop: 14 }}>Signed in as {account.email[0]}***</p>}
      </div>
    </div>
  )
}
