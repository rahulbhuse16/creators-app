import { CalendarDays, TrendingUp } from 'lucide-react'
import type { Booking } from './model'
export function Metrics({ calls }: { calls: Booking[] }) {
  return (
    <div className="my-7 grid grid-cols-2 gap-3 border-b pb-6 md:grid-cols-4 xl:gap-6">
      {['Total live streams', 'Total video calls', 'Total audio calls', 'Total bookings'].map(
        (label, i) => (
          <div key={label} className="rounded-lg border p-2.5">
            <div className="bg-[#f6f5f5] p-2">
              <p className="text-muted">
                <CalendarDays
                  className="mr-1 rounded bg-purple-100 p-0.5 text-purple-900"
                  size={18}
                />
                {label}
              </p>
              <b className="ml-5 text-xl">
                {(1000 + (i === 3 ? calls.filter((c) => c.accepted).length : 0)).toLocaleString(
                  'en-US',
                )}
              </b>
            </div>
            <div className="mt-4 mb-1 text-xs text-muted sm:text-sm">
              <span className="text-green-700">
                <TrendingUp size={15} /> +12
              </span>{' '}
              from last week
            </div>
          </div>
        ),
      )}
    </div>
  )
}
