const API_URL = process.env.API_URL || 'http://localhost:3333'

type FetchOptions = RequestInit & { token?: string }

async function apiFetch<T>(path: string, options: FetchOptions = {}): Promise<T> {
  const { token, ...init } = options
  const headers: HeadersInit = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...init.headers,
  }

  const res = await fetch(`${API_URL}${path}`, { ...init, headers })

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }))
    throw new Error(error.message || 'Erro na API')
  }

  if (res.status === 204) return undefined as T
  return res.json()
}

export async function getMazes(): Promise<import('@/types').Maze[]> {
  return apiFetch('/mazes')
}

export async function searchMazes(q: string): Promise<import('@/types').Maze[]> {
  return apiFetch(`/mazes/search?q=${encodeURIComponent(q)}`)
}

export async function getMaze(id: string): Promise<import('@/types').FullMaze> {
  return apiFetch(`/mazes/${id}`)
}

export async function getProfile(token: string): Promise<import('@/types').User> {
  return apiFetch('/users', { token })
}

export async function loginUser(email: string, password: string): Promise<{ token: string }> {
  return apiFetch('/users/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
}

export async function registerUser(name: string, email: string, password: string): Promise<import('@/types').User> {
  return apiFetch('/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  })
}

export async function deleteMaze(id: string, token: string): Promise<void> {
  return apiFetch(`/mazes/${id}`, { method: 'DELETE', token })
}

export async function createMaze(formData: FormData, token: string): Promise<import('@/types').FullMaze> {
  return apiFetch('/mazes', { method: 'POST', body: formData, token })
}

export async function incrementExecutions(id: string, executions: number, token?: string): Promise<void> {
  const formData = new FormData()
  formData.append('executions', String(executions))
  return apiFetch(`/mazes/${id}`, { method: 'PATCH', body: formData, token })
}
