import { useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight, TriangleAlert } from 'lucide-react'
import { Modal } from '../shared/ui'
import { dateKey, dateLabel, type Block, type Booking } from './model'
export function Calendar({
  blocks,
  calls,
  close,
  add,
}: {
  blocks: Block[]
  calls: Booking[]
  close: () => void
  add: (b: Block) => void
}) {
  const [month, setMonth] = useState(new Date(2026, 9, 1))
  const [start, setStart] = useState(''),
    [end, setEnd] = useState(''),
    [note, setNote] = useState('')
  const last = end || start
  const count = start ? Math.round((Date.parse(last) - Date.parse(start)) / 86400000) + 1 : 0
  const matches = calls.filter((c) => c.status === 'upcoming' && c.date >= start && c.date <= last)
  const overlaps = blocks.some((b) => start <= b.end && last >= b.start)
  function offset(n: number) {
    return new Date(month.getFullYear(), month.getMonth() + n, 1)
  }
  return (
    <Modal label="Add unavailable days" onClose={close}>
      <div>
        <h2>Add unavailable days</h2>
        <p className="text-sm text-muted">
          Pick the days you’re not available. No one can book you on these days.
        </p>
      </div>
      <div className="rounded-xl border p-3">
        <div className="flex justify-between">
          <button
            aria-label="Previous month"
            disabled={dateKey(month) === '2026-10-01'}
            onClick={() => setMonth(offset(-1))}
          >
            <ChevronLeft size={18} />
          </button>
          <b>{month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</b>
          <button aria-label="Next month" onClick={() => setMonth(offset(1))}>
            <ChevronRight size={18} />
          </button>
        </div>
        <div className="mt-2 grid grid-cols-7 text-center">
          {daysShort.map((d) => (
            <span className="py-1 text-xs text-muted" key={d}>
              {d}
            </span>
          ))}
          {Array.from({ length: (month.getDay() + 6) % 7 }, (_, i) => (
            <span key={'blank' + i} />
          ))}
          {Array.from({ length: new Date(offset(1).getTime() - 1).getDate() }, (_, i) => {
            const key = dateKey(new Date(month.getFullYear(), month.getMonth(), i + 1))
            return (
              <button
                key={key}
                disabled={key < '2026-10-05' || blocks.some((b) => key >= b.start && key <= b.end)}
                className={
                  'rounded-md py-2 disabled:text-zinc-300 ' +
                  (key === start || key === end
                    ? 'bg-ink text-white'
                    : key > start && key < end
                      ? 'bg-surface'
                      : 'hover:bg-stone')
                }
                onClick={() => {
                  if (!start || end) {
                    setStart(key)
                    setEnd('')
                  } else {
                    setStart(key < start ? key : start)
                    setEnd(key > start ? key : start)
                  }
                }}
              >
                {i + 1}
              </button>
            )
          })}
        </div>
        {blocks.map((b) => (
          <p key={b.start} className="mt-2 text-xs text-muted">
            {dateLabel(b.start)} – {dateLabel(b.end)} already unavailable{' '}
            {b.note && '(' + b.note + ')'}
          </p>
        ))}
      </div>
      {start && (
        <div className="rounded-lg bg-stone p-3">
          <CalendarDays size={16} /> {dateLabel(start)} {count > 1 ? ' – ' + dateLabel(last) : ''} ·{' '}
          {count} day{count > 1 ? 's' : ''} unavailable
        </div>
      )}
      {overlaps && <p className="text-red-600">This range includes unavailable days.</p>}
      <label>
        Note for yourself (optional)
        <input
          className="field mt-2 h-11"
          maxLength={60}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Goa shoot"
        />
      </label>
      {matches.length > 0 && (
        <div className="space-y-1 rounded-lg bg-orange-50 p-4 text-amber-800">
          <b>
            <TriangleAlert size={15} /> {matches.length} booked calls fall on these days
          </b>
          {matches.map((c) => (
            <p key={c.name}>
              {c.name} · {dateLabel(c.date)} · {c.start}
            </p>
          ))}
          <p>These calls stay booked. If you can’t make one, cancel it from Upcoming.</p>
        </div>
      )}
      <div className="flex justify-end gap-2">
        <button className="secondary" onClick={close}>
          Cancel
        </button>
        <button
          className="primary"
          disabled={!start || overlaps}
          onClick={() => add({ start, end: last, note })}
        >
          Add unavailable days
        </button>
      </div>
    </Modal>
  )
}
const daysShort = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
