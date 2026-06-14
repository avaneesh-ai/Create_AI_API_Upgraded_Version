import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import './AppShell.css'

export default function AppShell() {
  const { account, logout, maskEmail, isAdminDevice } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [confirmingLogout, setConfirmingLogout] = useState(false)

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <div className="shell">
      <button className="mobile-toggle" onClick={() => setMobileOpen(o => !o)} aria-label="Toggle menu">
        <i className="ti ti-menu-2" />
      </button>

      <aside className={`sidebar glass ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <img src="/assets/logo.png" alt="" className="sidebar-logo" />
          <span>Create_AI_API</span>
        </div>

        <nav className="sidebar-nav">
          <NavItem to="/app" icon="ti-home" label="Home" exact onClick={() => setMobileOpen(false)} />
          <NavItem to="/app/chat" icon="ti-sparkles" label="AI Chatbot" onClick={() => setMobileOpen(false)} />
          <NavItem to="/app/whatsapp" icon="ti-brand-whatsapp" label="WhatsApp" onClick={() => setMobileOpen(false)} />
          <NavItem to="/app/contact" icon="ti-phone" label="Contact us" onClick={() => setMobileOpen(false)} />
          <NavItem to="/app/settings" icon="ti-settings" label="Settings" onClick={() => setMobileOpen(false)} />
          {isAdminDevice && (
            <NavItem to="/app/admin" icon="ti-shield-lock" label="Admin" onClick={() => setMobileOpen(false)} />
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="avatar"><i className="ti ti-user" /></div>
            <div className="sidebar-user-info">
              <span className="sidebar-user-name">{account?.name}</span>
              <span className="sidebar-user-email">{maskEmail(account?.email)}</span>
            </div>
          </div>
          {!confirmingLogout ? (
            <button className="btn btn-ghost btn-block" onClick={() => setConfirmingLogout(true)}>
              <i className="ti ti-logout" /> Log out
            </button>
          ) : (
            <div className="logout-confirm">
              <p className="muted small">This clears your details, key, and chat history from this device.</p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-ghost btn-block" onClick={() => setConfirmingLogout(false)}>Cancel</button>
                <button className="btn btn-primary btn-block" onClick={handleLogout}>Log out</button>
              </div>
            </div>
          )}
        </div>
      </aside>

      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}

function NavItem({ to, icon, label, exact, onClick }) {
  return (
    <NavLink
      to={to}
      end={exact}
      onClick={onClick}
      className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`}
    >
      <i className={`ti ${icon}`} aria-hidden="true" />
      <span>{label}</span>
    </NavLink>
  )
}
