import React, { createContext, useContext, useState } from 'react'

type AuthContextType = {
  token?: string
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | undefined>(undefined)

  async function login(email: string, password: string) {
    const res = await fetch('/api/login', { method: 'POST' })
    // placeholder
  }

  function logout() {
    setToken(undefined)
  }

  return <AuthContext.Provider value={{ token, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('AuthProvider missing')
  return ctx
}