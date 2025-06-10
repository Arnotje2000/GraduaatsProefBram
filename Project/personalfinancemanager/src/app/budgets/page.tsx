import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import BudgetList from './components/BudgetList'
import Sidebar from '@/components/bars/dashboard-sidebar'
import TopBar from '@/components/bars/topBar'
import { Budget, Category } from '@/types/database.types'

interface BudgetWithCategory extends Budget {
  category: Category | null
}

export default async function BudgetsPage() {
  const supabase = await createClient()

  // Check if user is authenticated
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  // Get user metadata
  const fullName = user.user_metadata.full_name
  const firstName = user.user_metadata.full_name?.split(' ')[0]
  const avatarUrl = user.user_metadata.avatar_url

  // Fetch budgets with categories
  const { data: budgets, error } = await supabase
    .from('budgets')
    .select(`
      *,
      category:categories!inner (
        id,
        name,
        description,
        color_id,
        icon_id,
        created_at,
        updated_at
      )
    `)
    .eq('user_id', user.id)

  if (error) {
    return <div>Error loading budgets</div>
  }

  // Convert the data to plain objects
  const plainBudgets = budgets.map(budget => ({
    id: String(budget.id),
    user_id: String(budget.user_id),
    category_id: String(budget.category_id),
    total_amount: Number(budget.total_amount),
    remaining_amount: budget.remaining_amount ? Number(budget.remaining_amount) : null,
    period: budget.period as 'weekly' | 'monthly' | 'yearly',
    start_date: String(budget.start_date),
    end_date: budget.end_date ? String(budget.end_date) : null,
    is_active: Boolean(budget.is_active),
    created_at: String(budget.created_at),
    updated_at: String(budget.updated_at),
    amount: Number(budget.amount),
    category: budget.category ? {
      id: String(budget.category.id),
      user_id: String(user.id),
      name: String(budget.category.name),
      description: budget.category.description ? String(budget.category.description) : null,
      color_id: budget.category.color_id ? String(budget.category.color_id) : null,
      icon_id: budget.category.icon_id ? String(budget.category.icon_id) : null,
      created_at: String(budget.category.created_at),
      updated_at: String(budget.category.updated_at)
    } : undefined
  })) as (Budget & { category?: Category })[]

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar avatarUrl={avatarUrl} fullName={fullName} activePage="budgets" />
      <div className="ml-64 flex-1 flex flex-col overflow-hidden">
        <TopBar firstName={firstName} currentPage="budgets" />
        <div className="flex-1 overflow-hidden">
          <BudgetList budgets={plainBudgets} userId={user.id} />
        </div>
      </div>
    </div>
  )
}



