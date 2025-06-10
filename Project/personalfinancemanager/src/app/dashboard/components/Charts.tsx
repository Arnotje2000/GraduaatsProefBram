'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { getCurrentMonthTransactions } from '../utils/dashboardUtils'
import { TransactionWithJoins } from '@/types/database.types'
import { Tables } from '@/types/database.types'
import { useLanguage } from '@/contexts/LanguageContext'

type Subscription = Tables<'subscriptions'>

interface ChartsProps {
  transactions: TransactionWithJoins[]
  subscriptions: Subscription[]
}

export default function Charts({ transactions, subscriptions }: ChartsProps) {
  const { language } = useLanguage();
  const monthTransactions = getCurrentMonthTransactions(transactions)
  
  // Calculate totals for the current month
  const income = monthTransactions
    .filter(t => t.type?.name === 'Inkomen')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0)

  const expenses = monthTransactions
    .filter(t => t.type?.name === 'Uitgave')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0)

  // Calculate subscription expenses for the current month
  const subscriptionExpenses = subscriptions
    .filter(sub => {
      const startDate = new Date(sub.start_date)
      const now = new Date()
      return startDate <= new Date(now.getFullYear(), now.getMonth() + 1, 0)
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

  const translations = {
    nl: {
      currentMonth: "Huidige Maand",
      income: "Inkomsten",
      expenses: "Uitgaven",
      subscriptions: "Abonnementen"
    },
    fr: {
      currentMonth: "Mois en cours",
      income: "Revenus",
      expenses: "Dépenses",
      subscriptions: "Abonnements"
    }
  };

  const t = translations[language];

  const data = [
    {
      name: t.currentMonth,
      [t.income]: income,
      [t.expenses]: expenses,
      [t.subscriptions]: subscriptionExpenses
    }
  ]

  return (
    <>
      <div className="min-h-0 h-full p-0 m-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey={t.income} fill="#22c55e" />
            <Bar dataKey={t.expenses} fill="#ef4444" />
            <Bar dataKey={t.subscriptions} fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  )
} 