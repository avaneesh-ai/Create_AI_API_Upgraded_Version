import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import AppShell from './components/AppShell'
import AccountPage from './pages/AccountPage'
import ProfilePage from './pages/ProfilePage'
import ConfirmPage from './pages/ConfirmPage'
import LockScreen from './pages/LockScreen'
import HomePage from './pages/HomePage'
import ChatPage from './pages/ChatPage'
import WhatsAppPage from './pages/WhatsAppPage'
import ContactPage from './pages/ContactPage'
import SettingsPage from './pages/SettingsPage'
import AdminPage from './pages/AdminPage'

export default function App() {
  const { account, locked, loading } = useAuth()

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <span className="spinner" />
      </div>
    )
  }

  if (account && locked) {
    return <LockScreen />
  }

  return (
    <Routes>
      <Route path="/" element={account ? <Navigate to="/app" replace /> : <AccountPage />} />
      <Route path="/signup/profile" element={account ? <Navigate to="/app" replace /> : <ProfilePage />} />
      <Route path="/signup/sent" element={account ? <Navigate to="/app" replace /> : <ConfirmPage />} />

      <Route path="/app" element={account ? <AppShell /> : <Navigate to="/" replace />}>
        <Route index element={<HomePage />} />
        <Route path="chat" element={<ChatPage />} />
        <Route path="whatsapp" element={<WhatsAppPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="admin" element={<AdminPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
