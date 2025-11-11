import React from 'react'
import { post } from '../services/api'

export function TopNav({ token, onLogout }: { token?: string; onLogout: () => void }) {
  async function handleLogout() {
    try {
      // Try to invalidate token server-side; ignore errors
      await post<{ ok: boolean }>("/api/v1/auth/logout", { token }, token)
    } catch {}
    onLogout()
  }

  return (
    <div className="flex justify-between p-2 bg-gray-100 border-b">
      <div className="font-semibold">BolsaV4</div>
      <button className="text-sm text-blue-600" onClick={handleLogout}>Logout</button>
    </div>
  )
}