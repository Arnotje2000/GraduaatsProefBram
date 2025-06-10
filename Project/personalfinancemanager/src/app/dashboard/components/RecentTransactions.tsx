import Link from 'next/link'
import { TransactionWithJoins } from '@/types/database.types'

interface RecentTransactionsProps {
  transactions: TransactionWithJoins[]
  monthName: string
}

export default function RecentTransactions({ transactions, monthName }: RecentTransactionsProps) {
  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Laatste transacties in {monthName}</h2>
      </div>
      <div className="overflow-y-auto flex-1 min-h-0">
        <div className="space-y-2">
          {transactions.length === 0 && (
            <p className="text-gray-400 text-sm">Geen transacties deze maand.</p>
          )}
          {transactions.map((transaction) => (
            <div key={transaction.id} className="flex justify-between items-center border-b pb-2">
              <p className="font-medium w-1/3 truncate text-gray-500 text-sm">{transaction.description}</p>
              <p className="text-gray-400 w-1/3 text-sm text-center">
                {new Date(transaction.date).toLocaleDateString('nl-NL', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric'
                })}
              </p>
              <p className={`font-semibold w-1/3 text-right text-sm ${transaction.amount < 0 ? 'text-red-600' : 'text-green-600'}`}>
                {transaction.amount < 0 ? '-' : ''}€{Math.abs(transaction.amount).toLocaleString('nl-NL', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </p>
            </div>
          ))}
        </div>
      </div>
    </>
  )
} 