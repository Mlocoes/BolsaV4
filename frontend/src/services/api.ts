const API_BASE = (import.meta as any).env.VITE_API_BASE || 'http://localhost:8000'

export async function api<T>(path: string, opts: RequestInit = {}, token?: string): Promise<T> {
  const headers = new Headers(opts.headers)
  headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const res = await fetch(`${API_BASE}${path}`, { ...opts, headers })
  if (!res.ok) throw new Error(await res.text())
  return res.json() as Promise<T>
}

export async function get<T>(path: string, token?: string): Promise<T> {
  return api<T>(path, { method: 'GET' }, token)
}

export async function post<T>(path: string, body: any, token?: string): Promise<T> {
  return api<T>(path, { method: 'POST', body: JSON.stringify(body) }, token)
}

export async function postForm<T>(path: string, formData: FormData, token?: string): Promise<T> {
  const headers = new Headers()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const res = await fetch(`${API_BASE}${path}`, { method: 'POST', body: formData, headers })
  if (!res.ok) throw new Error(await res.text())
  return res.json() as Promise<T>
}