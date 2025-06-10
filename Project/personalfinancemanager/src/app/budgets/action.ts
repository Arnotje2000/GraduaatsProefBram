'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { Budget, Insertable, Updateable, BudgetProgress, BudgetFormData, Category } from '@/types/database.types'

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

export async function getBudgetsForUser() {
  const supabase = await createClient()
  const { data: userData } = await supabase.auth.getUser()
  
  if (!userData?.user) {
    return []
  }

  const { data, error } = await supabase
    .from('budgets')
    .select(`
      *,
      category:categories(
        id,
        name,
        color:colors(
          name,
          hex_value
        ),
        icon:icons(
          name,
          path
        )
      )
    `)
    .eq('user_id', userData.user.id)
    .order('created_at', { ascending: false })

  if (error) {
    return []
  }

  // Check for expired budgets and deactivate them
  const today = new Date()
  for (const budget of data) {
    if (budget.is_active && new Date(budget.end_date) < today) {
      try {
        await deactivateExpiredBudget(budget)
      } catch (error) {
        // console.error('Failed to deactivate expired budget:', error)
      }
    }
  }

  // Fetch budgets again to get updated status
  const { data: updatedData } = await supabase
    .from('budgets')
    .select(`
      *,
      category:categories(
        id,
        name,
        color:colors(
          name,
          hex_value
        ),
        icon:icons(
          name,
          path
        )
      )
    `)
    .eq('user_id', userData.user.id)
    .order('created_at', { ascending: false })

  return updatedData || []
}

export async function getCategories(): Promise<Category[] | null> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      throw new Error('User not authenticated')
    }

    const { data, error } = await supabase
      .from('categories')
      .select(`
        *,
        color:colors(
          name,
          hex_value
        ),
        icon:icons(
          name,
          path
        )
      `)
      .eq('user_id', user.id)
      .order('name', { ascending: true })

    if (error) {
      return null
    }

    return data
  } catch (error) {
    return null
  }
}

export async function getBudgetProgressData(budgetId: string) {
  const supabase = await createClient()
  
  const { data: userData } = await supabase.auth.getUser()
  if (!userData?.user) {
    return null
  }
  
  const { data: budget, error: budgetError } = await supabase
    .from('budgets')
    .select('*')
    .eq('id', budgetId)
    .eq('user_id', userData.user.id)
    .single()

  if (budgetError || !budget) {
    return null
  }

  const { data: transactions, error: transactionsError } = await supabase
    .from('transactions')
    .select('amount')
    .eq('user_id', userData.user.id)
    .eq('category_id', budget.category_id)
    .gte('date', budget.start_date)
    .lte('date', budget.end_date)

  if (transactionsError) {
    return null
  }

  const totalSpent = transactions.reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0)
  const progress = Math.round((totalSpent / budget.amount) * 100)

  return {
    totalSpent: -totalSpent,
    progress: Math.min(progress, 100),
    budgetAmount: budget.amount
  }
}

export async function getBudgetsProgressData(): Promise<BudgetProgress[] | null> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return null
    }

    const { data: budgets, error: budgetsError } = await supabase
      .from('budgets')
      .select(`
        id,
        total_amount,
        remaining_amount,
        category_id,
        categories!inner (
          name
        )
      `)
      .eq('user_id', user.id)
      .eq('is_active', true)

    if (budgetsError) {
      return null
    }

    return budgets.map(budget => ({
      budget_id: budget.id,
      total_amount: budget.total_amount,
      remaining_amount: budget.remaining_amount,
      category_id: budget.category_id,
      category_name: budget.categories[0].name
    }))
  } catch (error) {
    return null
  }
}

export async function getBudgetStats(userId: string) {
  const supabase = await createClient()
  
  const { data: budgets, error: budgetsError } = await supabase
    .from('budgets')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true)

  if (budgetsError) {
    return null
  }

  const categoryIds = budgets.map(budget => budget.category_id).filter(Boolean)
  const { data: transactions, error: transactionsError } = await supabase
    .from('transactions')
    .select('amount, category_id, date')
    .eq('user_id', userId)
    .in('category_id', categoryIds)

  if (transactionsError) {
    return null
  }

  const budgetStats = budgets.map(budget => {
    const budgetTransactions = transactions.filter(
      transaction => 
        transaction.category_id === budget.category_id &&
        new Date(transaction.date) >= new Date(budget.start_date) &&
        new Date(transaction.date) <= new Date(budget.end_date)
    )

    const totalSpent = budgetTransactions.reduce((sum, transaction) => sum + transaction.amount, 0)
    const progress = (totalSpent / budget.amount) * 100

    return {
      budgetId: budget.id,
      categoryId: budget.category_id,
      totalBudget: budget.amount,
      totalSpent,
      progress: Math.min(progress, 100),
      period: budget.period,
      startDate: budget.start_date,
      endDate: budget.end_date
    }
  })

  return budgetStats
}

export async function createBudget(budgetData: BudgetFormData & { user_id: string; remaining_amount: number }): Promise<Budget | null> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      throw new Error('User not authenticated')
    }

    const { data, error } = await supabase
      .from('budgets')
      .insert({
        user_id: budgetData.user_id,
        category_id: budgetData.category_id,
        total_amount: budgetData.total_amount,
        remaining_amount: budgetData.remaining_amount,
        period: budgetData.period,
        start_date: budgetData.start_date,
        end_date: budgetData.end_date || null,
        is_active: budgetData.is_active
      })
      .select()
      .single()

    if (error) {
      return null
    }

    return data
  } catch (error) {
    return null
  }
}

export async function updateBudget(id: string, budgetData: BudgetFormData & { user_id: string; remaining_amount: number }): Promise<Budget | null> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      throw new Error('User not authenticated')
    }

    const { data, error } = await supabase
      .from('budgets')
      .update({
        category_id: budgetData.category_id,
        total_amount: budgetData.total_amount,
        remaining_amount: budgetData.remaining_amount,
        period: budgetData.period,
        start_date: budgetData.start_date,
        end_date: budgetData.end_date || null,
        is_active: budgetData.is_active
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return null
    }

    return data
  } catch (error) {
    return null
  }
}

export async function deleteBudget(id: string): Promise<boolean> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      throw new Error('User not authenticated')
    }

    const { error } = await supabase
      .from('budgets')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting budget:', error)
      return false
    }

    return true
  } catch (error) {
    console.error('Error deleting budget:', error)
    return false
  }
}

export async function deactivateExpiredBudget(budget: Budget) {
  const supabase = await createClient()
  const { data: userData } = await supabase.auth.getUser()
  
  if (!userData?.user) {
    throw new Error('User not authenticated')
  }

  const { data, error } = await supabase
    .from('budgets')
    .update({ is_active: false })
    .eq('id', budget.id)
    .eq('user_id', userData.user.id)
    .select()
    .single()

  if (error) {
    console.error('Failed to deactivate budget:', error)
    throw new Error('Failed to deactivate budget')
  }

  return data
} 