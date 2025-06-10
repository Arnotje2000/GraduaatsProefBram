export interface Transaction {
  id: string
  description: string
  date: string
  amount: number
  type_id: string
  type?: {
    name: string
  }
  category?: {
    name: string
  }
}

export interface Subscription {
  id: string
  name: string
  amount: number
  start_date: string
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
  description?: string | null
  user_id: string
  transaction_id: string
  created_at: string
  updated_at: string
} 