import type { CategoryId, Ingredient, Recipe, RecipeRequest, TriedStatus } from './types'

/** Editable form state. Numbers are kept as strings so inputs can be empty. Each row has a stable key for React. */
export interface Row {
  key: string
  text: string
  heading?: boolean
}

export interface FormState {
  title: string
  category: CategoryId | ''
  description: string
  servings: string
  prepMinutes: string
  cookMinutes: string
  youtubeUrl: string
  tried: TriedStatus | ''
  ingredients: Row[]
  steps: Row[]
  tips: Row[]
}

export type FieldErrors = Record<string, string>

let counter = 0
export const newRow = (text = '', heading = false): Row => ({ key: `r${++counter}`, text, heading })

export function emptyForm(category: CategoryId | '' = ''): FormState {
  return {
    title: '', category, description: '', servings: '', prepMinutes: '', cookMinutes: '', youtubeUrl: '', tried: '',
    ingredients: [newRow()], steps: [newRow()], tips: [],
  }
}

export function fromRecipe(r: Recipe): FormState {
  const str = (n: number | null) => (n == null ? '' : String(n))
  return {
    title: r.title,
    category: r.category,
    description: r.description ?? '',
    servings: str(r.servings),
    prepMinutes: str(r.prepMinutes),
    cookMinutes: str(r.cookMinutes),
    youtubeUrl: r.youtubeUrl ?? '',
    tried: r.tried ?? '',
    ingredients: r.ingredients.map((i) => newRow(i.text, i.heading)),
    steps: r.steps.map((s) => newRow(s)),
    tips: r.tips.map((t) => newRow(t)),
  }
}

const toInt = (s: string) => (s.trim() === '' ? null : Number(s))
const orNull = (s: string) => (s.trim() === '' ? null : s.trim())
const filled = (rows: Row[]) => rows.filter((r) => r.text.trim() !== '')

/** Builds the API body. Blank rows are dropped. */
export function toRequest(f: FormState): RecipeRequest {
  return {
    title: f.title.trim(),
    category: f.category || null,
    description: orNull(f.description),
    servings: toInt(f.servings),
    prepMinutes: toInt(f.prepMinutes),
    cookMinutes: toInt(f.cookMinutes),
    youtubeUrl: orNull(f.youtubeUrl),
    tried: f.tried || null,
    ingredients: filled(f.ingredients).map((r): Ingredient => ({ text: r.text.trim(), heading: !!r.heading })),
    steps: filled(f.steps).map((r) => r.text.trim()),
    tips: filled(f.tips).map((r) => r.text.trim()),
  }
}

const YOUTUBE = /^https?:\/\/(www\.|m\.)?(youtube\.com\/(watch\?(.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)[A-Za-z0-9_-]{11}([?&#/].*)?$/

function checkNumber(errors: FieldErrors, field: string, value: string, label: string, min: number, max: number) {
  if (value.trim() === '') return
  const n = Number(value)
  if (!Number.isInteger(n) || n < min || n > max) errors[field] = `${label} must be a whole number from ${min} to ${max}`
}

/** Same rules as the server, so most mistakes are caught before saving. */
export function validate(f: FormState): FieldErrors {
  const errors: FieldErrors = {}
  const req = toRequest(f)
  if (!req.title) errors.title = 'Title is required'
  else if (req.title.length > 120) errors.title = 'Title must be at most 120 characters'
  if (!req.category) errors.category = 'Choose a category'
  if (req.description && req.description.length > 500) errors.description = 'Description must be at most 500 characters'
  checkNumber(errors, 'servings', f.servings, 'Servings', 1, 100)
  checkNumber(errors, 'prepMinutes', f.prepMinutes, 'Prep time', 0, 10000)
  checkNumber(errors, 'cookMinutes', f.cookMinutes, 'Cook time', 0, 10000)
  if (!req.ingredients.some((i) => !i.heading)) errors.ingredients = 'Add at least one ingredient'
  if (req.steps.length === 0) errors.steps = 'Add at least one step'
  if (req.youtubeUrl && !YOUTUBE.test(req.youtubeUrl)) errors.youtubeUrl = 'Must be a YouTube link (youtube.com or youtu.be)'
  return errors
}

/** Maps server field errors (e.g. "steps[2]", "ingredientsHaveNonHeading") onto form sections. */
export function fromServerErrors(errors: Record<string, string> | undefined): FieldErrors {
  const out: FieldErrors = {}
  for (const [field, message] of Object.entries(errors ?? {})) {
    const key = field === 'ingredientsHaveNonHeading' ? 'ingredients' : field.replace(/\[.*$/, '')
    out[key] ??= message
  }
  return out
}

/**
 * Splits pasted text into rows: one per line, blank lines skipped, list markers ("-", "•", "1.") removed.
 * For ingredients, lines starting with "#" or ending with ":" become headings.
 */
export function parseLines(text: string, headings: boolean): Row[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l !== '')
    .map((l) => {
      if (headings && (l.startsWith('#') || (l.endsWith(':') && l.length <= 60))) {
        return newRow(l.replace(/^#+\s*/, '').replace(/:$/, '').trim(), true)
      }
      return newRow(l.replace(/^([-*•]|\d+[.)])\s+/, ''))
    })
}

export function moveRow<T>(rows: T[], index: number, delta: number): T[] {
  const to = index + delta
  if (to < 0 || to >= rows.length) return rows
  const next = [...rows]
  ;[next[index], next[to]] = [next[to], next[index]]
  return next
}
