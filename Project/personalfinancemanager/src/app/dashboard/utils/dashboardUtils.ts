import { TransactionWithJoins, Tables } from '@/types/database.types'

type Subscription = Tables<'subscriptions'>

export const getCurrentMonthTransactions = (transactions: TransactionWithJoins[]) => {
  const now = new Date()
  return transactions.filter(t => {
    const d = new Date(t.date)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  })
}

export const getLastFiveTransactions = (transactions: TransactionWithJoins[]) => {
  return [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5)
}

export const calculateMonthlySubscriptions = (subscriptions: Subscription[]) => {
  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)

  return subscriptions
    .filter(sub => {
      const startDate = new Date(sub.start_date)
      return startDate <= monthEnd
    })
    .reduce((sum, sub) => {
      if (sub.frequency === 'monthly') {
        return sum + sub.amount
      } else if (sub.frequency === 'yearly') {
        return sum + (sub.amount / 12)
      } else if (sub.frequency === 'weekly') {
        return sum + (sub.amount * 4)
      } else if (sub.frequency === 'daily') {
        return sum + (sub.amount * 30)
      }
      return sum
    }, 0)
}

export const calculateMonthlyIncomeAndExpenses = (transactions: TransactionWithJoins[]) => {
  const monthTransactions = getCurrentMonthTransactions(transactions)
  
  const income = monthTransactions
    .filter(t => t.type?.name === 'Inkomen')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0)
    
  const expenses = monthTransactions
    .filter(t => t.type?.name === 'Uitgave')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0)

  return { income, expenses }
} 