'use client';

import { TransactionWithJoins } from '@/types/database.types';
import { formatDate, formatCardNumber } from '../utils/formatters';

const colors = {
  darkGreen: 'var(--color-1)',
  darkerGreen: 'var(--color-2)',
  evenDarkerGreen: 'var(--color-3)',
  darkTeal: 'var(--color-4)',
  lightTeal: 'var(--color-5)',
  lightestGreen: 'var(--color-6)',
};

interface TransactionTableProps {
  transactions: TransactionWithJoins[];
}

export default function TransactionTable({ transactions }: TransactionTableProps) {
  const getAmountColor = (typeId: string) => {
    return typeId === '562090fd-6827-4d09-acad-7246dddd1261' // Income type ID
      ? 'text-green-600'
      : 'text-red-600';
  };

  return (
    <div>
      <table className="min-w-full">
        <thead>
          <tr className="rounded-full overflow-hidden text-white" style={{backgroundColor: colors.darkGreen}}>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider first:rounded-l-full">
              Datum
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
              Bedrag
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
              Naam
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium  uppercase tracking-wider">
              Methode
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
              Account
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider last:rounded-r-full">
              Categorie
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {transactions.map((transaction) => (
            <tr key={transaction.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {formatDate(transaction.date)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm">
                <span className={getAmountColor(transaction.type_id)}>
                  {transaction.amount.toFixed(2)} €
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {transaction.description}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {transaction.paymentMethod?.name
                  ? `${transaction.paymentMethod.name} ${formatCardNumber(transaction.paymentMethod.card_number || '')} ${transaction.paymentMethod.provider?.name || ''}`.trim()
                  : ''}
              </td>   
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {transaction.account?.name || ''}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {transaction.category?.name}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      
      {transactions.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          Geen transacties gevonden
        </div>
      )}
    </div>
  );
} 