export type CategoryId =
  | 'DESSERTS' | 'CAKES' | 'BEVERAGES' | 'MAINS' | 'RICE'
  | 'SIDE_DISHES' | 'SOUPS' | 'SNACKS' | 'OTHER'

export interface CategoryCount {
  id: CategoryId
  label: string
  count: number
}

export interface Ingredient {
  text: string
  heading: boolean
}

export interface RecipeSummary {
  id: number
  slug: string
  title: string
  category: CategoryId
  description: string | null
  totalMinutes: number | null
  hasVideo: boolean
}

export interface Recipe {
  id: number
  slug: string
  title: string
  category: CategoryId
  description: string | null
  servings: number | null
  prepMinutes: number | null
  cookMinutes: number | null
  ingredients: Ingredient[]
  steps: string[]
  tips: string[]
  youtubeUrl: string | null
  youtubeId: string | null
  dummy: boolean
  createdAt: string
  updatedAt: string
}
