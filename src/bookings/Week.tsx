import { useState } from 'react'
import { Check, Plus, Shield, X } from 'lucide-react'
import { days, time, hoursText, type Slot } from './model'
type Edit = Slot & { day: number; index: number }
export function Week({ hours, change }: { hours: Slot[][]; change: (next: Slot[][]) => void }) {
  const [edit, setEdit] = useState<Edit | null>(null)
  const [copy, setCopy] = useState<number | null>(null)
  const [targets, setTargets] = useState<number[]>([])
  function update(day: number, slots: Slot[]) {
    change(hours.map((existing, i) => (i === day ? slots : existing)))
    setEdit(null)
  }
  function available(day: number, index: number, start: number, end: number) {
    return start < end && !hours[day].some((s, i) => i !== index && s.start < end && start < s.end)
  }
  function add(day: number) {
    const slots = hours[day],
      last = slots.at(-1)?.end ?? 9
    const start = Array.from({ length: 48 }, (_, i) => (last + 1 + i * 0.5) % 24).find((t) =>
      available(day, -1, t, t + 0.5),
    )
    if (start === undefined) return
    const end = Math.min(start + 2, 24, slots.find((s) => s.start > start)?.start ?? 24)
    setEdit({ day, index: slots.length, start, end })
    setCopy(null)
  }
  function editor(value: Edit) {
    const { day, index, start, end } = value
    const valid = available(day, index, start, end)
    return (
      <div className="flex flex-wrap items-center gap-1 rounded-lg bg-stone p-1">
        {(['start', 'end'] as const).map((k) => (
          <select
            key={k}
            aria-label={k + ' time'}
            className="rounded-md border bg-white p-1.5 text-xs"
            value={value[k]}
            onChange={(e) => setEdit({ ...value, [k]: +e.target.value })}
          >
            {Array.from({ length: 48 }, (_, i) => (i + (k === 'end' ? 1 : 0)) / 2).map((t) => (
              <option
                key={t}
                value={t}
                disabled={
                  k === 'end'
                    ? !available(day, index, start, t)
                    : !available(day, index, t, t + 0.5)
                }
              >
                {time(t)}
              </option>
            ))}
          </select>
        ))}
        <button
          aria-label="Apply hours"
          disabled={!valid}
          className="rounded-lg bg-ink p-1.5 text-white disabled:opacity-40"
          onClick={() =>
            update(
              day,
              [...hours[day].filter((_, i) => i !== index), { start, end }].sort(
                (a, b) => a.start - b.start,
              ),
            )
          }
        >
          <Check size={15} />
        </button>
        <button aria-label="Cancel editing" onClick={() => setEdit(null)}>
          <X size={16} />
        </button>
        {index < hours[day].length && (
          <button
            className="px-2 text-xs text-red-600"
            onClick={() =>
              update(
                day,
                hours[day].filter((_, i) => i !== index),
              )
            }
          >
            Remove
          </button>
        )}
        {!valid && (
          <p className="text-xs text-red-600">
            Select an end time after the start without overlapping other hours.
          </p>
        )}
      </div>
    )
  }
  return (
    <section className="panel p-5 xl:p-6">
      <h3>Weekly hours</h3>
      <p className="mt-1 mb-5 text-muted">
        Set when you’re free. Fans and brands book from these hours — you approve every request.
        Brand calls follow your AI agent’s hours while it’s on.
      </p>
      <div className="divide-y">
        {days.map((day, d) => {
          const slots = hours[d]
          return (
            <div key={day} className="relative flex min-h-[57px] flex-wrap items-center gap-2 py-2">
              <label className="flex w-35 items-center gap-3 font-semibold">
                <input
                  type="checkbox"
                  checked={!!slots.length}
                  onChange={() => update(d, slots.length ? [] : [{ start: 10, end: 18 }])}
                />
                {day}
              </label>
              <div className="order-last flex w-full flex-wrap items-center gap-2 sm:order-none sm:w-auto sm:flex-1">
                {!slots.length ? (
                  <span className="text-muted">Unavailable</span>
                ) : (
                  slots.map((s, i) =>
                    edit?.day === d && edit.index === i ? (
                      <div key={i}>{editor(edit)}</div>
                    ) : (
                      <button
                        key={i}
                        onClick={() => {
                          setEdit({ ...s, index: i, day: d })
                          setCopy(null)
                        }}
                        className="secondary px-3 py-2 text-[13px]"
                      >
                        {hoursText(s)}
                      </button>
                    ),
                  )
                )}
                {edit?.day === d && edit.index === slots.length
                  ? editor(edit)
                  : slots.length > 0 && (
                      <button
                        className="secondary size-8 p-0"
                        aria-label={'Add hours on ' + day}
                        onClick={() => add(d)}
                      >
                        <Plus size={15} />
                      </button>
                    )}
              </div>
              <button
                className="ml-auto p-1 text-xs text-muted disabled:opacity-40"
                disabled={!slots.length}
                onClick={() => {
                  setCopy(copy === d ? null : d)
                  setTargets([0, 1, 2, 3, 4].filter((x) => x !== d))
                  setEdit(null)
                }}
              >
                Copy
              </button>
              {copy === d && (
                <>
                  <button
                    aria-label="Close copy"
                    className="fixed inset-0 z-10"
                    onClick={() => setCopy(null)}
                  />
                  <div
                    className={
                      'panel absolute right-0 z-20 w-72 max-w-full space-y-2 p-4 shadow-xl ' +
                      (d < 3 ? 'top-full' : 'bottom-full')
                    }
                  >
                    <b>Copy {day}’s hours to</b>
                    <p className="text-xs text-muted">{slots.map(hoursText).join(', ')}</p>
                    {days.map(
                      (n, i) =>
                        i !== d && (
                          <label key={i} className="flex items-center gap-2 py-1">
                            <input
                              type="checkbox"
                              checked={targets.includes(i)}
                              onChange={(e) =>
                                setTargets(
                                  e.target.checked
                                    ? [...targets, i]
                                    : targets.filter((t) => t !== i),
                                )
                              }
                            />
                            {n}
                            <small className="ml-auto text-muted">
                              {!hours[i].length
                                ? 'Turns it on'
                                : JSON.stringify(slots) === JSON.stringify(hours[i])
                                  ? 'Already matches'
                                  : ''}
                            </small>
                          </label>
                        ),
                    )}
                    <p className="text-xs text-muted">Replaces the hours on the days you pick.</p>
                    <div className="flex justify-end gap-3">
                      <button onClick={() => setCopy(null)}>Cancel</button>
                      <button
                        disabled={!targets.length}
                        className="primary text-xs"
                        onClick={() => {
                          change(hours.map((s, i) => (targets.includes(i) ? slots : s)))
                          setCopy(null)
                        }}
                      >
                        Copy to {targets.length} {targets.length === 1 ? 'day' : 'days'}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>
      <div className="mt-3 flex gap-2 rounded-lg bg-stone p-3 text-xs leading-relaxed">
        <Shield size={16} className="shrink-0" /> Changes to your hours only apply to new bookings —
        calls already booked won’t change. Every request needs your approval, and unanswered
        requests expire after 48h or 2h before the call.
      </div>
    </section>
  )
}
