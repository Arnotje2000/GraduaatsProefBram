'use client'

import { useState, useEffect } from 'react'
import { Budget, Category } from '@/types/database.types'
import { createBudget, updateBudget, deleteBudget, getCategories, getBudgetsProgressData } from '../action'
import { getTransactionsForUser } from '@/app/transactions/action'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Plus, Pencil, Trash2, Archive } from 'lucide-react'
import { format, differenceInDays, addWeeks, addMonths, addYears, startOfDay, isWithinInterval } from 'date-fns'
import { nl } from 'date-fns/locale'
import Pagination from '@/components/pagination/pagination'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { useRouter } from 'next/navigation'

type BudgetFormData = {
  category_id: string
  total_amount: string
  period: 'weekly' | 'monthly' | 'yearly'
  period_count: string
  start_date: string
  end_date: string
  is_active: boolean
}

type BudgetProgress = {
  budget_id: string
  total_amount: number
  remaining_amount: number
  category_id: string
  category_name: string
}

interface BudgetListProps {
  budgets: (Budget & { category?: Category })[]
  userId: string
}

const ITEMS_PER_PAGE = 6;

export default function BudgetList({ budgets: initialBudgets = [], userId }: BudgetListProps) {
  const router = useRouter();

  const getRemainingDays = (endDate: string | null) => {
    if (!endDate) return 0;
    const days = differenceInDays(new Date(endDate), new Date())
    return days >= 0 ? days : 0
  }

  const calculateEndDate = (startDate: Date, period: 'weekly' | 'monthly' | 'yearly', count: number): Date => {
    switch (period) {
      case 'weekly':
        return addWeeks(startDate, count)
      case 'monthly':
        return addMonths(startDate, count)
      case 'yearly':
        return addYears(startDate, count)
      default:
        return addMonths(startDate, count)
    }
  }

  const [budgets, setBudgets] = useState<(Budget & { category?: Category })[]>(() => 
    initialBudgets.map(budget => ({
      ...budget,
      isExpired: new Date(budget.end_date || '').getTime() < new Date().getTime()
    }))
  )
  const [categories, setCategories] = useState<Category[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null)
  const [budgetProgress, setBudgetProgress] = useState<Record<string, BudgetProgress>>({})
  const [showArchived, setShowArchived] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [formData, setFormData] = useState<BudgetFormData>({
    category_id: '',
    total_amount: '',
    period: 'monthly',
    period_count: '',
    start_date: format(startOfDay(new Date()), 'yyyy-MM-dd'),
    end_date: '',
    is_active: true
  })
  const [loading, setLoading] = useState(true);

  // Voeg deze useEffect toe net na de formData state declaratie:
  useEffect(() => {
    // Alleen uitvoeren als start_date, period of period_count is ingevuld
    if (!formData.start_date || !formData.period || !formData.period_count) return;

    const start = new Date(formData.start_date);
    let end = new Date(start);
    if (formData.period === 'weekly') {
      end.setDate(start.getDate() + 7 * (formData.period_count === '' ? 1 : parseInt(formData.period_count)));
    } else if (formData.period === 'monthly') {
      end.setMonth(start.getMonth() + (formData.period_count === '' ? 1 : parseInt(formData.period_count)));
    } else if (formData.period === 'yearly') {
      end.setFullYear(start.getFullYear() + (formData.period_count === '' ? 1 : parseInt(formData.period_count)));
    }
    // Zet de end_date in de juiste string notatie (YYYY-MM-DD)
    const endDateString = end.toISOString().split('T')[0];
    setFormData((prev) => ({ ...prev, end_date: endDateString }));
  }, [formData.start_date, formData.period, formData.period_count]);

  // Load categories on mount
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const categoriesData = await getCategories();
        if (categoriesData) {
          setCategories(categoriesData);
        }
      } catch (error) {
        console.error('Error loading categories:', error);
      }
    };
    loadCategories();
  }, []);

  // Functie om budgetten bij te werken met transacties
  const updateBudgetsWithTransactions = async (budgetsToUpdate: (Budget & { category?: Category })[]) => {
    try {
      const allTransactions = await getTransactionsForUser()
      console.log('Alle transacties voor update:', allTransactions)

      const updatedBudgets = await Promise.all(budgetsToUpdate.map(async (budget) => {
        // Filter transacties voor dit budget
        const uitgaven = allTransactions.filter((t: any) => {
          const isCorrectCategory = t.category?.id === budget.category_id
          const isUitgave = t.type?.name === 'Uitgave'
          const isInPeriod = isWithinInterval(new Date(t.date), {
            start: new Date(budget.start_date || ''),
            end: new Date(budget.end_date || '')
          })

          console.log('Transactie check voor budget update:', {
            budgetId: budget.id,
            transactie: t,
            isCorrectCategory,
            isUitgave,
            isInPeriod
          })

          return isCorrectCategory && isUitgave && isInPeriod
        })

        const totaalUitgaven = uitgaven.reduce((sum: number, t: any) => sum + Math.abs(t.amount), 0)
        console.log('Totaal uitgaven voor budget update:', {
          budgetId: budget.id,
          totaalUitgaven
        })

        if (totaalUitgaven > 0) {
          const updatedBudget = await updateBudget(budget.id, {
            category_id: budget.category_id,
            total_amount: budget.total_amount,
            period: budget.period,
            period_count: 1, // Default to 1 since we don't store this
            start_date: budget.start_date,
            end_date: budget.end_date,
            is_active: budget.is_active,
            user_id: userId,
            remaining_amount: budget.total_amount - totaalUitgaven
          })
          return updatedBudget ? { ...updatedBudget, category: budget.category } : budget
        }
        return budget
      }))

      setBudgets(updatedBudgets as (Budget & { category?: Category })[])
    } catch (error) {
      console.error('Error updating budgets with transactions:', error)
    }
  }

  // Update budgets when initialBudgets changes
  useEffect(() => {
    if (initialBudgets.length > 0) {
      const processedBudgets = initialBudgets.map(budget => ({
        ...budget,
        isExpired: new Date(budget.end_date || '').getTime() < new Date().getTime()
      }));
      setBudgets(processedBudgets);
      // Update budgets with transactions
      updateBudgetsWithTransactions(processedBudgets);
    }
  }, [initialBudgets]);

  // Filter budgets for display with pagination
  const displayedBudgets = budgets
    .filter(budget => {
      const isExpired = new Date(budget.end_date || '').getTime() < new Date().getTime()
      return showArchived ? isExpired : !isExpired
    })
    .sort((a, b) => {
      // Voor gearchiveerde budgetten, sorteer op einddatum (meest recent eerst)
      if (showArchived) {
        return new Date(b.end_date || '').getTime() - new Date(a.end_date || '').getTime()
      }
      // Voor actieve budgetten, sorteer op resterende dagen (minste dagen eerst)
      return getRemainingDays(a.end_date) - getRemainingDays(b.end_date)
    })

  const totalPages = Math.ceil(displayedBudgets.length / ITEMS_PER_PAGE)
  const paginatedBudgets = displayedBudgets.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  )

  // Reset to first page when switching between active and archived
  useEffect(() => {
    setCurrentPage(1)
  }, [showArchived])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true);
    try {
      const budgetData = {
        ...formData,
        total_amount: parseFloat(formData.total_amount as string),
        period_count: parseInt(formData.period_count as string),
        user_id: userId,
        remaining_amount: parseFloat(formData.total_amount as string)
      }

      if (editingBudget) {
        const updatedBudget = await updateBudget(editingBudget.id, budgetData)
        if (updatedBudget) {
          setBudgets(budgets.map(b => b.id === updatedBudget.id ? { ...updatedBudget, category: b.category } : b))
          router.refresh();
        }
      } else {
        // 1. Maak het budget aan
        const newBudget = await createBudget(budgetData)
        if (newBudget) {
          // 2. Haal alle transacties op
          const allTransactions = await getTransactionsForUser()
          console.log('Alle transacties:', allTransactions)

          // 3. Filter op categorie, periode en type 'Uitgave'
          const uitgaven = allTransactions.filter((t: any) => {
            const isCorrectCategory = t.category?.id === newBudget.category_id
            const isUitgave = t.type?.name === 'Uitgave'
            const isInPeriod = isWithinInterval(new Date(t.date), {
              start: new Date(newBudget.start_date || ''),
              end: new Date(newBudget.end_date || '')
            })
            
            console.log('Transactie check:', {
              transactie: t,
              isCorrectCategory,
              isUitgave,
              isInPeriod,
              budgetStart: newBudget.start_date,
              budgetEnd: newBudget.end_date,
              transactieDatum: t.date
            })

            return isCorrectCategory && isUitgave && isInPeriod
          })

          console.log('Gefilterde uitgaven:', uitgaven)

          // 4. Tel het totaalbedrag van de uitgaven
          const totaalUitgaven = uitgaven.reduce((sum: number, t: any) => {
            const amount = Math.abs(t.amount)
            console.log('Uitgave bedrag:', amount)
            return sum + amount
          }, 0)

          console.log('Totaal uitgaven:', totaalUitgaven)

          // 5. Trek het bedrag af van het budget indien er uitgaven zijn
          if (totaalUitgaven > 0) {
            const updatedBudget = await updateBudget(newBudget.id, { 
              ...budgetData,
              total_amount: newBudget.total_amount,
              remaining_amount: newBudget.total_amount - totaalUitgaven
            })
            if (updatedBudget) {
              setBudgets(budgets.map(b => b.id === updatedBudget.id ? { ...updatedBudget, category: b.category } : b))
            }
          }
          // 6. Update de lokale state met het nieuwe budget
          setBudgets(prevBudgets => [...prevBudgets, { ...newBudget, category: categories.find(c => c.id === newBudget.category_id) }])
          router.refresh();
        }
      }
      setIsOpen(false)
      setEditingBudget(null)
      setFormData({
        category_id: '',
        total_amount: '',
        period: 'monthly',
        period_count: '',
        start_date: format(startOfDay(new Date()), 'yyyy-MM-dd'),
        end_date: '',
        is_active: true
      })
      await initializeComponent();
    } catch (error) {
      console.error('Failed to save budget:', error)
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm('Weet je zeker dat je dit budget wilt verwijderen?')) {
      try {
        await deleteBudget(id)
        setBudgets(budgets.filter(b => b.id !== id))
      } catch (error) {
        console.error('Failed to delete budget:', error)
      }
    }
  }

  const handleEdit = (budget: Budget) => {
    setEditingBudget(budget)
    setFormData({
      category_id: budget.category_id || '',
      total_amount: budget.total_amount.toString(),
      period: budget.period,
      period_count: '1', // Default to 1, will be calculated based on start and end date
      start_date: format(new Date(budget.start_date || ''), 'yyyy-MM-dd'),
      end_date: format(new Date(budget.end_date || ''), 'yyyy-MM-dd'),
      is_active: budget.is_active
    })
    setIsOpen(true)
  }

  const handleClose = () => {
    setIsOpen(false)
    setEditingBudget(null)
    setFormData({
      category_id: '',
      total_amount: '',
      period: 'monthly',
      period_count: '',
      start_date: format(startOfDay(new Date()), 'yyyy-MM-dd'),
      end_date: '',
      is_active: true
    })
  }

  const initializeComponent = async () => {
    setLoading(true);
    try {
      const categoriesData = await getCategories();
      if (categoriesData) setCategories(categoriesData);
    } catch (error) {
      console.error('Error initializing component:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    initializeComponent();
  }, []);

  if (loading) {
    return <div>Bezig met laden...</div>;
  }

  return (
    <div className="py-6 px-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">
          {showArchived ? 'Gearchiveerde Budgetten' : 'Actieve Budgetten'}
        </h1>
        <div className="flex items-center space-x-4">
          <Button
            onClick={() => setShowArchived(!showArchived)}
            className="bg-[var(--color-1)] hover:bg-[var(--color-2)] text-white"
          >
            <Archive className="h-4 w-4 mr-2" />
            <span>{showArchived ? 'Toon Actieve' : 'Toon Gearchiveerde'}</span>
          </Button>
          {!showArchived && (
            <Button 
              onClick={() => setIsOpen(true)} 
              className="bg-[var(--color-1)] hover:bg-[var(--color-2)] text-white"
            >
              <Plus className="mr-2 h-4 w-4" />
              Nieuw Budget
            </Button>
          )}
        </div>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingBudget ? 'Budget Bewerken' : 'Nieuw Budget'}
            </DialogTitle>
            <DialogDescription>
              Vul de gegevens in voor het {editingBudget ? 'bewerken' : 'aanmaken'} van een budget
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2.5">
                <Label className="text-base font-medium text-gray-900">Categorie</Label>
                <Select
                  value={formData.category_id}
                  onValueChange={(value: string) => setFormData({ ...formData, category_id: value })}
                >
                  <SelectTrigger className="h-12 bg-white border-gray-300 rounded-lg">
                    <SelectValue placeholder="Selecteer een categorie" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2.5">
                <Label className="text-base font-medium text-gray-900">Bedrag</Label>
                <Input
                  type="number"
                  value={formData.total_amount}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setFormData({ ...formData, total_amount: e.target.value });
                  }}
                  required
                  className="h-12 bg-white border-gray-300 rounded-lg"
                />
              </div>

              <div className="space-y-2.5">
                <Label className="text-base font-medium text-gray-900">Periode</Label>
                <Select
                  value={formData.period}
                  onValueChange={(value: 'weekly' | 'monthly' | 'yearly') =>
                    setFormData({ ...formData, period: value })
                  }
                >
                  <SelectTrigger className="h-12 bg-white border-gray-300 rounded-lg">
                    <SelectValue placeholder="Kies een periode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="weekly">Wekelijks</SelectItem>
                    <SelectItem value="monthly">Maandelijks</SelectItem>
                    <SelectItem value="yearly">Jaarlijks</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2.5">
                <Label className="text-base font-medium text-gray-900">Aantal Periodes</Label>
                <Input
                  type="number"
                  min="1"
                  value={formData.period_count}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setFormData({ ...formData, period_count: e.target.value });
                  }}
                  required
                  className="h-12 bg-white border-gray-300 rounded-lg"
                />
              </div>

              <div className="space-y-2.5">
                <Label className="text-base font-medium text-gray-900">Startdatum</Label>
                <Input
                  type="date"
                  value={formData.start_date}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, start_date: e.target.value })}
                  required
                  className="h-12 bg-white border-gray-300 rounded-lg"
                />
              </div>

              <div className="space-y-2.5">
                <Label className="text-base font-medium text-gray-900">Einddatum</Label>
                <Input
                  type="date"
                  value={formData.end_date}
                  disabled
                  className="h-12 bg-white border-gray-300 rounded-lg bg-gray-50"
                />
              </div>

              <div className="space-y-2.5">
                <Label className="text-base font-medium text-gray-900">Status</Label>
                <Select
                  value={formData.is_active.toString()}
                  onValueChange={(value: string) => setFormData({ ...formData, is_active: value === 'true' })}
                >
                  <SelectTrigger className="h-12 bg-white border-gray-300 rounded-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Actief</SelectItem>
                    <SelectItem value="false">Inactief</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                onClick={handleClose}
                className="h-12 px-8 rounded-lg border border-gray-300 text-gray-900 bg-white hover:bg-gray-50"
                variant="outline"
              >
                Annuleren
              </Button>
              <Button 
                type="submit" 
                className="h-12 px-8 rounded-lg bg-black text-white hover:bg-gray-900"
              >
                {editingBudget ? 'Opslaan' : 'Aanmaken'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        {paginatedBudgets.map((budget) => {
          const remainingDays = getRemainingDays(budget.end_date)
          const isExpired = new Date(budget.end_date || '').getTime() < new Date().getTime()
          const besteed = (budget.total_amount || 0) - (budget.remaining_amount || 0);
          const progress = Math.min(100, Math.max(0, (besteed / (budget.total_amount || 1)) * 100));
          
          return (
            <Card key={budget.id} className="bg-white shadow-md hover:shadow-lg transition-shadow">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg font-semibold text-gray-900">
                      {budget.category?.name || 'Geen categorie'}
                    </CardTitle>
                    <CardDescription className="text-gray-600">
                      {budget.period === 'weekly' ? 'Wekelijks' : 
                       budget.period === 'monthly' ? 'Maandelijks' : 
                       'Jaarlijks'} budget
                    </CardDescription>
                  </div>
                  {!showArchived && (
                    <div className="flex space-x-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(budget)}
                        className="text-gray-600 hover:text-gray-900"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(budget.id)}
                        className="text-gray-600 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-900 font-medium">Budget: €{(budget.total_amount || 0).toFixed(2)}</span>
                      <span className={`text-sm font-medium ${isExpired ? 'text-red-600' : budget.is_active ? 'text-green-600' : 'text-red-600'}`}>
                        {isExpired ? 'Verlopen' : budget.is_active ? 'Actief' : 'Inactief'}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-900">Resterend: €{(budget.remaining_amount || 0).toFixed(2)}</span>
                      <span className="text-gray-600">Besteed: €{besteed.toFixed(2)}</span>
                    </div>
                    <Progress 
                      value={progress} 
                      className={`h-2 bg-gray-200 ${
                        progress >= 66
                          ? '[&>div]:bg-red-500'
                          : progress >= 33
                            ? '[&>div]:bg-yellow-500'
                            : '[&>div]:bg-green-500'
                      }`}
                    />
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>Start: {format(new Date(budget.start_date || ''), 'dd MMMM yyyy', { locale: nl })}</p>
                    <p>Eind: {format(new Date(budget.end_date || ''), 'dd MMMM yyyy', { locale: nl })}</p>
                    {!isExpired && (
                      <p className="font-medium text-blue-600">
                        Nog {remainingDays} {remainingDays === 1 ? 'dag' : 'dagen'} te gaan
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {displayedBudgets.length > ITEMS_PER_PAGE && (
        <div className="flex justify-center mt-6">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  )
} 