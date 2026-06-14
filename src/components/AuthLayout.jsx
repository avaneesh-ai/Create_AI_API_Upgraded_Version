import './AuthLayout.css'

export default function AuthLayout({ step, children }) {
  return (
    <div className="auth-shell">
      <div className="auth-card glass">
        <div className="auth-brand">
          <img src="/assets/logo.png" alt="" className="auth-logo" />
          <span className="auth-wordmark">Create_AI_API</span>
        </div>
        <div className="auth-steps">
          <StepDot active={step >= 1} label="Account" />
          <StepDot active={step >= 2} label="Profile" />
          <StepDot active={step >= 3} label="Confirm" />
        </div>
        {children}
      </div>
    </div>
  )
}

function StepDot({ active, label }) {
  return (
    <div className={`step-dot ${active ? 'step-dot-active' : ''}`}>
      <span className="step-dot-circle" />
      <span className="step-dot-label">{label}</span>
    </div>
  )
}
