import type { CategoryId } from './types'

export interface CategoryMeta {
  id: CategoryId
  label: string
  emoji: string
  path: string // URL segment, e.g. "side-dishes"
}

export const CATEGORIES: CategoryMeta[] = [
  { id: 'DESSERTS', label: 'Desserts', emoji: '🍮', path: 'desserts' },
  { id: 'CAKES', label: 'Cakes', emoji: '🎂', path: 'cakes' },
  { id: 'BEVERAGES', label: 'Beverages', emoji: '🥤', path: 'beverages' },
  { id: 'MAINS', label: 'Mains', emoji: '🍛', path: 'mains' },
  { id: 'RICE', label: 'Rice', emoji: '🍚', path: 'rice' },
  { id: 'SIDE_DISHES', label: 'Side Dishes', emoji: '🥗', path: 'side-dishes' },
  { id: 'SOUPS', label: 'Soups', emoji: '🍲', path: 'soups' },
  { id: 'SNACKS', label: 'Snacks', emoji: '🥟', path: 'snacks' },
  { id: 'OTHER', label: 'Other', emoji: '🍽️', path: 'other' },
]

export const categoryById = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)!
export const categoryByPath = (path: string | undefined) => CATEGORIES.find((c) => c.path === path)
