'use client';

import { Account } from '@/types/database.types';
import { formatCurrency } from '../utils/formatters';

interface RecentTransactionsCardProps {
  account: Account & { 
    transactions: Array<{ 
      id: string; 
      amount: number; 
      description: string; 
      date: string;
      type_id: string;
      payment_method: { id: string; name: string; } 
    }>;
    currency: { code: string };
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
  }; 
}

export default function RecentTransactionsCard({ account }: RecentTransactionsCardProps) {
  const recentTransactions = account.transactions.slice(0, 6);

  const getAmountColor = (typeId: string) => {
    return typeId === '562090fd-6827-4d09-acad-7246dddd1261' // Income type ID
      ? 'text-green-600'
      : 'text-red-600';
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md h-[300px] text-black w-2/3">
      <h3 className="text-lg font-semibold mb-4">Recente Transacties</h3>
      <div className="overflow-hidden">
        {recentTransactions.length > 0 ? (
          <table className="min-w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Betaalmethode</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Datum</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Bedrag</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Omschrijving</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {recentTransactions.map((transaction) => {
                const paymentMethod = account.payment_methods.find(m => m.id === transaction.payment_method?.id);
                
                return (
                  <tr key={transaction.id}>
                    <td className="px-4 py-2 text-sm">
                      {paymentMethod?.provider?.icon?.path ? (
                        <div className="w-12 h-8 flex items-center justify-center border border-gray-200 rounded-md">
                          <img
                            src={paymentMethod.provider.icon.path}
                            alt={transaction.payment_method?.name || 'Payment method'}
                            className="max-w-full max-h-full object-contain p-1"
                          />
                        </div>
                      ) : (
                        <div className="w-12 h-8 bg-gray-50 rounded-md border border-gray-200 flex items-center justify-center">
                          <span className="text-[10px] text-gray-400">Geen icoon</span>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-500">
                      {(() => {
                        try {
                          return new Date(transaction.date).toISOString().split('T')[0];
                        } catch {
                          return '';
                        }
                      })()}
                    </td>
                    <td className="px-4 py-2 text-sm">
                      <span className={`font-medium ${getAmountColor(transaction.type_id)}`}>
                        {formatCurrency(transaction.amount, account.currency.code)}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-900">
                      {transaction.description}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="flex items-center justify-center h-[200px] text-gray-500">
            Geen transacties beschikbaar
          </div>
        )}
      </div>
    </div>
  );
} 