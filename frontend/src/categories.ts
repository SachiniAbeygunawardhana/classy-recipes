import type { CategoryId } from './types'

export interface CategoryMeta {
  id: CategoryId
  label: string
  blurb: string
  tint: string // soft background used for cards and image placeholders
  path: string // URL segment, e.g. "side-dishes"
}

/** Display order. */
export const CATEGORIES: CategoryMeta[] = [
  { id: 'MAINS', label: 'Mains', blurb: 'Curries and hearty plates', tint: '#efe3d6', path: 'mains' },
  { id: 'RICE', label: 'Rice', blurb: 'Every day and festive rice', tint: '#efead9', path: 'rice' },
  { id: 'SIDE_DISHES', label: 'Side Dishes', blurb: 'Sambols, mallums and more', tint: '#e2e9dc', path: 'side-dishes' },
  { id: 'SOUPS', label: 'Soups', blurb: 'Warm, comforting bowls', tint: '#f0e0d3', path: 'soups' },
  { id: 'DESSERTS', label: 'Desserts', blurb: 'Puddings and sweet endings', tint: '#f1e0e1', path: 'desserts' },
  { id: 'SNACKS', label: 'Snacks', blurb: 'Short eats and bites', tint: '#ede4d2', path: 'snacks' },
  { id: 'CAKES', label: 'Cakes', blurb: 'Bakes for every occasion', tint: '#f2e3e8', path: 'cakes' },
  { id: 'BEVERAGES', label: 'Beverages', blurb: 'Teas, juices and drinks', tint: '#dde8ea', path: 'beverages' },
  { id: 'OTHER', label: 'Other', blurb: 'Basics and everything else', tint: '#e9e6e1', path: 'other' },
]

export const categoryById = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)!
export const categoryByPath = (path: string | undefined) => CATEGORIES.find((c) => c.path === path)
