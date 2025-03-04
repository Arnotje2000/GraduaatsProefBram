export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          full_name: string | null
          first_name: string | null
          last_name: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
          default_currency: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          first_name?: string | null
          last_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
          default_currency?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          first_name?: string | null
          last_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
          default_currency?: string
        }
      }
      categories: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          color: string | null
          icon: string | null
          parent_category_id: string | null
          is_income: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          color?: string | null
          icon?: string | null
          parent_category_id?: string | null
          is_income?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          color?: string | null
          icon?: string | null
          parent_category_id?: string | null
          is_income?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      payment_methods: {
        Row: {
          id: string
          user_id: string
          account_id: string
          name: string
          card_number: string | null
          type: 'credit_card' | 'debit_card' | 'bank_transfer' | 'cash' | 'digital_wallet' | 'other'
          provider: 'visa' | 'mastercard' | 'amex' | 'paypal' | 'bank' | 'cash' | 'other'
          icon: string | null
          is_default: boolean
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          account_id: string
          name: string
          card_number?: string | null
          type: 'credit_card' | 'debit_card' | 'bank_transfer' | 'cash' | 'digital_wallet' | 'other'
          provider: 'visa' | 'mastercard' | 'amex' | 'paypal' | 'bank' | 'cash' | 'other'
          icon?: string | null
          is_default?: boolean
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          account_id?: string
          name?: string
          card_number?: string | null
          type?: 'credit_card' | 'debit_card' | 'bank_transfer' | 'cash' | 'digital_wallet' | 'other'
          provider?: 'visa' | 'mastercard' | 'amex' | 'paypal' | 'bank' | 'cash' | 'other'
          icon?: string | null
          is_default?: boolean
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      accounts: {
        Row: {
          id: string
          user_id: string
          name: string
          type: 'checking' | 'savings' | 'credit_card' | 'investment' | 'cash' | 'other'
          currency: string
          initial_balance: number
          current_balance: number
          is_active: boolean
          created_at: string
          updated_at: string
          icon: string | null
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          type: 'checking' | 'savings' | 'credit_card' | 'investment' | 'cash' | 'other'
          currency?: string
          initial_balance?: number
          current_balance?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
          icon?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          type?: 'checking' | 'savings' | 'credit_card' | 'investment' | 'cash' | 'other'
          currency?: string
          initial_balance?: number
          current_balance?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
          icon?: string | null
        }
      }
      transactions: {
        Row: {
          id: string
          user_id: string
          account_id: string
          category_id: string | null
          amount: number
          description: string | null
          date: string
          type: 'income' | 'expense' | 'transfer'
          status: 'pending' | 'cleared' | 'reconciled'
          recurring_transaction_id: string | null
          payment_method_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          account_id: string
          category_id?: string | null
          amount: number
          description?: string | null
          date: string
          type: 'income' | 'expense' | 'transfer'
          status: 'pending' | 'cleared' | 'reconciled'
          recurring_transaction_id?: string | null
          payment_method_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          account_id?: string
          category_id?: string | null
          amount?: number
          description?: string | null
          date?: string
          type?: 'income' | 'expense' | 'transfer'
          status?: 'pending' | 'cleared' | 'reconciled'
          recurring_transaction_id?: string | null
          payment_method_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      recurring_transactions: {
        Row: {
          id: string
          user_id: string
          account_id: string
          category_id: string | null
          amount: number
          description: string
          frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
          start_date: string
          end_date: string | null
          last_generated: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          account_id: string
          category_id?: string | null
          amount: number
          description: string
          frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
          start_date: string
          end_date?: string | null
          last_generated?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          account_id?: string
          category_id?: string | null
          amount?: number
          description?: string
          frequency?: 'daily' | 'weekly' | 'monthly' | 'yearly'
          start_date?: string
          end_date?: string | null
          last_generated?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      budgets: {
        Row: {
          id: string
          user_id: string
          category_id: string
          amount: number
          period: 'monthly' | 'yearly'
          start_date: string
          end_date: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          category_id: string
          amount: number
          period: 'monthly' | 'yearly'
          start_date: string
          end_date?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          category_id?: string
          amount?: number
          period?: 'monthly' | 'yearly'
          start_date?: string
          end_date?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      investment_portfolios: {
        Row: {
          id: string
          user_id: string
          account_id: string
          symbol: string
          shares: number
          purchase_price: number
          purchase_date: string
          current_price: number | null
          last_updated: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          account_id: string
          symbol: string
          shares: number
          purchase_price: number
          purchase_date: string
          current_price?: number | null
          last_updated?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          account_id?: string
          symbol?: string
          shares?: number
          purchase_price?: number
          purchase_date?: string
          current_price?: number | null
          last_updated?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

// Helper types for better TypeScript usage
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type Insertable<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type Updateable<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']

// Specific table types for easier imports
export type User = Tables<'users'>
export type Category = Tables<'categories'>
export type Account = Tables<'accounts'>
export type PaymentMethod = Tables<'payment_methods'>

// Base transaction type
export type Transaction = Tables<'transactions'>

// Extended types for joined data
export type TransactionWithJoins = Transaction & {
  categories?: Pick<Category, 'name' | 'color' | 'icon'>;
  accounts?: Pick<Account, 'currency' | 'icon'>;
  payment_methods?: Pick<PaymentMethod, 'name' | 'card_number' | 'type' | 'provider' | 'icon'>;
  // Additional computed fields
  currency?: string;
  method?: string;
}

export type RecurringTransaction = Tables<'recurring_transactions'>
export type Budget = Tables<'budgets'>
export type InvestmentPortfolio = Tables<'investment_portfolios'> 