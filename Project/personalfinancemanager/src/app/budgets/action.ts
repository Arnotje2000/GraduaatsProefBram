'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { getBudgets as fetchBudgets, getCategories as fetchCategories, getBudgetProgress as fetchBudgetProgress, getBudgetsProgress as fetchBudgetsProgress } from '@/API/BudgetsPage'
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

  const budgets = await fetchBudgets(userData.user.id)
  
  // Check for expired budgets and deactivate them
  const today = new Date()
  for (const budget of budgets) {
    if (budget.is_active && new Date(budget.end_date) < today) {
      try {
        await deactivateExpiredBudget(budget)
      } catch (error) {
        // console.error('Failed to deactivate expired budget:', error)
      }
    }
  }

  // Fetch budgets again to get updated status
  return await fetchBudgets(userData.user.id)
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
      .select('*')
      .order('name')

    if (error) {
      // console.error('Error fetching categories:', error)
      return null
    }

    return data
  } catch (error) {
    // console.error('Error fetching categories:', error)
    return null
  }
}

export async function getBudgetProgressData(budgetId: string) {
  return await fetchBudgetProgress(budgetId)
}

interface BudgetWithCategory {
  id: string
  total_amount: number
  remaining_amount: number
  category_id: string
  categories: {
    name: string
  }
}

export async function getBudgetsProgressData(): Promise<BudgetProgress[] | null> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      // console.error('User not authenticated')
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
      .returns<BudgetWithCategory[]>()

    if (budgetsError) {
      // console.error('Error fetching budgets:', budgetsError)
      return null
    }

    return budgets.map(budget => ({
      budget_id: budget.id,
      total_amount: budget.total_amount,
      remaining_amount: budget.remaining_amount,
      category_id: budget.category_id,
      category_name: budget.categories.name
    }))
  } catch (error) {
    // console.error('Error in getBudgetsProgressData:', error)
    return null
  }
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
      // console.error('Error creating budget:', error)
      return null
    }

    return data
  } catch (error) {
    // console.error('Error creating budget:', error)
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
      // console.error('Error updating budget:', error)
      return null
    }

    return data
  } catch (error) {
    // console.error('Error updating budget:', error)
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