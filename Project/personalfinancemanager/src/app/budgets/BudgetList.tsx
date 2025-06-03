'use client'

import { useState, useEffect } from 'react'
import { Budget, Category } from '@/types/database.types'
import { createBudget, updateBudget, deleteBudget, getCategories, getBudgetsProgressData } from './action'
import { getTransactionsForUser } from '@/app/transactions/action'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Plus, Pencil, Trash2, Archive } from 'lucide-react'
import { format, differenceInDays } from 'date-fns'
import { nl } from 'date-fns/locale'
import Pagination from '@/components/pagination/pagination'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"

type BudgetFormData = {
  category_id: string
  amount: string
  period: 'monthly' | 'yearly'
  start_date: string
  end_date: string
  is_active: boolean
}

type BudgetProgress = {
  totalSpent: number
  progress: number
  budgetAmount: number
}

interface BudgetListProps {
  budgets: (Budget & { category?: Category })[]
}

const ITEMS_PER_PAGE = 6;

export default function BudgetList({ budgets: initialBudgets }: BudgetListProps) {
  const [budgets, setBudgets] = useState(initialBudgets)
  const [categories, setCategories] = useState<Category[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null)
  const [budgetProgress, setBudgetProgress] = useState<Record<string, BudgetProgress>>({})
  const [showArchived, setShowArchived] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [formData, setFormData] = useState<BudgetFormData>({
    category_id: '',
    amount: '',
    period: 'monthly',
    start_date: '',
    end_date: '',
    is_active: true
  })

  // Filter budgets based on expiry date
  const getFilteredBudgets = (budgetList: typeof initialBudgets) => {
    return budgetList.map(budget => ({
      ...budget,
      isExpired: new Date(budget.end_date) < new Date()
    }))
  }

  // Haal data op (categorieën, budgetten, progress)
  const loadData = async () => {
    try {
      // Load categories
      const categoriesData = await getCategories();
      setCategories(categoriesData);

      // Load all budget progress in one request
      const progressData = await getBudgetsProgressData(initialBudgets.map(b => b.id));
      if (progressData) {
        setBudgetProgress(progressData);
      }

      // Update UI state with expired status
      const processedBudgets = getFilteredBudgets(initialBudgets);
      setBudgets(processedBudgets);
    } catch (error) {
      // Handle error silently
    }
  };

  useEffect(() => {
    loadData();
  }, [initialBudgets]);

  const getRemainingDays = (endDate: string) => {
    const days = differenceInDays(new Date(endDate), new Date())
    return days >= 0 ? days : 0
  }

  // Filter budgets for display with pagination
  const displayedBudgets = budgets
    .filter(budget => {
      const isExpired = new Date(budget.end_date) < new Date()
      return showArchived ? isExpired : !isExpired
    })
    .sort((a, b) => {
      // Voor gearchiveerde budgetten, sorteer op einddatum (meest recent eerst)
      if (showArchived) {
        return new Date(b.end_date).getTime() - new Date(a.end_date).getTime()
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
    try {
      const budgetData = {
        ...formData,
        amount: parseFloat(formData.amount)
      }

      if (editingBudget) {
        const updatedBudget = await updateBudget(editingBudget.id, budgetData)
        setBudgets(budgets.map(b => b.id === updatedBudget.id ? updatedBudget : b))
      } else {
        // 1. Maak het budget aan
        const newBudget = await createBudget(budgetData)
        // 2. Haal alle transacties op
        const allTransactions = await getTransactionsForUser()
        // 3. Filter op categorie, periode en type 'Uitgave'
        const uitgaven = allTransactions.filter((t: any) =>
          t.category?.id === newBudget.category_id &&
          t.type?.name === 'Uitgave' &&
          new Date(t.date) >= new Date(newBudget.start_date) &&
          new Date(t.date) <= new Date(newBudget.end_date)
        )
        // 4. Tel het totaalbedrag van de uitgaven
        const totaalUitgaven = uitgaven.reduce((sum: number, t: any) => sum + Math.abs(t.amount), 0)
        // 5. Trek het bedrag af van het budget indien er uitgaven zijn
        if (totaalUitgaven > 0) {
          await updateBudget(newBudget.id, { amount: newBudget.amount - totaalUitgaven })
        }
        // 6. Herlaad data zodat alles up-to-date is
        await loadData()
      }
      setIsOpen(false)
      setEditingBudget(null)
      setFormData({
        category_id: '',
        amount: '',
        period: 'monthly',
        start_date: '',
        end_date: '',
        is_active: true
      })
    } catch (error) {
      console.error('Failed to save budget:', error)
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
      amount: budget.amount.toString(),
      period: budget.period,
      start_date: format(new Date(budget.start_date), 'yyyy-MM-dd'),
      end_date: format(new Date(budget.end_date), 'yyyy-MM-dd'),
      is_active: budget.is_active
    })
    setIsOpen(true)
  }

  const handleClose = () => {
    setIsOpen(false)
    setEditingBudget(null)
    setFormData({
      category_id: '',
      amount: '',
      period: 'monthly',
      start_date: '',
      end_date: '',
      is_active: true
    })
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
                  value={formData.amount}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, amount: e.target.value })}
                  required
                  className="h-12 bg-white border-gray-300 rounded-lg"
                />
              </div>

              <div className="space-y-2.5">
                <Label className="text-base font-medium text-gray-900">Periode</Label>
                <Select
                  value={formData.period}
                  onValueChange={(value: 'monthly' | 'yearly') => setFormData({ ...formData, period: value })}
                >
                  <SelectTrigger className="h-12 bg-white border-gray-300 rounded-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Maandelijks</SelectItem>
                    <SelectItem value="yearly">Jaarlijks</SelectItem>
                  </SelectContent>
                </Select>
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
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, end_date: e.target.value })}
                  required
                  className="h-12 bg-white border-gray-300 rounded-lg"
                />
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
          const isExpired = new Date(budget.end_date) < new Date()
          const besteed = (budget.total_amount ?? budget.amount) - (budget.remaining_amount ?? budget.amount);
          const progress = Math.min(100, Math.max(0, (besteed / (budget.total_amount ?? budget.amount)) * 100));
          
          return (
            <Card key={budget.id} className="bg-white shadow-md hover:shadow-lg transition-shadow">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg font-semibold text-gray-900">
                      {budget.category?.name || 'Geen categorie'}
                    </CardTitle>
                    <CardDescription className="text-gray-600">
                      {budget.period === 'monthly' ? 'Maandelijks' : 'Jaarlijks'} budget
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
                      <span className="text-gray-900 font-medium">Budget: €{(budget.total_amount ?? budget.amount).toFixed(2)}</span>
                      <span className={`text-sm font-medium ${isExpired ? 'text-red-600' : budget.is_active ? 'text-green-600' : 'text-red-600'}`}>
                        {isExpired ? 'Verlopen' : budget.is_active ? 'Actief' : 'Inactief'}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-900">Resterend: €{(budget.remaining_amount ?? budget.amount).toFixed(2)}</span>
                      <span className="text-gray-600">Besteed: €{((budget.total_amount ?? budget.amount) - (budget.remaining_amount ?? budget.amount)).toFixed(2)}</span>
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
                    <p>Start: {format(new Date(budget.start_date), 'dd MMMM yyyy', { locale: nl })}</p>
                    <p>Eind: {format(new Date(budget.end_date), 'dd MMMM yyyy', { locale: nl })}</p>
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