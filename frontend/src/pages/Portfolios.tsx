import React, { useEffect, useState } from 'react'
import { get, post } from '../services/api'

type Portfolio = { id: string; name: string; owner_id: string }

export function Portfolios() {
  const [token] = useState<string | undefined>(localStorage.getItem('token') || undefined)
  const [items, setItems] = useState<Portfolio[]>([])
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    (async () => {
      try {
        const res = await get<Portfolio[]>("/api/v1/portfolios/", token)
        setItems(res)
      } catch (e: any) {
        setError(e.message || 'Error al cargar carteras')
      }
    })()
  }, [token])

  async function createPortfolio(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    try {
      const created = await post<Portfolio>("/api/v1/portfolios/", { name }, token)
      setItems(prev => [created, ...prev])
      setName('')
    } catch (e: any) {
      setError(e.message || 'Error al crear cartera')
    }
  }

  return (
    <div className="p-4 space-y-4">
      <form className="flex gap-2" onSubmit={createPortfolio}>
        <input className="border rounded p-2 flex-1" placeholder="Nombre de la cartera" value={name} onChange={e => setName(e.target.value)} />
        <button className="bg-blue-600 text-white rounded px-4">Crear</button>
      </form>
      {error && <div className="text-red-600 text-sm">{error}</div>}
      <div className="space-y-2">
        {items.map(p => (
          <div key={p.id} className="border rounded p-2 flex justify-between">
            <div>
              <div className="font-semibold">{p.name}</div>
              <div className="text-xs text-gray-600">ID: {p.id}</div>
            </div>
          </div>
        ))}
        {items.length === 0 && <div className="text-sm text-gray-600">No hay carteras aún.</div>}
      </div>
    </div>
  )
}