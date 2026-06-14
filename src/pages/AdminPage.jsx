import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './PageCommon.css'
import './AdminPage.css'

export default function AdminPage() {
  const { isAdminDevice, getDirectory, maskEmail } = useAuth()

  if (!isAdminDevice) {
    return <Navigate to="/app" replace />
  }

  const users = getDirectory()
  const proUsers = users.filter(u => u.plan === 'pro')

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h2>Admin</h2>
          <p className="muted small">
            Visible only on this device — everyone registered on Create_AI_API, and their Pro subscriptions
          </p>
        </div>
      </header>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card glass metric-card">
          <p className="muted small">Registered users</p>
          <p className="metric-number">{users.length}</p>
        </div>
        <div className="card glass metric-card">
          <p className="muted small">Pro subscribers</p>
          <p className="metric-number">{proUsers.length}</p>
        </div>
        <div className="card glass metric-card">
          <p className="muted small">Pro revenue</p>
          <p className="metric-number">${proUsers.length * 25}/yr</p>
        </div>
      </div>

      <section className="settings-section">
        <h3>Registered users</h3>
        <div className="card glass" style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Mobile</th>
                <th>Plan</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>{u.name || '—'}</td>
                  <td>{maskEmail(u.email)}</td>
                  <td>{u.mobile || '—'}</td>
                  <td>
                    <span className={`pill ${u.plan === 'pro' ? 'pill-pro' : ''}`}>
                      {u.plan === 'pro' ? 'Pro' : 'Free'}
                    </span>
                  </td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={5} className="muted" style={{ textAlign: 'center', padding: 24 }}>
                    No registered users yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="settings-section">
        <h3>Pro subscription payments</h3>
        <div className="card glass" style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Reference</th>
                <th>Paid on</th>
              </tr>
            </thead>
            <tbody>
              {proUsers.map(u => (
                <tr key={u.id}>
                  <td>{u.name || '—'}</td>
                  <td>{maskEmail(u.email)}</td>
                  <td>${u.payment?.amount ?? 25}.00 / {u.payment?.currency ?? 'USD'}</td>
                  <td>
                    <span className="pill pill-method">
                      <i className="ti ti-qrcode" style={{ marginRight: 4 }} />
                      {u.payment?.method ?? 'QR code'}
                    </span>
                  </td>
                  <td className="mono">{u.payment?.reference ?? '—'}</td>
                  <td>{u.proSince ? new Date(u.proSince).toLocaleDateString() : '—'}</td>
                </tr>
              ))}
              {proUsers.length === 0 && (
                <tr>
                  <td colSpan={6} className="muted" style={{ textAlign: 'center', padding: 24 }}>
                    No Pro subscriptions yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <p className="muted small" style={{ marginTop: 8 }}>
        This view reflects accounts and payments recorded on this device's local data. In production,
        the admin tab would read from a shared backend so accounts and payments from other devices
        appear here too.
      </p>
    </div>
  )
}
