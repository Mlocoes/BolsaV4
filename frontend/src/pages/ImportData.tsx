import React, { useState } from 'react'
import { postForm } from '../services/api'

export function ImportData({ token }: { token?: string }) {
  const [status, setStatus] = useState<string>("")
  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setStatus("Subiendo archivo...")
    const fd = new FormData()
    fd.append('file', file)
    try {
      await postForm<{ queued: boolean }>("/api/v1/import/assets/excel", fd, token)
      setStatus("Importación encolada. Revisa el worker de Celery.")
    } catch (err: any) {
      setStatus(err.message || "Error al subir archivo")
    }
  }
  return (
    <div className="space-y-3">
      <div className="text-sm text-gray-700">Importa un Excel con columnas: symbol, name, currency</div>
      <input type="file" accept=".xlsx,.xls" onChange={onFileChange} />
      {status && <div className="text-sm">{status}</div>}
    </div>
  )
}