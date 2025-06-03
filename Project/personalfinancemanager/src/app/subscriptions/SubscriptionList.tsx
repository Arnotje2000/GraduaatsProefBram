'use client';

import React, { useState } from 'react';
import { Subscription } from './action';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { format } from 'date-fns';
import { nl } from 'date-fns/locale';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createSubscription, updateSubscription, deleteSubscription } from './action';
import Pagination from '@/components/pagination/pagination';

interface SubscriptionListProps {
  subscriptions: Subscription[];
}

export default function SubscriptionList({ subscriptions: initialSubscriptions }: SubscriptionListProps) {
  const [subscriptions, setSubscriptions] = useState(initialSubscriptions);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    amount: '',
    frequency: 'monthly' as 'daily' | 'weekly' | 'monthly' | 'yearly',
    startDate: '',
    endDate: '',
    categoryId: '',
    paymentMethodId: '',
    transactionId: ''
  });

  const SUBSCRIPTIONS_PER_PAGE = 6;
  const [currentPage, setCurrentPage] = useState(1);
  const indexOfLastSubscription = currentPage * SUBSCRIPTIONS_PER_PAGE;
  const indexOfFirstSubscription = indexOfLastSubscription - SUBSCRIPTIONS_PER_PAGE;
  const currentSubscriptions = subscriptions.slice(indexOfFirstSubscription, indexOfLastSubscription);
  const totalPages = Math.ceil(subscriptions.length / SUBSCRIPTIONS_PER_PAGE);

  // Totale maandelijkse kost berekenen
  const totalMonthlyCost = subscriptions.reduce((sum, sub) => {
    if (sub.frequency === 'monthly') return sum + sub.amount;
    if (sub.frequency === 'yearly') return sum + (sub.amount / 12);
    if (sub.frequency === 'weekly') return sum + (sub.amount * 4.345);
    if (sub.frequency === 'daily') return sum + (sub.amount * 30);
    return sum;
  }, 0);

  const handleCreateSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const newSubscription = await createSubscription(
        formData.transactionId || null,
        formData.name,
        formData.description || null,
        parseFloat(formData.amount),
        formData.frequency,
        formData.startDate,
        formData.endDate || null,
        formData.categoryId || null,
        formData.paymentMethodId || null
      );
      setSubscriptions([newSubscription, ...subscriptions]);
      setIsCreateDialogOpen(false);
      setFormData({
        name: '',
        description: '',
        amount: '',
        frequency: 'monthly',
        startDate: '',
        endDate: '',
        categoryId: '',
        paymentMethodId: '',
        transactionId: ''
      });
    } catch (error) {
      console.error('Error creating subscription:', error);
    }
  };

  const handleUpdateSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubscription) return;

    try {
      const updatedSubscription = await updateSubscription(selectedSubscription.id, {
        name: formData.name,
        description: formData.description || null,
        amount: parseFloat(formData.amount),
        frequency: formData.frequency,
        start_date: formData.startDate,
        end_date: formData.endDate || null,
        category_id: formData.categoryId || null,
        payment_method_id: formData.paymentMethodId || null
      });

      setSubscriptions(subscriptions.map(sub => 
        sub.id === updatedSubscription.id ? updatedSubscription : sub
      ));
      setIsEditDialogOpen(false);
      setSelectedSubscription(null);
    } catch (error) {
      console.error('Error updating subscription:', error);
    }
  };

  const handleDeleteSubscription = async (id: string) => {
    try {
      await deleteSubscription(id);
      setSubscriptions(subscriptions.filter(sub => sub.id !== id));
    } catch (error) {
      console.error('Error deleting subscription:', error);
    }
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return format(new Date(date), 'dd MMMM yyyy', { locale: nl });
  };

  return (
    <div className="p-6">      
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Abonnementen</h1>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="text-gray-900 bg-gray-200 hover:bg-gray-300">Nieuw Abonnement</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-gray-900">Nieuw Abonnement</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateSubscription} className="space-y-4">
              <div>
                <Label htmlFor="name" className="text-black">Naam</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="description" className="text-black">Beschrijving</Label>
                <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="amount" className="text-black">Bedrag</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="frequency" className="text-black">Frequentie</Label>
                <Select
                  value={formData.frequency}
                  onValueChange={(value: 'daily' | 'weekly' | 'monthly' | 'yearly') => 
                    setFormData({ ...formData, frequency: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Dagelijks</SelectItem>
                    <SelectItem value="weekly">Wekelijks</SelectItem>
                    <SelectItem value="monthly">Maandelijks</SelectItem>
                    <SelectItem value="yearly">Jaarlijks</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="startDate" className="text-black">Startdatum</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="endDate" className="text-black">Einddatum (optioneel)</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                />
              </div>
              <Button type="submit" className="text-black">Aanmaken</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      {/* Totale maandelijkse kost card */}
      <Card variant="totalBalance" hover="none" className="mb-6">
          <CardContent className="p-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Totale maandelijkse kost</h2>
          <p className="text-2xl font-bold text-red-600">€{totalMonthlyCost.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </CardContent>
      </Card>
      <div className="grid grid-cols-2 gap-4 max-h-[calc(100vh-12rem)] overflow-y-auto">
        {currentSubscriptions.map((subscription) => (
          <Card key={subscription.id} className="p-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{subscription.name}</h3>
                <p className="text-gray-700">{subscription.description}</p>
                <div className="mt-2 space-y-1">
                  <p className="text-gray-800">Bedrag: {formatAmount(subscription.amount)}</p>
                  <p className="text-gray-800">Frequentie: {
                    {
                      daily: 'Dagelijks',
                      weekly: 'Wekelijks',
                      monthly: 'Maandelijks',
                      yearly: 'Jaarlijks'
                    }[subscription.frequency]
                  }</p>
                  <p className="text-gray-800">Startdatum: {formatDate(subscription.start_date)}</p>
                  {subscription.end_date && (
                    <p className="text-gray-800">Einddatum: {formatDate(subscription.end_date)}</p>
                  )}
                </div>
              </div>
              <div className="flex space-x-2">
                <Dialog open={isEditDialogOpen && selectedSubscription?.id === subscription.id} 
                        onOpenChange={(open) => {
                          setIsEditDialogOpen(open);
                          if (open) {
                            setSelectedSubscription(subscription);
                            setFormData({
                              name: subscription.name,
                              description: subscription.description || '',
                              amount: subscription.amount.toString(),
                              frequency: subscription.frequency,
                              startDate: subscription.start_date,
                              endDate: subscription.end_date || '',
                              categoryId: subscription.category_id || '',
                              paymentMethodId: subscription.payment_method_id || '',
                              transactionId: subscription.transaction_id || ''
                            });
                          } else {
                            setSelectedSubscription(null);
                          }
                        }}>
                  <DialogTrigger asChild>
                    <Button variant="outline">Bewerken</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle className="text-black">Abonnement Bewerken</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleUpdateSubscription} className="space-y-4">
                      <div>
                        <Label htmlFor="edit-name" className="text-black">Naam</Label>
                        <Input
                          id="edit-name"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit-description" className="text-black">Beschrijving</Label>
                        <Input
                          id="edit-description"
                          value={formData.description}
                          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit-amount" className="text-black">Bedrag</Label>
                        <Input
                          id="edit-amount"
                          type="number"
                          step="0.01"
                          value={formData.amount}
                          onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit-frequency" className="text-black">Frequentie</Label>
                        <Select
                          value={formData.frequency}
                          onValueChange={(value: 'daily' | 'weekly' | 'monthly' | 'yearly') => 
                            setFormData({ ...formData, frequency: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="daily">Dagelijks</SelectItem>
                            <SelectItem value="weekly">Wekelijks</SelectItem>
                            <SelectItem value="monthly">Maandelijks</SelectItem>
                            <SelectItem value="yearly">Jaarlijks</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="edit-startDate" className="text-black">Startdatum</Label>
                        <Input
                          id="edit-startDate"
                          type="date"
                          value={formData.startDate}
                          onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit-endDate" className="text-black">Einddatum (optioneel)</Label>
                        <Input
                          id="edit-endDate"
                          type="date"
                          value={formData.endDate}
                          onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                        />
                      </div>
                      <Button type="submit" className="text-black">Opslaan</Button>
                    </form>
                  </DialogContent>
                </Dialog>
                <Button 
                  variant="destructive"
                  onClick={() => handleDeleteSubscription(subscription.id)}
                  className="text-white bg-red-500 hover:bg-red-300"
                >
                  Verwijderen
                </Button>
              </div>
            </div>
          </Card>
        ))}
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
    </div>
  );
} 