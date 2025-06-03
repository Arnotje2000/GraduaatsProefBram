'use client';

import React from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { Account } from '@/types/database.types';
import { useState, useEffect } from 'react';
import Pagination from '@/components/pagination/pagination';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { updateAccount, getAvailablePaymentMethods, createPaymentMethod, createAccount, getAccountTypes } from './action'
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Link from 'next/link';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { createClient } from "@/utils/supabase/client";
import { getAccountsWithTransactions } from "@/API/WalletPage";

const formatCurrency = (amount: number, currency: string) => {
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};

function AccountCard({ account }: { 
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
}) {  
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

function AddAccountCard({ onClick }: { onClick: () => void }) {
  return (
    <div 
      onClick={onClick}
      className="bg-white p-6 rounded-lg shadow-md cursor-pointer hover:bg-gray-50 flex flex-col items-center justify-center h-[300px]"
    >
      <Plus size={40} className="stroke-black mb-2" />
      <p className="text-gray-600 font-medium">Nieuw Account Toevoegen</p>
    </div>
  );
}

function RecentTransactionsCard({ account }: { 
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
}) {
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

interface WalletContentProps {
  accounts: ExtendedAccount[];
}

function SortableCard({ account, onEdit }: { account: ExtendedAccount, onEdit: (account: ExtendedAccount) => void }) {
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

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <Card variant="default" hover="default" className="h-[500px] w-full">
        <CardHeader className="pb-4">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-lg font-semibold text-gray-900">
                {account.name}
              </CardTitle>
              <CardDescription className="text-gray-600">
                {account.type.name}
              </CardDescription>
            </div>
            <div className="flex space-x-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onEdit(account)}
                className="text-gray-600 hover:text-gray-900"
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-gray-600 hover:text-red-600"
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
                {account.transactions.length > 0 ? (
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
                          const paymentMethod = account.payment_methods.find(m => m.id === transaction.payment_method?.id);
                          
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

export default function WalletContent({ accounts }: WalletContentProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 6;
  const [isCreating, setIsCreating] = useState(false);
  const [editingAccount, setEditingAccount] = useState<ExtendedAccount | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [availablePaymentMethods, setAvailablePaymentMethods] = useState<Array<{
    id: string;
    name: string;
    card_number: string;
    provider: {
      icon: {
        path: string;
        name: string;
      }
    }
  }>>([]);
  const [accountTypes, setAccountTypes] = useState<Array<{
    id: string;
    name: string;
    description: string | null;
  }>>([]);
  const [formData, setFormData] = useState({
    name: '',
    type_id: '',
    currency_id: '',
    balance: '',
    payment_method_ids: [] as string[]
  });
  const [isNewPaymentMethodDialogOpen, setIsNewPaymentMethodDialogOpen] = useState(false);
  const [newPaymentMethodData, setNewPaymentMethodData] = useState({
    card_number: '',
    provider_id: ''
  });
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [createFormData, setCreateFormData] = useState({
    name: '',
    type_id: '',
    currency_id: '',
    balance: '',
    payment_method_ids: [] as string[]
  });
  const [sortedAccounts, setSortedAccounts] = useState(accounts);
  const [localAccounts, setLocalAccounts] = useState(accounts);
  const [hasHydrated, setHasHydrated] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Add real-time subscription
  useEffect(() => {
    const supabase = createClient();

    // Subscribe to changes in the transactions table
    const channel = supabase
      .channel('transactions_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'transactions'
        },
        async (payload) => {
          try {
            const { data: userData } = await supabase.auth.getUser();
            if (userData?.user) {
              const updatedAccounts = await getAccountsWithTransactions(userData.user.id);
              setLocalAccounts(updatedAccounts);
              setSortedAccounts(updatedAccounts);
            }
          } catch (error) {
            console.error('Error updating accounts:', error);
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('Successfully subscribed to transactions changes');
        }
      });

    // Cleanup subscription on component unmount
    return () => {
      channel.unsubscribe();
    };
  }, []);

  // Update localAccounts when accounts prop changes
  useEffect(() => {
    setLocalAccounts(accounts);
    setSortedAccounts(accounts);
  }, [accounts]);

  // Load account types when component mounts
  useEffect(() => {
    const loadAccountTypes = async () => {
      try {
        const types = await getAccountTypes();
        setAccountTypes(types);
      } catch (error) {
        console.error('Failed to load account types:', error);
      }
    };
    loadAccountTypes();
  }, []);

  // Load available payment methods when dialog opens
  useEffect(() => {
    if (isEditDialogOpen) {
      const loadPaymentMethods = async () => {
        try {
          const methods = await getAvailablePaymentMethods();
          setAvailablePaymentMethods(methods);
        } catch (error) {
          console.error('Failed to load payment methods:', error);
        }
      };
      loadPaymentMethods();
    }
  }, [isEditDialogOpen]);

  useEffect(() => {
    setHasHydrated(true);
  }, []);

  if (!hasHydrated) {
    return null;
  }

  const handleEdit = (account: ExtendedAccount) => {
    setEditingAccount(account);
    setFormData({
      name: account.name,
      type_id: account.type.id,
      currency_id: account.currency.id,
      balance: account.balance.toString(),
      payment_method_ids: account.payment_methods.map(pm => pm.id)
    });
    setIsEditDialogOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAccount) return;

    try {
      await updateAccount(editingAccount.id, {
        name: formData.name,
        balance: parseFloat(formData.balance),
        payment_method_ids: formData.payment_method_ids
      });

      // Reset form and refresh
      setIsEditDialogOpen(false);
      setEditingAccount(null);
      setFormData({
        name: '',
        type_id: '',
        currency_id: '',
        balance: '',
        payment_method_ids: []
      });
      window.location.reload();
    } catch (error) {
      console.error('Failed to update account:', error);
    }
  };

  const handlePaymentMethodToggle = (methodId: string) => {
    const currentMethods = formData.payment_method_ids;
    const maxCards = editingAccount?.type.name === 'Sparen' ? 1 : 2;

    if (currentMethods.includes(methodId)) {
      // Remove the method
      setFormData({
        ...formData,
        payment_method_ids: currentMethods.filter(id => id !== methodId)
      });
    } else if (currentMethods.length < maxCards) {
      // Add the method if under the limit
      setFormData({
        ...formData,
        payment_method_ids: [...currentMethods, methodId]
      });
    }
  };

  const handleCreatePaymentMethod = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAccount) return;

    try {
      const newMethod = await createPaymentMethod({
        ...newPaymentMethodData,
        account_id: editingAccount.id
      });

      // Update the form data with the new payment method
      setFormData({
        ...formData,
        payment_method_ids: [...formData.payment_method_ids, newMethod.id]
      });

      // Close the dialog and reset the form
      setIsNewPaymentMethodDialogOpen(false);
      setNewPaymentMethodData({
        card_number: '',
        provider_id: ''
      });

      // Refresh available payment methods
      const methods = await getAvailablePaymentMethods();
      setAvailablePaymentMethods(methods);
    } catch (error) {
      console.error('Failed to create payment method:', error);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await createAccount({
        name: createFormData.name,
        type_id: createFormData.type_id,
        currency_id: createFormData.currency_id,
        balance: parseFloat(createFormData.balance),
        payment_method_ids: createFormData.payment_method_ids
      });

      // Reset form and refresh
      setIsCreateDialogOpen(false);
      setCreateFormData({
        name: '',
        type_id: '',
        currency_id: '',
        balance: '',
        payment_method_ids: []
      });
      window.location.reload();
    } catch (error) {
      console.error('Failed to create account:', error);
    }
  };

  const handleDragEnd = (event: any) => {
    const { active, over } = event;

    if (active.id !== over.id) {
      setSortedAccounts((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);

        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const indexOfLastAccount = currentPage * ITEMS_PER_PAGE;
  const indexOfFirstAccount = indexOfLastAccount - ITEMS_PER_PAGE;
  const currentAccounts = sortedAccounts.slice(indexOfFirstAccount, indexOfLastAccount);
  const totalPages = Math.ceil(sortedAccounts.length / ITEMS_PER_PAGE);

  return (
    <div className="py-6 px-6 h-full flex flex-col overflow-hidden max-h-full">
      <div className="flex-none">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-semibold text-gray-900">Actieve Rekeningen</h1>
          <Button
            className="bg-[var(--color-1)] hover:bg-[var(--color-2)] text-white"
            asChild
          >
            <Link href="/wallet">
              <ArrowForwardIcon className="ml-1" />
            </Link>
          </Button>
        </div>

        <Card variant="totalBalance" hover="none" className="mb-6">
          <CardContent className="p-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Totaal saldo</h2>
            <p className="text-2xl font-bold text-green-600">
              {formatCurrency(
                accounts.reduce((total, account) => total + account.balance, 0),
                accounts[0]?.currency?.code || 'EUR'
              )}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="flex-1 overflow-x-scroll scroll-smooth">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-6">
            <SortableContext items={sortedAccounts.map(account => account.id)}>
              {currentAccounts.map((account) => (
                <SortableCard 
                  key={account.id} 
                  account={account} 
                  onEdit={handleEdit}
                />
              ))}
            </SortableContext>
          </div>
        </DndContext>
      </div>
      
      {totalPages > 1 && (
        <div className="flex justify-center mt-6">
          <Pagination 
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader className="pb-3">
            <DialogTitle>
              Account Bewerken
            </DialogTitle>
            <DialogDescription>
              Pas de gegevens van het account aan
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleEditSubmit}>
            <div className="grid grid-cols-1 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-900">Naam</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="h-9 bg-white border-gray-300 rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-900">Type</Label>
                <div className="h-9 px-3 flex items-center border border-gray-300 rounded-lg bg-gray-50 text-gray-600 text-sm">
                  {editingAccount?.type.name}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-900">Valuta</Label>
                <div className="h-9 px-3 flex items-center border border-gray-300 rounded-lg bg-gray-50 text-gray-600 text-sm">
                  {editingAccount?.currency.code}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-900">Saldo</Label>
                <Input
                  type="number"
                  value={formData.balance}
                  onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
                  className="h-9 bg-white border-gray-300 rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <Label className="text-sm font-medium text-gray-900">Betaalmethoden</Label>
                  <span className="text-xs text-gray-500">
                    {editingAccount?.type.name === 'Spaarrekening' ? 'Max. 1 kaart' : 'Max. 2 kaarten'}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {editingAccount?.payment_methods.map((method) => (
                    <div
                      key={method.id}
                      className="flex items-center justify-between p-2 border border-gray-300 rounded-lg bg-white"
                    >
                      <div className="flex items-center gap-2">
                        <img
                          src={method.provider.icon?.path || '/fallback.png'}
                          alt={method.provider.icon?.name || 'icon'}
                          className="w-10 h-7 object-contain"
                        />
                        <span className="text-sm text-gray-900 font-mono">
                          {method.card_number.replace(/(\d{4})/g, '$1 ').trim()}
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handlePaymentMethodToggle(method.id)}
                        className="text-red-600 hover:text-red-700 h-8 w-8 p-0.5"
                      >
                        <Trash2 className="h-5 w-5" />
                      </Button>
                    </div>
                  ))}

                  {formData.payment_method_ids.length < (editingAccount?.type.name === 'Spaarrekening' ? 1 : 2) && (
                    <div
                      onClick={() => setIsNewPaymentMethodDialogOpen(true)}
                      className="flex items-center justify-between p-2 border border-dashed border-gray-300 rounded-lg bg-white hover:bg-gray-50 cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-7 flex items-center justify-center">
                          <Plus className="h-5 w-5 text-gray-400" />
                        </div>
                        <span className="text-sm text-gray-600">
                          Nieuwe kaart toevoegen
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsNewPaymentMethodDialogOpen(true);
                        }}
                        className="text-gray-400 hover:text-gray-600 h-8 w-8"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  )}

                  {availablePaymentMethods.length > 0 && (
                    <div className="space-y-2">
                      {availablePaymentMethods.map((method) => (
                        <div
                          key={method.id}
                          onClick={() => handlePaymentMethodToggle(method.id)}
                          className="flex items-center justify-between p-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            <img
                              src={method.provider.icon?.path || '/fallback.png'}
                              alt={method.provider.icon?.name || 'icon'}
                              className="w-10 h-7 object-contain"
                            />
                            <span className="text-sm text-gray-900 font-mono">
                              {method.card_number.replace(/(\d{4})/g, '$1 ').trim()}
                            </span>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handlePaymentMethodToggle(method.id);
                            }}
                            className="text-gray-600 hover:text-gray-900 h-8 w-8"
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <DialogFooter className="mt-4">
              <Button
                type="button"
                onClick={() => setIsEditDialogOpen(false)}
                className="h-9 px-4 rounded-lg border border-gray-300 text-gray-900 bg-white hover:bg-gray-50"
                variant="outline"
              >
                Annuleren
              </Button>
              <Button 
                type="submit" 
                className="h-9 px-4 rounded-lg bg-black text-white hover:bg-gray-900"
              >
                Opslaan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isNewPaymentMethodDialogOpen} onOpenChange={setIsNewPaymentMethodDialogOpen}>
        <DialogContent>
          <DialogHeader className="pb-3">
            <DialogTitle>
              Nieuwe Kaart Toevoegen
            </DialogTitle>
            <DialogDescription>
              Vul de gegevens in voor de nieuwe kaart
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreatePaymentMethod}>
            <div className="grid grid-cols-1 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-900">Provider</Label>
                <Select
                  value={newPaymentMethodData.provider_id}
                  onValueChange={(value) => setNewPaymentMethodData({ ...newPaymentMethodData, provider_id: value })}
                >
                  <SelectTrigger className="h-9 bg-white border-gray-300 rounded-lg">
                    <SelectValue placeholder="Selecteer een provider" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="d2d4caa8-f128-4c3d-af5e-0ff8189d6f31">Visa</SelectItem>
                    <SelectItem value="d2d4caa8-f128-4c3d-af5e-0ff8189d6f32">Mastercard</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-900">Kaartnummer</Label>
                <Input
                  value={newPaymentMethodData.card_number}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 16);
                    setNewPaymentMethodData({ ...newPaymentMethodData, card_number: value });
                  }}
                  placeholder="1234 5678 9012 3456"
                  className="h-9 bg-white border-gray-300 rounded-lg font-mono"
                  maxLength={16}
                />
              </div>
            </div>

            <DialogFooter className="mt-4">
              <Button
                type="button"
                onClick={() => setIsNewPaymentMethodDialogOpen(false)}
                className="h-9 px-4 rounded-lg border border-gray-300 text-gray-900 bg-white hover:bg-gray-50"
                variant="outline"
              >
                Annuleren
              </Button>
              <Button 
                type="submit" 
                className="h-9 px-4 rounded-lg bg-black text-white hover:bg-gray-900"
                disabled={!newPaymentMethodData.card_number || !newPaymentMethodData.provider_id}
              >
                Toevoegen
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader className="pb-3">
            <DialogTitle>
              Nieuwe Rekening
            </DialogTitle>
            <DialogDescription>
              Vul de gegevens in voor de nieuwe rekening
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateSubmit}>
            <div className="grid grid-cols-1 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-900">Naam</Label>
                <Input
                  value={createFormData.name}
                  onChange={(e) => setCreateFormData({ ...createFormData, name: e.target.value })}
                  className="h-9 bg-white border-gray-300 rounded-lg"
                  placeholder="Bijv. Gezamenlijke Rekening"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-900">Type</Label>
                <Select
                  value={createFormData.type_id}
                  onValueChange={(value) => setCreateFormData({ ...createFormData, type_id: value })}
                >
                  <SelectTrigger className="h-9 bg-white border-gray-300 rounded-lg">
                    <SelectValue placeholder="Selecteer een type" />
                  </SelectTrigger>
                  <SelectContent>
                    {accountTypes.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        {type.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-900">Valuta</Label>
                <Select
                  value={createFormData.currency_id}
                  onValueChange={(value) => setCreateFormData({ ...createFormData, currency_id: value })}
                >
                  <SelectTrigger className="h-9 bg-white border-gray-300 rounded-lg">
                    <SelectValue placeholder="Selecteer een valuta" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="28d70671-5a42-426b-9cad-e7f6db02b18f">EUR</SelectItem>
                    <SelectItem value="1dc7bf5d-dacb-489f-81a7-c81c648d2db8">USD</SelectItem>
                    <SelectItem value="1530a592-2c9c-4697-8612-c0699eb175d8">GBP</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-900">Saldo</Label>
                <Input
                  type="number"
                  value={createFormData.balance}
                  onChange={(e) => setCreateFormData({ ...createFormData, balance: e.target.value })}
                  className="h-9 bg-white border-gray-300 rounded-lg"
                  placeholder="0.00"
                />
              </div>
            </div>

            <DialogFooter className="mt-4">
              <Button
                type="button"
                onClick={() => setIsCreateDialogOpen(false)}
                className="h-9 px-4 rounded-lg border border-gray-300 text-gray-900 bg-white hover:bg-gray-50"
                variant="outline"
              >
                Annuleren
              </Button>
              <Button 
                type="submit" 
                className="h-9 px-4 rounded-lg bg-black text-white hover:bg-gray-900"
                disabled={!createFormData.name || !createFormData.type_id || !createFormData.currency_id || !createFormData.balance}
              >
                Aanmaken
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
} 