import React, { useState } from 'react'
import { TopNav } from '../components/TopNav'
import { Assets } from './Assets'
import { Portfolios } from './Portfolios'
import { Users } from './Users'
import { ImportData } from './ImportData'

type Tab = 'dashboard' | 'assets' | 'portfolios' | 'users' | 'import'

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
        <button className={tab==='import'? 'font-semibold' : ''} onClick={() => setTab('import')}>Import Data</button>
      </div>
      <div className="p-4 flex-1 overflow-auto">
        {tab==='dashboard' && <div>Dashboard mensual en construcción</div>}
        {tab==='assets' && <Assets token={token} />}
        {tab==='portfolios' && <Portfolios />}
        {tab==='users' && <Users />}
        {tab==='import' && <ImportData token={token} />}
      </div>
    </div>
  )
}