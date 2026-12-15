import type { Issue } from './spelling'
import type { CategoryCount, CategoryId, Me, PhotoInfo, Recipe, RecipeRequest, RecipeSummary } from './types'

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
  const isForm = body instanceof FormData
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json'
  if (method !== 'GET') {
    // The server sets the XSRF-TOKEN cookie on any response; make sure we have one before writing.
    if (!csrfToken()) await fetch('/api/auth/me', { credentials: 'same-origin' })
    const token = csrfToken()
    if (token) headers['X-XSRF-TOKEN'] = decodeURIComponent(token)
  }

  let res: Response
  try {
    res = await fetch(url, {
      method,
      headers,
      credentials: 'same-origin',
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'Could not reach the server. Check your connection and try again.')
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    const fallback =
      res.status === 401 ? 'Please log in again.'
        : res.status === 403 ? 'Your session expired. Please refresh the page.'
          : res.status === 413 ? 'That file is too large (max 5 MB).'
            : `Request failed (${res.status})`
    throw new ApiError(res.status, data.detail ?? fallback, data.errors)
  }
  return res.status === 204 ? (undefined as T) : res.json()
}

const enc = encodeURIComponent

export const api = {
  categories: () => request<CategoryCount[]>('GET', '/api/categories'),
  recipes: (params: { category?: CategoryId; q?: string }) => {
    const qs = new URLSearchParams()
    if (params.category) qs.set('category', params.category)
    if (params.q) qs.set('q', params.q)
    return request<RecipeSummary[]>('GET', `/api/recipes?${qs}`)
  },
  recipe: (slug: string) => request<Recipe>('GET', `/api/recipes/${enc(slug)}`),
  toCheck: () => request<RecipeSummary[]>('GET', '/api/admin/to-check'),
  markChecked: (slug: string) => request<Recipe>('POST', `/api/recipes/${enc(slug)}/checked`),
  createRecipe: (body: RecipeRequest) => request<Recipe>('POST', '/api/recipes', body),
  updateRecipe: (slug: string, body: RecipeRequest) => request<Recipe>('PUT', `/api/recipes/${enc(slug)}`, body),
  deleteRecipe: (slug: string) => request<void>('DELETE', `/api/recipes/${enc(slug)}`),

  uploadPhoto: (slug: string, image: Blob) => {
    const form = new FormData()
    form.append('file', image, 'photo.jpg')
    return request<PhotoInfo>('POST', `/api/recipes/${enc(slug)}/photos`, form)
  },
  reorderPhotos: (slug: string, ids: number[]) => request<PhotoInfo[]>('PUT', `/api/recipes/${enc(slug)}/photos/order`, ids),
  deletePhoto: (id: number) => request<void>('DELETE', `/api/photos/${id}`),

  spellcheck: (text: string) => request<Issue[]>('POST', '/api/admin/spellcheck', { text }),

  me: () => request<Me>('GET', '/api/auth/me'),
  login: (username: string, password: string) => request<Me>('POST', '/api/auth/login', { username, password }),
  logout: () => request<void>('POST', '/api/auth/logout'),
}
