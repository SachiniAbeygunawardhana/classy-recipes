export type CategoryId =
  | 'MAINS' | 'RICE' | 'SIDE_DISHES' | 'SOUPS' | 'DESSERTS'
  | 'SNACKS' | 'CAKES' | 'BEVERAGES' | 'OTHER'

export interface CategoryCount {
  id: CategoryId
  label: string
  count: number
}

export interface Ingredient {
  text: string
  heading: boolean
}

export interface PhotoInfo {
  id: number
  url: string
  thumbUrl: string
}

export interface RecipeSummary {
  id: number
  slug: string
  title: string
  category: CategoryId
  description: string | null
  totalMinutes: number | null
  hasVideo: boolean
  coverUrl: string | null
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
  photos: PhotoInfo[]
  createdAt: string
  updatedAt: string
}

/** Body sent to create/update a recipe. */
export interface RecipeRequest {
  title: string
  category: CategoryId | null
  description: string | null
  servings: number | null
  prepMinutes: number | null
  cookMinutes: number | null
  ingredients: Ingredient[]
  steps: string[]
  tips: string[]
  youtubeUrl: string | null
}

export interface Me {
  owner: boolean
  username: string | null
}
