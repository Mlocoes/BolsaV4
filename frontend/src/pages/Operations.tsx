import React, { useEffect, useState } from 'react'
import { get, post } from '../services/api'

type Operation = { id: string; portfolio_id: string; asset_id: string; type: string; quantity: number; price: number }
type Portfolio = { id: string; name: string }
type Asset = { id: string; symbol: string; name: string }

export function Operations() {
  const [token] = useState<string | undefined>(localStorage.getItem('token') || undefined)
  const [ops, setOps] = useState<Operation[]>([])
  const [portfolios, setPortfolios] = useState<Portfolio[]>([])
  const [assets, setAssets] = useState<Asset[]>([])
  const [portfolioId, setPortfolioId] = useState<string>('')
  const [assetId, setAssetId] = useState<string>('')
  const [type, setType] = useState<'BUY' | 'SELL'>('BUY')
  const [quantity, setQuantity] = useState<number>(0)
  const [price, setPrice] = useState<number>(0)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    (async () => {
      try {
        const [opsRes, pRes, aRes] = await Promise.all([
          get<Operation[]>("/api/v1/operations/", token),
          get<Portfolio[]>("/api/v1/portfolios/", token),
          get<Asset[]>("/api/v1/assets/", token),
        ])
        setOps(opsRes)
        setPortfolios(pRes)
        setAssets(aRes)
        if (pRes.length && !portfolioId) setPortfolioId(pRes[0].id)
        if (aRes.length && !assetId) setAssetId(aRes[0].id)
      } catch (e: any) {
        setError(e.message || 'Error al cargar datos')
      }
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    try {
      const created = await post<Operation>("/api/v1/operations/", { portfolio_id: portfolioId, asset_id: assetId, type, quantity, price }, token)
      setOps(prev => [created, ...prev])
      setQuantity(0)
      setPrice(0)
    } catch (e: any) {
      setError(e.message || 'Error al registrar operación')
    }
  }

  return (
    <div className="p-4 space-y-4">
      <form className="grid grid-cols-6 gap-2 items-end" onSubmit={submit}>
        <div className="col-span-2">
          <label className="text-xs text-gray-600">Cartera</label>
          <select className="border rounded p-2 w-full" value={portfolioId} onChange={e => setPortfolioId(e.target.value)}>
            {portfolios.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div className="col-span-2">
          <label className="text-xs text-gray-600">Activo</label>
          <select className="border rounded p-2 w-full" value={assetId} onChange={e => setAssetId(e.target.value)}>
            {assets.map(a => <option key={a.id} value={a.id}>{a.symbol} - {a.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-600">Tipo</label>
          <select className="border rounded p-2 w-full" value={type} onChange={e => setType(e.target.value as any)}>
            <option value="BUY">BUY</option>
            <option value="SELL">SELL</option>
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-600">Cantidad</label>
          <input className="border rounded p-2 w-full" type="number" step="0.0001" value={quantity} onChange={e => setQuantity(parseFloat(e.target.value))} />
        </div>
        <div>
          <label className="text-xs text-gray-600">Precio</label>
          <input className="border rounded p-2 w-full" type="number" step="0.0001" value={price} onChange={e => setPrice(parseFloat(e.target.value))} />
        </div>
        <div className="col-span-6">
          {error && <div className="text-red-600 text-sm mb-2">{error}</div>}
          <button className="bg-blue-600 text-white rounded px-4 py-2">Registrar</button>
        </div>
      </form>

      <div className="space-y-2">
        {ops.map(op => (
          <div key={op.id} className="border rounded p-2 flex justify-between">
            <div>
              <div className="text-sm">{op.type} {op.quantity} @ {op.price}</div>
              <div className="text-xs text-gray-600">Port: {op.portfolio_id} • Asset: {op.asset_id}</div>
            </div>
          </div>
        ))}
        {ops.length === 0 && <div className="text-sm text-gray-600">Sin operaciones registradas.</div>}
      </div>
    </div>
  )
}