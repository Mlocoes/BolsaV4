import React, { useState } from 'react'
import { Login } from './Login'
import { Dashboard } from './Dashboard'

export function App() {
  const [token, setToken] = useState<string | undefined>(undefined)
  if (!token) return <Login onLogin={setToken} />
  return <Dashboard token={token} onLogout={() => setToken(undefined)} />
}