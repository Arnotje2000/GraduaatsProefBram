'use client';

import React, { useState, useEffect } from 'react';
import { Subscription } from '../action';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { format } from 'date-fns';
import { nl } from 'date-fns/locale';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createSubscription, updateSubscription, deleteSubscription } from '../action';
import Pagination from '@/components/pagination/pagination';
import { addMonths, addWeeks, addYears, addDays } from 'date-fns';
import Image from 'next/image';

interface SubscriptionListProps {
  subscriptions: Subscription[];
}

const DEFAULT_SUBSCRIPTIONS = [
  {
    name: 'Netflix',
    logo: 'https://pabphkusllqawrzjjijc.supabase.co/storage/v1/object/sign/icons/netflix.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV8wMWU2NzE4YS01ODhlLTQxNjctYjNlZi02ZjFmOTU1ZGMwYTYiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJpY29ucy9uZXRmbGl4LmpwZyIsImlhdCI6MTc0ODk5MDU3OSwiZXhwIjoxNzgwNTI2NTc5fQ.F1ES8qzLg-zRC8AARNxyAr2hw9JO5kf7o0vPqn1esaE',
  },
  {
    name: 'Spotify',
    logo: 'https://pabphkusllqawrzjjijc.supabase.co/storage/v1/object/sign/icons/spotify.png?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV8wMWU2NzE4YS01ODhlLTQxNjctYjNlZi02ZjFmOTU1ZGMwYTYiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJpY29ucy9zcG90aWZ5LnBuZyIsImlhdCI6MTc0ODk5MDU5MCwiZXhwIjoxNzgwNTI2NTkwfQ.Jkh9abD3UafkySDF5WRWMTkBRvoaOGx5qpEBYu-M3Ow',
  },
  {
    name: 'Disney+',
    logo: 'https://pabphkusllqawrzjjijc.supabase.co/storage/v1/object/sign/icons/disneyplus.jpeg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV8wMWU2NzE4YS01ODhlLTQxNjctYjNlZi02ZjFmOTU1ZGMwYTYiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJpY29ucy9kaXNuZXlwbHVzLmpwZWciLCJpYXQiOjE3NDg5OTA1MzcsImV4cCI6MTc4MDUyNjUzN30.ei5vU7hQ39uqMXy0VyFetxxN0eUYnH6Ts3bzr_WPDIc',
  },
  {
    name: 'Elektriciteit',
    logo: 'https://pabphkusllqawrzjjijc.supabase.co/storage/v1/object/sign/icons/elec.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV8wMWU2NzE4YS01ODhlLTQxNjctYjNlZi02ZjFmOTU1ZGMwYTYiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJpY29ucy9lbGVjLmpwZyIsImlhdCI6MTc0ODk5MDU1OSwiZXhwIjoxNzgwNTI2NTU5fQ.cSGEg08Q6W9wHQB_bmzqdrZkW5LJyvo6p3J7f09QnTU',
  },
  {
    name: 'Internet',
    logo: 'https://pabphkusllqawrzjjijc.supabase.co/storage/v1/object/sign/icons/internet.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV8wMWU2NzE4YS01ODhlLTQxNjctYjNlZi02ZjFmOTU1ZGMwYTYiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJpY29ucy9pbnRlcm5ldC5qcGciLCJpYXQiOjE3NDg5OTA1NzIsImV4cCI6MTc4MDUyNjU3Mn0.BZpv1xcBkg9ZffW8imGljnW8fV3vFpio7x2Te_CLexI',
  },
];

const DEFAULT_ICON = '/icons/abbo.png';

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
    paymentMethodId: ''
  });
  const [repeatCount, setRepeatCount] = useState(1);
  const [selectedDefault, setSelectedDefault] = useState('');
  const [selectedLogo, setSelectedLogo] = useState(DEFAULT_ICON);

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

  useEffect(() => {
    if (formData.startDate && formData.frequency && repeatCount) {
      const start = new Date(formData.startDate);
      let end;
      switch (formData.frequency) {
        case 'monthly':
          end = addMonths(start, repeatCount);
          break;
        case 'weekly':
          end = addWeeks(start, repeatCount);
          break;
        case 'yearly':
          end = addYears(start, repeatCount);
          break;
        case 'daily':
          end = addDays(start, repeatCount);
          break;
        default:
          end = start;
      }
      setFormData(f => ({ ...f, endDate: end.toISOString().split('T')[0] }));
    }
  }, [formData.startDate, formData.frequency, repeatCount]);

  const handleCreateSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const newSubscription = await createSubscription(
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
        paymentMethodId: ''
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

  const getLogoForSubscription = (name: string) => {
    const found = DEFAULT_SUBSCRIPTIONS.find(s => s.name.toLowerCase() === name.toLowerCase());
    return found ? found.logo : DEFAULT_ICON;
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
                <Label htmlFor="defaultSubscription" className="text-black">Kies een standaard abonnement</Label>
                <Select
                  value={selectedDefault}
                  onValueChange={value => {
                    const found = DEFAULT_SUBSCRIPTIONS.find(s => s.name === value);
                    if (found) {
                      setFormData({ ...formData, name: found.name });
                      setSelectedLogo(found.logo);
                    } else {
                      setSelectedLogo(DEFAULT_ICON);
                    }
                    setSelectedDefault(value);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Kies een standaard abonnement" />
                  </SelectTrigger>
                  <SelectContent>
                    {DEFAULT_SUBSCRIPTIONS.map(sub => (
                      <SelectItem key={sub.name} value={sub.name}>{sub.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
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
                  onValueChange={(value: 'daily' | 'weekly' | 'monthly' | 'yearly') => {
                    setFormData({ ...formData, frequency: value });
                    setRepeatCount(1);
                  }}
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
              {formData.frequency && (
                <div>
                  <Label htmlFor="repeatCount" className="text-black">
                    Hoeveel {formData.frequency === 'monthly' ? 'maanden' : formData.frequency === 'weekly' ? 'weken' : formData.frequency === 'yearly' ? 'jaren' : 'dagen'}?
                  </Label>
                  <Input
                    id="repeatCount"
                    type="number"
                    min={1}
                    value={repeatCount}
                    onChange={e => setRepeatCount(Number(e.target.value))}
                    required
                  />
                </div>
              )}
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
              {formData.frequency && repeatCount && (
                <div>
                  <Label htmlFor="endDate" className="text-black">Einddatum (automatisch)</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.endDate}
                    readOnly
                  />
                </div>
              )}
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
          <Card key={subscription.id} className="p-3">
            <div className="flex justify-between items-start">
              <div className="flex items-start">
                <div className="w-10 h-10 mr-3 relative">
                  <Image
                    src={getLogoForSubscription(subscription.name)}
                    alt={subscription.name}
                    fill
                    className="object-contain rounded"
                  />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{subscription.name}</h3>
                  <p className="text-gray-700">{subscription.description}</p>
                  <div className="mt-2 space-y-1">
                    <p className="text-gray-800 text-sm">Bedrag: {formatAmount(subscription.amount)}</p>
                    <p className="text-gray-800 text-sm">Frequentie: {{
                      daily: 'Dagelijks',
                      weekly: 'Wekelijks',
                      monthly: 'Maandelijks',
                      yearly: 'Jaarlijks'
                    }[subscription.frequency]}</p>
                  </div>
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