import React, { useEffect, useState } from 'react'
import { Login } from './Login'
import { Dashboard } from './Dashboard'
import { post } from '../services/api'

export function App() {
  const [token, setToken] = useState<string | undefined>(undefined)

  useEffect(() => {
    const saved = localStorage.getItem('token')
    if (saved) setToken(saved)
  }, [])

  function handleLogin(t: string) {
    setToken(t)
    localStorage.setItem('token', t)
  }

  function handleLogout() {
    (async () => {
      try {
        if (token) {
          await post<{ ok: boolean }>("/api/v1/auth/logout", { token }, token)
        }
      } catch {
        // ignore logout errors
      }
      setToken(undefined)
      localStorage.removeItem('token')
    })()
  }

  if (!token) return <Login onLogin={handleLogin} />
  return <Dashboard token={token} onLogout={handleLogout} />
}