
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
          first_name: string
          last_name: string
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          first_name: string
          last_name: string
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          first_name?: string
          last_name?: string
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          color_id: string | null
          icon_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          color_id?: string | null
          icon_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          color_id?: string | null
          icon_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      accounts: {
        Row: {
          id: string
          user_id: string
          name: string
          type_id: string
          currency_id: string
          balance: number
          is_active: boolean
          icon_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          type_id: string
          currency_id: string
          balance: number
          is_active?: boolean
          icon_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          type_id?: string
          currency_id?: string
          balance?: number
          is_active?: boolean
          icon_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      transactions: {
        Row: {
          id: string
          user_id: string
          category_id: string | null
          amount: number
          description: string | null
          date: string
          type_id: string
          is_recurring: boolean
          recurrence_frequency: 'daily' | 'weekly' | 'monthly' | 'yearly' | null
          status: 'not_paid_yet' | 'completed'
          payment_method_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          category_id?: string | null
          amount: number
          description?: string | null
          date: string
          type_id: string
          is_recurring?: boolean
          recurrence_frequency?: 'daily' | 'weekly' | 'monthly' | 'yearly' | null
          status?: 'not_paid_yet' | 'completed'
          payment_method_id?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          category_id?: string | null
          amount?: number
          description?: string | null
          date?: string
          type_id?: string
          is_recurring?: boolean
          recurrence_frequency?: 'daily' | 'weekly' | 'monthly' | 'yearly' | null
          status?: 'not_paid_yet' | 'completed'
          payment_method_id?: string
          created_at?: string
          updated_at?: string
        }
      }
      subscriptions: {
        Row: {
          id: string
          user_id: string
          transaction_id: string
          name: string
          description: string | null
          amount: number
          frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
          start_date: string
          end_date: string | null
          is_active: boolean
          category_id: string | null
          payment_method_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          transaction_id: string
          name: string
          description?: string | null
          amount: number
          frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
          start_date: string
          end_date?: string | null
          is_active?: boolean
          category_id?: string | null
          payment_method_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          transaction_id?: string
          name?: string
          description?: string | null
          amount?: number
          frequency?: 'daily' | 'weekly' | 'monthly' | 'yearly'
          start_date?: string
          end_date?: string | null
          is_active?: boolean
          category_id?: string | null
          payment_method_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      budgets: {
        Row: {
          id: string
          user_id: string
          category_id: string | null
          amount: number
          period: 'weekly' | 'monthly' | 'yearly'
          start_date: string
          end_date: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          category_id?: string | null
          amount: number
          period: 'weekly' | 'monthly' | 'yearly'
          start_date: string
          end_date: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          category_id?: string | null
          amount?: number
          period?: 'weekly' | 'monthly' | 'yearly'
          start_date?: string
          end_date?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      payment_methods: {
        Row: {
          id: string
          user_id: string
          account_id: string | null
          name: string
          card_number: string
          type_id: string
          provider_id: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          account_id?: string | null
          name: string
          card_number: string
          type_id: string
          provider_id: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          account_id?: string | null
          name?: string
          card_number?: string
          type_id?: string
          provider_id?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      currencies: {
        Row: {
          id: string
          code: string
          name: string
          symbol: string
        }
        Insert: {
          id?: string
          code: string
          name: string
          symbol: string
        }
        Update: {
          id?: string
          code?: string
          name?: string
          symbol?: string
        }
      }
      types: {
        Row: {
          id: string
          name: string
          description: string | null
          entity_type: 'account' | 'transaction' | 'payment_method'
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          entity_type: 'account' | 'transaction' | 'payment_method'
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          entity_type?: 'account' | 'transaction' | 'payment_method'
        }
      }
      icons: {
        Row: {
          id: string
          name: string
          path: string
          entity_type: 'category' | 'account' | 'payment_method'
        }
        Insert: {
          id?: string
          name: string
          path: string
          entity_type: 'category' | 'account' | 'payment_method'
        }
        Update: {
          id?: string
          name?: string
          path?: string
          entity_type?: 'category' | 'account' | 'payment_method'
        }
      }
      colors: {
        Row: {
          id: string
          name: string
          hex_value: string
        }
        Insert: {
          id?: string
          name: string
          hex_value: string
        }
        Update: {
          id?: string
          name?: string
          hex_value?: string
        }
      }
      providers: {
        Row: {
          id: string
          name: string
          description: string | null
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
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
  account?: {
    id: string;
    name: string;
    type: {
      name: string;
    };
    currency: {
      code: string;
      symbol: string;
    };
  };
  category?: {
    id: string;
    name: string;
    color: {
      name: string;
      hex_value: string;
    };
    icon: {
      name: string;
      path: string;
    };
  };
  type?: {
    id: string;
    name: string;
    description: string | null;
  };
  paymentMethod?: {
    id: string;
    name: string;
    card_number: string;
    provider: {
      name: string;
    };
    account: {
      name: string;
    };
  };
}

export interface Budget {
  id: string
  user_id: string
  category_id: string
  total_amount: number
  remaining_amount: number | null
  period: 'weekly' | 'monthly' | 'yearly'
  start_date: string
  end_date: string | null
  is_active: boolean
  created_at?: string
  updated_at?: string
  amount?: number // For backward compatibility
  category?: Category | null
}

export interface BudgetProgress {
  budget_id: string
  total_amount: number
  remaining_amount: number
  category_id: string
  category_name: string
}

export type Currency = Tables<'currencies'>
export type Type = Tables<'types'>
export type Icon = Tables<'icons'>
export type Color = Tables<'colors'>
export type Provider = Tables<'providers'>

export interface BudgetFormData {
  category_id: string
  total_amount: number
  period: 'weekly' | 'monthly' | 'yearly'
  period_count: number
  start_date: string
  end_date: string | null
  is_active: boolean
}

export interface ExtendedAccount {
  id: string;
  name: string;
  balance: number;
  type: {
    id: string;
    name: string;
    description: string | null;
  };
  currency: {
    id: string;
    code: string;
    symbol: string;
  };
  icon?: {
    id: string;
    name: string;
    path: string;
  };
  payment_methods: Array<{
    id: string;
    name: string;
    card_number: string;
    provider: {
      icon: {
        path: string;
        name: string;
      }
    }
  }>;
  transactions: Array<{
    id: string;
    amount: number;
    description: string;
    date: string;
    type_id: string;
    payment_method: {
      id: string;
      name: string;
    }
  }>;
}