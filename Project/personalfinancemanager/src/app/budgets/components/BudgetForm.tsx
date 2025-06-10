import { useState, useEffect } from 'react'
import { Budget, Category } from '@/types/database.types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { format, startOfDay } from 'date-fns'

type BudgetFormData = {
  category_id: string
  total_amount: number
  period: 'weekly' | 'monthly' | 'yearly'
  period_count: number
  start_date: string
  end_date: string
  is_active: boolean
}

interface BudgetFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: BudgetFormData) => Promise<void>
  categories: Category[]
  editingBudget: Budget | null
}

export default function BudgetForm({ isOpen, onClose, onSubmit, categories, editingBudget }: BudgetFormProps) {
  const [formData, setFormData] = useState<BudgetFormData>({
    category_id: '',
    total_amount: 0,
    period: 'monthly',
    period_count: 1,
    start_date: format(startOfDay(new Date()), 'yyyy-MM-dd'),
    end_date: '',
    is_active: true
  })

  // Update end date when start date, period or period count changes
  useEffect(() => {
    if (!formData.start_date || !formData.period || !formData.period_count) return;

    const start = new Date(formData.start_date);
    let end = new Date(start);
    if (formData.period === 'weekly') {
      end.setDate(start.getDate() + 7 * (formData.period_count || 1));
    } else if (formData.period === 'monthly') {
      end.setMonth(start.getMonth() + (formData.period_count || 1));
    } else if (formData.period === 'yearly') {
      end.setFullYear(start.getFullYear() + (formData.period_count || 1));
    }
    const endDateString = end.toISOString().split('T')[0];
    setFormData((prev) => ({ ...prev, end_date: endDateString }));
  }, [formData.start_date, formData.period, formData.period_count]);

  // Set initial form data when editing
  useEffect(() => {
    if (editingBudget) {
      setFormData({
        category_id: editingBudget.category_id || '',
        total_amount: editingBudget.total_amount,
        period: editingBudget.period,
        period_count: 1,
        start_date: format(new Date(editingBudget.start_date || ''), 'yyyy-MM-dd'),
        end_date: format(new Date(editingBudget.end_date || ''), 'yyyy-MM-dd'),
        is_active: editingBudget.is_active
      })
    }
  }, [editingBudget])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSubmit(formData)
    setFormData({
      category_id: '',
      total_amount: 0,
      period: 'monthly',
      period_count: 1,
      start_date: format(startOfDay(new Date()), 'yyyy-MM-dd'),
      end_date: '',
      is_active: true
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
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
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, total_amount: parseFloat(e.target.value) })}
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
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, period_count: parseInt(e.target.value) })}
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
              onClick={onClose}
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
  )
} 