import React, { useState } from 'react'
import { api } from '../services/api'

type Props = { onLogin: (t: string) => void }

export function Login({ onLogin }: Props) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    try {
      const res = await api<{ token: string }>("/api/v1/auth/login", {
        method: 'POST',
        body: JSON.stringify({ email, password })
      })
      onLogin(res.token)
    } catch (err: any) {
      setError(err.message || 'Login error')
    }
  }

  return (
    <div className="h-full grid place-items-center">
      <form className="border p-6 rounded w-80 space-y-3" onSubmit={submit}>
        <h1 className="text-xl font-semibold">Login</h1>
        <input className="border rounded p-2 w-full" placeholder="Email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
        <input className="border rounded p-2 w-full" placeholder="Password" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} />
        {error && <div className="text-red-600 text-sm">{error}</div>}
        <button className="bg-blue-600 text-white rounded px-4 py-2 w-full" type="submit">Entrar</button>
      </form>
    </div>
  )
}