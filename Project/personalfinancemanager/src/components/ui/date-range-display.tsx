import { format } from 'date-fns'
import { nl } from 'date-fns/locale'

interface DateRangeProps {
  startDate: string
  endDate: string
}

export const DateRangeDisplay: React.FC<DateRangeProps> = ({ startDate, endDate }) => {
  return (
    <div className="flex items-center gap-2 border px-4 py-2 rounded-full shadow-md">
      <span className="text-gray-700 font-medium">
        {format(new Date(startDate), 'dd MMM yyyy', { locale: nl })} - {format(new Date(endDate), 'dd MMM yyyy', { locale: nl })}
      </span>
    </div>
  )
} 