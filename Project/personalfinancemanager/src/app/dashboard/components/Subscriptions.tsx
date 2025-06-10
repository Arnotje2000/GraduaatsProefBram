import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import { calculateMonthlySubscriptions } from '../utils/dashboardUtils'
import { Tables } from '@/types/database.types'

type Subscription = Tables<'subscriptions'>

interface SubscriptionsProps {
  subscriptions: Subscription[]
}

export default function Subscriptions({ subscriptions }: SubscriptionsProps) {
  const monthlyTotal = calculateMonthlySubscriptions(subscriptions)

  return (
    <Link href="/subscriptions" className="flex-1 min-h-0 cursor-pointer group" style={{ textDecoration: 'none' }}>
      <Card className="flex-1 flex flex-col min-h-0 hover:shadow-lg transition-shadow">
        <CardContent className="p-4 pb-0 flex-1 flex flex-col min-h-0">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Abonnementen</h2>
            <p className="text-sm font-medium text-gray-500">
              Totaal per maand: €{monthlyTotal.toLocaleString('nl-NL', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </p>
          </div>
          <div className="pt-0 overflow-y-auto flex-1 min-h-0">
            <div className="space-y-2">
              {subscriptions.length === 0 && (
                <p className="text-gray-400 text-sm">Geen abonnementen gevonden.</p>
              )}
              {subscriptions.map((subscription) => (
                <div key={subscription.id} className="flex justify-between items-center border-b pb-2">
                  <p className="font-medium w-1/3 truncate text-gray-500 text-sm">{subscription.name}</p>
                  <p className="text-gray-400 w-1/3 text-sm">
                    {subscription.frequency.charAt(0).toUpperCase() + subscription.frequency.slice(1)}
                  </p>
                  <p className="font-semibold w-1/3 text-right text-sm text-red-600">
                    €{subscription.amount.toLocaleString('nl-NL', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
} 