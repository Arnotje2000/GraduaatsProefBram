'use client';

import React from 'react';
import { Plus, Trash2, Pencil } from 'lucide-react';
import { Account } from '@/types/database.types';
import { useState, useEffect } from 'react';
import Pagination from '@/components/pagination/pagination';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { updateAccount, getAvailablePaymentMethods, createPaymentMethod, createAccount, getAccountTypes } from '../action'
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import Link from 'next/link';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { createClient } from "@/utils/supabase/client";
import { getAccounts } from '../action';
import { formatCurrency } from '../utils/formatters';
import SortableCard from './SortableCard';
import EditAccountDialog from './dialogs/EditAccountDialog';
import NewPaymentMethodDialog from './dialogs/NewPaymentMethodDialog';
import CreateAccountDialog from './dialogs/CreateAccountDialog';
import { ExtendedAccount, PaymentMethod } from './types';
import { getTransactionsForUser } from '@/app/transactions/action';
import { Tables } from '@/types/database.types';

type Transaction = Tables<'transactions'> & { account_id?: string };

interface WalletContentProps {
  accounts: ExtendedAccount[];
}

const HIDDEN_ACCOUNTS_KEY = 'hiddenAccounts';
function getHiddenAccounts(): string[] {
  if (typeof window === 'undefined') return [];
  return JSON.parse(localStorage.getItem(HIDDEN_ACCOUNTS_KEY) || '[]');
}

