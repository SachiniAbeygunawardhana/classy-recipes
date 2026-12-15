import type { CategoryCount, CategoryId, Recipe, RecipeSummary } from './types'

export class ApiError extends Error {
  constructor(public status: number, message: string, public errors?: Record<string, string>) {
    super(message)
  }
}

function csrfToken(): string | undefined {
  return document.cookie.split('; ').find((c) => c.startsWith('XSRF-TOKEN='))?.split('=')[1]
}

async function request<T>(method: string, url: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = csrfToken()
  if (method !== 'GET' && token) headers['X-XSRF-TOKEN'] = decodeURIComponent(token)

  const res = await fetch(url, {
    method,
    headers,
    credentials: 'same-origin',
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new ApiError(res.status, data.detail ?? `Request failed (${res.status})`, data.errors)
  }
  return res.status === 204 ? (undefined as T) : res.json()
}

export const api = {
  categories: () => request<CategoryCount[]>('GET', '/api/categories'),
  recipes: (params: { category?: CategoryId; q?: string }) => {
    const qs = new URLSearchParams()
    if (params.category) qs.set('category', params.category)
    if (params.q) qs.set('q', params.q)
    return request<RecipeSummary[]>('GET', `/api/recipes?${qs}`)
  },
  recipe: (slug: string) => request<Recipe>('GET', `/api/recipes/${encodeURIComponent(slug)}`),
}
