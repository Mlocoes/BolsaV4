import React, { useEffect, useRef, useState } from 'react'
import { HotTable } from '@handsontable/react'
import 'handsontable/dist/handsontable.full.css'
import { get, post } from '../services/api'

type Asset = { id: string; symbol: string; name: string; currency: string }

export function Assets({ token }: { token: string }) {
  const [data, setData] = useState<Asset[]>([])
  const tableRef = useRef<HotTable>(null)

  useEffect(() => {
    (async () => {
      try {
        const assets = await get<Asset[]>("/api/v1/assets/", token)
        setData(assets)
      } catch (e) { /* noop */ }
    })()
  }, [token])

  async function handleAddRow(changes: any[], source: string) {
    if (source !== 'edit' && source !== 'Autofill.fill') return
    const ht = tableRef.current?.hotInstance
    if (!ht) return
    for (const change of changes) {
      const [row, prop, oldVal, newVal] = change
      const symbol = ht.getDataAtRowProp(row, 'symbol')
      const name = ht.getDataAtRowProp(row, 'name')
      const currency = ht.getDataAtRowProp(row, 'currency') || 'USD'
      if (symbol && name && (!oldVal || oldVal !== newVal)) {
        try {
          const created = await post<Asset>("/api/v1/assets/", { symbol, name, currency }, token)
          setData(prev => {
            const copy = [...prev]
            copy[row] = created
            return copy
          })
        } catch (e) {
          // ignore errors for demo
        }
      }
    }
  }

  return (
    <div className="p-2">
      <HotTable
        ref={tableRef}
        data={data}
        columns={[{ data: 'symbol' }, { data: 'name' }, { data: 'currency' }]}
        colHeaders={["Símbolo", "Nombre", "Moneda"]}
        rowHeaders={true}
        stretchH="all"
        licenseKey="non-commercial-and-evaluation"
        afterChange={handleAddRow as any}
      />
    </div>
  )
}