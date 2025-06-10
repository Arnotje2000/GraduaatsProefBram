import { Budget, Category } from '@/types/database.types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Pencil, Trash2 } from 'lucide-react'
import { format, differenceInDays } from 'date-fns'
import { nl } from 'date-fns/locale'

interface BudgetCardProps {
  budget: Budget & { category?: Category }
  onEdit: (budget: Budget) => void
  onDelete: (id: string) => void
  showActions?: boolean
}

export default function BudgetCard({ budget, onEdit, onDelete, showActions = true }: BudgetCardProps) {
  const remainingDays = differenceInDays(new Date(budget.end_date || ''), new Date())
  const isExpired = new Date(budget.end_date || '').getTime() < new Date().getTime()
  const besteed = (budget.total_amount || 0) - (budget.remaining_amount || 0)
  const progress = Math.min(100, Math.max(0, (besteed / (budget.total_amount || 1)) * 100))

  return (
    <Card className="bg-white shadow-md hover:shadow-lg transition-shadow">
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
          {showActions && (
            <div className="flex space-x-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onEdit(budget)}
                className="text-gray-600 hover:text-gray-900"
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(budget.id)}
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
} 