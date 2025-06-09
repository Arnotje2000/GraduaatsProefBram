export interface Budget {
  id: string
  user_id: string
  category_id: string | null
  total_amount: number
  remaining_amount: number
  period: 'monthly' | 'yearly' | 'weekly'
  start_date: string
  end_date: string
  is_active: boolean
  created_at: string
  updated_at: string
  category?: Category
}

export interface Category {
  id: string
  name: string
  icon: any
  color: any
}

export interface BudgetProgress {
  totalSpent: number
  progress: number
  budgetAmount: number
} 