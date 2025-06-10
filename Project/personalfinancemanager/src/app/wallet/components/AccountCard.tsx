'use client';

import { Plus } from 'lucide-react';
import { Account } from '@/types/database.types';
import { formatCurrency } from '../utils/formatters';

interface AccountCardProps {
  account: Account & {
    currency: { code: string };
    type: { name: string; description: string | null };
    icon?: { id: string; name: string; path: string };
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
  }
}

export default function AccountCard({ account }: AccountCardProps) {
  const paymentMethods = account.payment_methods || [];
  const maxSlots = account.type.name === 'Sparen' ? 1 : 2;
  const availableSlots = maxSlots - paymentMethods.length;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md h-[300px] text-black w-1/3">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-lg font-semibold">{account.name}</h3>
        {account.icon && (
          <img 
            src={account.icon.path} 
            alt={account.icon.name} 
            className="w-10 h-10 rounded-full"
          />
        )}
      </div>
      <p className="text-2xl font-bold mb-4">
        {formatCurrency(account.balance, account.currency.code)}
      </p>
      <div className="flex flex-col gap-2">
        {paymentMethods.slice(0, maxSlots).map((method) => (
          <div key={method.id} className="flex items-center gap-3 h-[72px]">
            <img
              src={method.provider.icon?.path || '/fallback.png'}
              alt={method.provider.icon?.name || 'icon'}
              className="w-20 h-14 rounded-md border border-gray-300 p-2"
            />
            <span className="text-xl font-bold text-black font-mono">
              {method.card_number.match(/.{1,4}/g)?.join(' ') || method.card_number}
            </span>
          </div>
        ))}
        {availableSlots > 0 && (
          <div className="flex items-center justify-center h-[72px] border-2 border-dashed border-gray-300 rounded-md cursor-pointer hover:bg-gray-50">
            <Plus size={24} className="stroke-gray-400" />
            <span className="ml-2 text-sm text-gray-500">Kaart Toevoegen</span>
          </div>
        )}
      </div>
    </div>
  );
} 