import React, { useEffect, useState } from 'react'
import { TopNav } from '../components/TopNav'
import { Assets } from './Assets'
import { Portfolios } from './Portfolios'
import { Users } from './Users'
import { ImportData } from './ImportData'
import { get, post } from '../services/api'

type Tab = 'dashboard' | 'assets' | 'portfolios' | 'users' | 'import' | 'operations' | 'results'

type Operation = { id: string; portfolio_id: string; asset_id: string; type: string; quantity: number; price: number }
type Portfolio = { id: string; name: string }
type Asset = { id: string; symbol: string; name: string }
type Result = { id: string; portfolio_id: string; month: string; pnl: number }

function OperationsSection({ token }: { token: string }) {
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
    <div className="space-y-4">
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

function ResultsSection({ token }: { token: string }) {
  const [results, setResults] = useState<Result[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    (async () => {
      try {
        const res = await get<Result[]>("/api/v1/results/", token)
        setResults(res)
      } catch (e: any) {
        setError(e.message || 'Error al cargar resultados')
      }
    })()
  }, [token])

  return (
    <div className="space-y-2">
      {error && <div className="text-red-600 text-sm">{error}</div>}
      {results.map(r => (
        <div key={r.id} className="border rounded p-2 flex justify-between">
          <div>
            <div className="text-sm">PnL: {r.pnl.toFixed(2)}</div>
            <div className="text-xs text-gray-600">Portfolio: {r.portfolio_id} • Mes: {new Date(r.month).toLocaleDateString()}</div>
          </div>
        </div>
      ))}
      {results.length === 0 && <div className="text-sm text-gray-600">Sin resultados aún.</div>}
    </div>
  )
}

export function Dashboard({ token, onLogout }: { token: string, onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>('assets')
  return (
    <div className="h-full flex flex-col">
      <TopNav onLogout={onLogout} />
      <div className="flex gap-2 border-b p-2 text-sm">
        <button className={tab==='dashboard'? 'font-semibold' : ''} onClick={() => setTab('dashboard')}>Dashboard</button>
        <button className={tab==='assets'? 'font-semibold' : ''} onClick={() => setTab('assets')}>Catastro de Valores</button>
        <button className={tab==='portfolios'? 'font-semibold' : ''} onClick={() => setTab('portfolios')}>Catastro de Carteras</button>
        <button className={tab==='users'? 'font-semibold' : ''} onClick={() => setTab('users')}>Catastro de Usuarios</button>
        <button className={tab==='operations'? 'font-semibold' : ''} onClick={() => setTab('operations')}>Operaciones</button>
        <button className={tab==='results'? 'font-semibold' : ''} onClick={() => setTab('results')}>Resultados</button>
        <button className={tab==='import'? 'font-semibold' : ''} onClick={() => setTab('import')}>Import Data</button>
      </div>
      <div className="p-4 flex-1 overflow-auto">
        {tab==='dashboard' && <div>Dashboard mensual en construcción</div>}
        {tab==='assets' && <Assets token={token} />}
        {tab==='portfolios' && <Portfolios />}
        {tab==='users' && <Users />}
        {tab==='operations' && <OperationsSection token={token} />}
        {tab==='results' && <ResultsSection token={token} />}
        {tab==='import' && <ImportData token={token} />}
      </div>
    </div>
  )
}