import { createContext, useContext, useEffect, useRef, useState } from 'react'

const AuthContext = createContext(null)

const SESSION_KEY = 'caiapi_session'
const DIRECTORY_KEY = 'caiapi_directory' // admin-visible record of every account registered on this device
const ADMIN_DEVICE_KEY = 'caiapi_admin_device'
const IDLE_LIMIT_MS = 2 * 60 * 1000 // 2 minutes

function maskEmail(email) {
  if (!email || !email.includes('@')) return email
  const [user, domain] = email.split('@')
  if (user.length <= 2) return `${user[0]}***@${domain}`
  return `${user.slice(0, 2)}${'*'.repeat(Math.max(user.length - 2, 3))}@${domain}`
}

function maskKey(key) {
  if (!key) return ''
  return `${key.slice(0, 7)}${'•'.repeat(8)}${key.slice(-4)}`
}

function generateApiKey() {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let body = ''
  for (let i = 0; i < 32; i++) body += chars[Math.floor(Math.random() * chars.length)]
  return `cai-${body}`
}

function loadDirectory() {
  try {
    const raw = localStorage.getItem(DIRECTORY_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveDirectory(entries) {
  localStorage.setItem(DIRECTORY_KEY, JSON.stringify(entries))
}

export function AuthProvider({ children }) {
  const [account, setAccount] = useState(null) // { email, name, mobile, apiKey, plan, proSince } - in-memory only
  const [pendingEmail, setPendingEmail] = useState(null) // held only during signup, before profile step
  const [locked, setLocked] = useState(false)
  const [loading, setLoading] = useState(true)
  const [isAdminDevice, setIsAdminDevice] = useState(false)
  const idleTimer = useRef(null)

  // On mount: restore a saved profile (no password) if present
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY)
      if (raw) {
        const saved = JSON.parse(raw)
        setAccount(saved)
      }
    } catch {
      // ignore corrupted session
    }

    // The first device to ever register an account on Create_AI_API becomes the admin device
    setIsAdminDevice(localStorage.getItem(ADMIN_DEVICE_KEY) === 'true')

    setLoading(false)
  }, [])

  // Idle auto-lock
  useEffect(() => {
    if (!account) return

    function resetTimer() {
      if (idleTimer.current) clearTimeout(idleTimer.current)
      idleTimer.current = setTimeout(() => setLocked(true), IDLE_LIMIT_MS)
    }

    const events = ['mousemove', 'keydown', 'click', 'touchstart', 'scroll']
    events.forEach(ev => window.addEventListener(ev, resetTimer))
    resetTimer()

    return () => {
      events.forEach(ev => window.removeEventListener(ev, resetTimer))
      if (idleTimer.current) clearTimeout(idleTimer.current)
    }
  }, [account])

  // Step 1: email + password.
  // The password is used only to validate this step in-memory and is never stored,
  // never persisted, and is discarded immediately after this function returns.
  function startSignup(email, password) {
    if (!email.trim() || !password) {
      return { ok: false, error: 'Enter your email and password to continue.' }
    }
    if (password.length < 8) {
      return { ok: false, error: 'Password must be at least 8 characters.' }
    }
    // password intentionally not retained anywhere
    setPendingEmail(email.trim())
    return { ok: true }
  }

  // Step 2: name + mobile, then "send" the confirmation link
  function completeProfile(name, mobile) {
    if (!pendingEmail) return { ok: false, error: 'Session expired. Please start again.' }
    if (!name.trim() || !mobile.trim()) {
      return { ok: false, error: 'Enter your name and mobile number to continue.' }
    }
    return { ok: true, name: name.trim(), mobile: mobile.trim() }
  }

  // Step 3: user confirms the login link -> create the in-app profile + API key
  function confirmLogin(name, mobile) {
    if (!pendingEmail) return { ok: false, error: 'Verification session expired.' }
    const profile = {
      id: crypto.randomUUID(),
      email: pendingEmail,
      name,
      mobile,
      apiKey: generateApiKey(),
      plan: 'free',
      proSince: null,
      createdAt: new Date().toISOString(),
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(profile))
    setAccount(profile)
    setPendingEmail(null)

    // Record this account in the admin directory
    const directory = loadDirectory()
    directory.push({
      id: profile.id,
      email: profile.email,
      name: profile.name,
      mobile: profile.mobile,
      plan: profile.plan,
      proSince: profile.proSince,
      createdAt: profile.createdAt,
    })
    saveDirectory(directory)

    // First-ever registration on this device becomes the admin device
    if (!localStorage.getItem(ADMIN_DEVICE_KEY)) {
      localStorage.setItem(ADMIN_DEVICE_KEY, 'true')
      setIsAdminDevice(true)
    }

    return { ok: true }
  }

  function regenerateApiKey() {
    if (!account) return
    const updated = { ...account, apiKey: generateApiKey() }
    localStorage.setItem(SESSION_KEY, JSON.stringify(updated))
    setAccount(updated)
  }

  // Marks the current account as Pro after a QR payment, and records it in
  // the admin directory so it shows up in the Admin tab.
  function upgradeToPro(payment) {
    if (!account) return
    const proSince = new Date().toISOString()
    const updated = { ...account, plan: 'pro', proSince }
    localStorage.setItem(SESSION_KEY, JSON.stringify(updated))
    setAccount(updated)

    const directory = loadDirectory()
    const idx = directory.findIndex(u => u.id === account.id)
    const paymentRecord = {
      amount: 25,
      currency: 'USD',
      method: 'QR code',
      paidAt: proSince,
      reference: payment?.reference || crypto.randomUUID().slice(0, 8).toUpperCase(),
    }
    if (idx >= 0) {
      directory[idx] = { ...directory[idx], plan: 'pro', proSince, payment: paymentRecord }
    } else {
      directory.push({
        id: account.id,
        email: account.email,
        name: account.name,
        mobile: account.mobile,
        plan: 'pro',
        proSince,
        createdAt: account.createdAt,
        payment: paymentRecord,
      })
    }
    saveDirectory(directory)
  }

  function unlock() {
    setLocked(false)
  }

  // Logout wipes everything: profile, key, chat history (the admin directory persists,
  // since it's the record of everyone who has ever registered on this device)
  function logout() {
    localStorage.removeItem(SESSION_KEY)
    localStorage.removeItem('caiapi_chat_history')
    setAccount(null)
    setLocked(false)
    setPendingEmail(null)
  }

  function getDirectory() {
    return loadDirectory()
  }

  return (
    <AuthContext.Provider value={{
      account, pendingEmail, locked, loading, isAdminDevice,
      startSignup, completeProfile, confirmLogin,
      regenerateApiKey, upgradeToPro, unlock, logout,
      getDirectory,
      maskEmail, maskKey,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
