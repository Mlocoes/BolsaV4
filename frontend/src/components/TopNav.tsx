import React from 'react'

export function TopNav({ onLogout }: { onLogout: () => void }) {
  return (
    <div className="flex justify-between p-2 bg-gray-100 border-b">
      <div className="font-semibold">BolsaV4</div>
      <button className="text-sm text-blue-600" onClick={onLogout}>Logout</button>
    </div>
  )
}