import { Budget, Category } from '@/types/database.types'
import { isWithinInterval } from 'date-fns'

export const calculateRemainingAmount = (budget: Budget, transactions: any[]) => {
  const uitgaven = transactions.filter((t) => {
    const isCorrectCategory = t.category?.id === budget.category_id
    const isUitgave = t.type?.name === 'Uitgave'
    const isInPeriod = isWithinInterval(new Date(t.date), {
      start: new Date(budget.start_date || ''),
      end: new Date(budget.end_date || '')
    })

    return isCorrectCategory && isUitgave && isInPeriod
  })

  const totaalUitgaven = uitgaven.reduce((sum: number, t: any) => sum + Math.abs(t.amount), 0)
  return budget.total_amount - totaalUitgaven
}

export const processBudgets = (budgets: (Budget & { category?: Category })[]) => {
  return budgets.map(budget => ({
    ...budget,
    isExpired: new Date(budget.end_date || '').getTime() < new Date().getTime()
  }))
}

export const filterAndSortBudgets = (
  budgets: (Budget & { category?: Category })[],
  showArchived: boolean
) => {
  return budgets
    .filter(budget => {
      const isExpired = new Date(budget.end_date || '').getTime() < new Date().getTime()
      return showArchived ? isExpired : !isExpired
    })
    .sort((a, b) => {
      if (showArchived) {
        return new Date(b.end_date || '').getTime() - new Date(a.end_date || '').getTime()
      }
      return new Date(a.end_date || '').getTime() - new Date(b.end_date || '').getTime()
    })
} 