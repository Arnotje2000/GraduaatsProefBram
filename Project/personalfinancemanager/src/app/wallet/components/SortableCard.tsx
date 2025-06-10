'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, Save } from 'lucide-react';
import { Account } from '@/types/database.types';
import { formatCurrency } from '../utils/formatters';
import { useState } from 'react';
import { updateAccount } from '../action';

interface ExtendedAccount extends Account {
  type: {
    id: string;
    name: string;
    description: string | null;
  };
  currency: {
    id: string;
    code: string;
    symbol: string;
  };
  icon?: {
    id: string;
    name: string;
    path: string;
  };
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
  transactions: Array<{
    id: string;
    amount: number;
    description: string;
    date: string;
    type_id: string;
    payment_method: {
      id: string;
      name: string;
    }
  }>;
}

interface SortableCardProps {
  account: ExtendedAccount;
  onEdit: (account: ExtendedAccount) => void;
  hideAccountHandler?: () => void;
  onNameChange?: (id: string, newName: string) => void;
}

export default function SortableCard({ account, onEdit, hideAccountHandler, onNameChange }: SortableCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: account.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    width: 'calc((100% - 48px) / 3)',
    flexShrink: 0,
  };

  const getAmountColor = (typeId: string) => {
    return typeId === '562090fd-6827-4d09-acad-7246dddd1261' // Income type ID
      ? 'text-green-600'
      : 'text-red-600';
  };

  // Inline edit state
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(account.name);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateAccount(account.id, { name: editedName, balance: account.balance, payment_method_ids: account.payment_methods.map(pm => pm.id) });
      if (onNameChange) onNameChange(account.id, editedName);
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <Card variant="default" hover="default" className="h-[500px] w-full">
        <CardHeader className="pb-4">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-lg font-semibold text-gray-900">
                {isEditing ? (
                  <input
                    className="border rounded px-2 py-1 text-lg font-semibold text-gray-900 w-48"
                    value={editedName}
                    onChange={e => setEditedName(e.target.value)}
                    disabled={isSaving}
                    autoFocus
                  />
                ) : (
                  account.name
                )}
              </CardTitle>
              <CardDescription className="text-gray-600">
                {account.type.name}
              </CardDescription>
            </div>
            <div className="flex space-x-2">
              <Button
                variant="ghost"
                size="icon"
                className="text-gray-600 hover:text-red-600"
                onClick={hideAccountHandler}
                title="Verberg account"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="text-sm mb-2">
                <span className="text-gray-900 font-medium text-lg">
                  {formatCurrency(account.balance, account.currency.code)}
                </span>
              </div>
            </div>
            <div className="text-sm text-gray-600 space-y-1">
              {account.payment_methods.map((method) => (
                <div key={method.id} className="flex items-center gap-2">
                  <img
                    src={method.provider.icon?.path || '/fallback.png'}
                    alt={method.provider.icon?.name || 'icon'}
                    className="w-8 h-6 object-contain"
                  />
                  <span>{method.card_number.replace(/(\d{4})/g, '$1 ').trim()}</span>
                </div>
              ))}
            </div>

            <div className="mt-4">
              <h4 className="text-sm font-semibold text-gray-900 mb-2">Recente Transacties</h4>
              <div className="overflow-hidden rounded-md border border-gray-200">
                {account.transactions?.length > 0 ? (
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Methode</th>
                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Datum</th>
                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Bedrag</th>
                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Omschrijving</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {account.transactions
                        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                        .slice(0, 5)
                        .map((transaction) => {
                          const paymentMethod = account.payment_methods.find(
                            m => m.id === (transaction.payment_method?.id || (transaction as any).payment_method_id)
                          );
                          return (
                            <tr key={transaction.id} className="hover:bg-gray-50">
                              <td className="px-3 py-2">
                                {paymentMethod?.provider?.icon?.path ? (
                                  <div className="w-8 h-6 flex items-center justify-center">
                                    <img
                                      src={paymentMethod.provider.icon.path}
                                      alt={paymentMethod.provider.icon.name}
                                      className="max-w-full max-h-full object-contain"
                                    />
                                  </div>
                                ) : (
                                  <div className="w-8 h-6 bg-gray-50 rounded flex items-center justify-center">
                                    <span className="text-[10px] text-gray-400">-</span>
                                  </div>
                                )}
                              </td>
                              <td className="px-3 py-2 text-xs text-gray-500 whitespace-nowrap">
                                {(() => {
                                  try {
                                    return new Date(transaction.date).toISOString().split('T')[0];
                                  } catch {
                                    return '';
                                  }
                                })()}
                              </td>
                              <td className="px-3 py-2 text-xs whitespace-nowrap">
                                <span className={`font-medium ${getAmountColor(transaction.type_id)}`}>
                                  {formatCurrency(transaction.amount, account.currency.code)}
                                </span>
                              </td>
                              <td className="px-3 py-2 text-xs text-gray-900">
                                {transaction.description}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                ) : (
                  <div className="text-center py-3 text-sm text-gray-500">
                    Geen transacties beschikbaar
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 