export default function WalletContent({ accounts }: WalletContentProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 6;
  const [isCreating, setIsCreating] = useState(false);
  const [editingAccount, setEditingAccount] = useState<ExtendedAccount | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [availablePaymentMethods, setAvailablePaymentMethods] = useState<PaymentMethod[]>([]);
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
  const [sortedAccounts, setSortedAccounts] = useState<ExtendedAccount[]>([]);
  const [localAccounts, setLocalAccounts] = useState(accounts);
  const [hasHydrated, setHasHydrated] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [hiddenAccounts, setHiddenAccounts] = useState<string[]>([]);
  const [isHiding, setIsHiding] = useState(false);
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Initialiseer verborgen accounts uit localStorage bij mount
  useEffect(() => {
    setHiddenAccounts(getHiddenAccounts());
  }, []);

  // Synchroniseer localStorage als de state verandert
  useEffect(() => {
    localStorage.setItem(HIDDEN_ACCOUNTS_KEY, JSON.stringify(hiddenAccounts));
  }, [hiddenAccounts]);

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
              const updatedAccounts = await getAccounts(userData.user.id);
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

  useEffect(() => {
    const loadTransactions = async () => {
      try {
        const transactionsData = await getTransactionsForUser();
        setTransactions(JSON.parse(JSON.stringify(transactionsData)));
      } catch (error) {
        console.error('Failed to load transactions:', error);
      }
    };
    loadTransactions();
  }, []);

  useEffect(() => {
    console.log('Transacties:', transactions);
    console.log('Accounts:', accounts);
  }, [transactions, accounts]);

  // Filter zichtbare accounts op basis van hiddenAccounts state
  useEffect(() => {
    setSortedAccounts(accounts.filter(acc => !hiddenAccounts.includes(acc.id)));
  }, [accounts, hiddenAccounts]);

  // Helper: lijst van verborgen accounts
  const hiddenAccountList = accounts.filter(acc => hiddenAccounts.includes(acc.id));

  // Hide/show helpers werken alleen op state
  function hideAccount(id: string) {
    setHiddenAccounts(prev => {
      const updated = prev.includes(id) ? prev : [...prev, id];
      console.log('hideAccount:', { id, prev, updated });
      return updated;
    });
  }
  function showAccount(id: string) {
    setHiddenAccounts(prev => prev.filter(accId => accId !== id));
  }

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
        name: editingAccount.name,
        balance: editingAccount.balance,
        payment_method_ids: editingAccount.payment_methods.map(pm => pm.id)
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

  const handleNameChange = (id: string, newName: string) => {
    setSortedAccounts(prev =>
      prev.map(acc => acc.id === id ? { ...acc, name: newName } : acc)
    );
  };

  const indexOfLastAccount = currentPage * ITEMS_PER_PAGE;
  const indexOfFirstAccount = indexOfLastAccount - ITEMS_PER_PAGE;
  const currentAccounts = sortedAccounts.slice(indexOfFirstAccount, indexOfLastAccount);
  const totalPages = Math.ceil(sortedAccounts.length / ITEMS_PER_PAGE);

  // Helper om transacties per account te filteren
  const getAccountTransactions = (account: ExtendedAccount): Transaction[] => {
    return transactions
      .filter((t: Transaction) => t.account_id === account.id)
      .sort((a: Transaction, b: Transaction) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  };

  return (
    <div className="py-6 px-6 h-full flex flex-col overflow-hidden max-h-full">
      <div className="flex-none">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-semibold text-gray-900">Actieve Rekeningen</h1>
          <Button
            className="bg-[var(--color-1)] hover:bg-[var(--color-2)] text-white flex items-center"
            onClick={() => setIsCreating(true)}
          >
            <Plus className="mr-2" /> Account toevoegen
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

      {/* Lijst van verborgen accounts toevoegen */}
      {isCreating && (
        <div className="mb-6 p-4 bg-gray-50 rounded shadow">
          <h2 className="text-lg font-semibold mb-2 text-gray-900">Verborgen accounts toevoegen</h2>
          {hiddenAccountList.length === 0 ? (
            <>
              <p className="text-gray-900">Geen verborgen accounts beschikbaar.</p>
              <Button className="mt-2 bg-[var(--color-1)] hover:bg-[var(--color-2)] text-white" variant="ghost" onClick={() => setIsCreating(false)}>Sluiten</Button>
            </>
          ) : (
            <>
              <ul>
                {hiddenAccountList.map(acc => (
                  <li key={acc.id} className="flex items-center justify-between py-2 border-b last:border-b-0">
                    <span className="text-gray-900">{acc.name}</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        showAccount(acc.id);
                        setIsCreating(false);
                      }}
                    >
                      Toevoegen
                    </Button>
                  </li>
                ))}
              </ul>
              <Button className="mt-2 bg-[var(--color-1)] hover:bg-[var(--color-2)] text-white" variant="ghost" onClick={() => setIsCreating(false)}>Sluiten</Button>
            </>
          )}
        </div>
      )}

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
                  account={{
                    ...account,
                    transactions: getAccountTransactions(account).map(t => ({
                      ...t,
                      description: t.description ?? '',
                      payment_method: account.payment_methods.find(pm => pm.id === t.payment_method_id) || { id: '', name: '' }
                    }))
                  }} 
                  onEdit={handleEdit}
                  hideAccountHandler={() => {
                    if (!isHiding) {
                      setIsHiding(true);
                      hideAccount(account.id);
                    }
                  }}
                  onNameChange={handleNameChange}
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

      <EditAccountDialog
        isOpen={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        editingAccount={editingAccount}
        formData={formData}
        onFormDataChange={setFormData}
        onSubmit={handleEditSubmit}
        availablePaymentMethods={availablePaymentMethods}
        onPaymentMethodToggle={handlePaymentMethodToggle}
        onNewPaymentMethodClick={() => setIsNewPaymentMethodDialogOpen(true)}
      />

      <NewPaymentMethodDialog
        isOpen={isNewPaymentMethodDialogOpen}
        onOpenChange={setIsNewPaymentMethodDialogOpen}
        formData={newPaymentMethodData}
        onFormDataChange={setNewPaymentMethodData}
        onSubmit={handleCreatePaymentMethod}
      />

      <CreateAccountDialog
        isOpen={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        formData={createFormData}
        onFormDataChange={setCreateFormData}
        onSubmit={handleCreateSubmit}
        accountTypes={accountTypes}
      />
    </div>
  );
} 