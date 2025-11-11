import React, { useState } from 'react'
import { post } from '../services/api'

type User = { id: string; email: string }

export function Users() {
  const [token] = useState<string | undefined>(localStorage.getItem('token') || undefined)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [created, setCreated] = useState<User | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function register(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setCreated(null)
    try {
      const res = await post<User>("/api/v1/auth/register", { email, password }, token)
      setCreated(res)
      setEmail('')
      setPassword('')
    } catch (e: any) {
      setError(e.message || 'Error al registrar usuario')
    }
  }

  return (
    <div className="p-4 space-y-4">
      <form className="space-y-2 border rounded p-4 w-96" onSubmit={register}>
        <div className="text-lg font-semibold">Registrar usuario</div>
        <input className="border rounded p-2 w-full" placeholder="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} />
        <input className="border rounded p-2 w-full" placeholder="Contraseña" type="password" value={password} onChange={e => setPassword(e.target.value)} />
        {error && <div className="text-red-600 text-sm">{error}</div>}
        <button className="bg-blue-600 text-white rounded px-4 py-2" type="submit">Crear</button>
      </form>
      {created && (
        <div className="text-sm">Creado: {created.email}</div>
      )}
    </div>
  )
}