'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { getBudgets as fetchBudgets, getCategories as fetchCategories, getBudgetProgress as fetchBudgetProgress, getBudgetsProgress as fetchBudgetsProgress } from '@/API/BudgetsPage'
import { Budget, Insertable, Updateable } from '@/types/database.types'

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
        console.error('Failed to deactivate expired budget:', error)
      }
    }
  }

  // Fetch budgets again to get updated status
  return await fetchBudgets(userData.user.id)
}

export async function getCategories() {
  return await fetchCategories();
}

export async function getBudgetProgressData(budgetId: string) {
  return await fetchBudgetProgress(budgetId)
}

export async function getBudgetsProgressData(budgetIds: string[]) {
  return await fetchBudgetsProgress(budgetIds);
}

export async function createBudget(budget: any) {
  const supabase = await createClient()
  const { data: userData } = await supabase.auth.getUser()
  
  if (!userData?.user) {
    throw new Error('User not authenticated')
  }

  const { data, error } = await supabase
    .from('budgets')
    .insert({
      ...budget,
      total_amount: budget.amount,
      remaining_amount: budget.amount,
      user_id: userData.user.id
    })
    .select()
    .single()

  if (error) {
    throw new Error('Failed to create budget')
  }

  return data
}

export async function updateBudget(id: string, budget: any) {
  const supabase = await createClient()
  const { data: userData } = await supabase.auth.getUser()
  
  if (!userData?.user) {
    throw new Error('User not authenticated')
  }

  const { data, error } = await supabase
    .from('budgets')
    .update(budget)
    .eq('id', id)
    .eq('user_id', userData.user.id)
    .select()
    .single()

  if (error) {
    throw new Error('Failed to update budget')
  }

  return data
}

export async function deleteBudget(id: string) {
  const supabase = await createClient()
  const { data: userData } = await supabase.auth.getUser()
  
  if (!userData?.user) {
    throw new Error('User not authenticated')
  }

  const { error } = await supabase
    .from('budgets')
    .delete()
    .eq('id', id)
    .eq('user_id', userData.user.id)

  if (error) {
    throw new Error('Failed to delete budget')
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