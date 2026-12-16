import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowUpRight, CalendarDays, Globe, Link2, Tag, X } from 'lucide-react'
import type { Creator } from '../shared/store'
import { Modal } from '../shared/ui'
import { defaults, days, hoursText, type Booking, type Settings } from './model'
import { Week } from './Week'
import { Calendar } from './Calendar'
interface Props {
  creator: Creator
  initial: Settings
  save: (s: Settings, exit: boolean) => void
  first: boolean
  back: () => void
  leave: number
  calls: Booking[]
}
type Tab = 'Availability' | 'Pricing'
const rules = [
  { label: 'Break between calls', values: [0, 5, 10, 15, 30, 60], unit: 'min' },
  { label: 'Notice before a booking', values: [1, 2, 4, 12, 24, 48], unit: 'hours' },
  { label: 'Book up to', values: [7, 14, 30, 60, 90], unit: 'days ahead' },
]
export function Availability({ creator, initial, save, first, back, leave, calls }: Props) {
  const [draft, setDraft] = useState(initial),
    [tab, setTab] = useState<Tab>('Availability'),
    [pending, setPending] = useState<Tab | 'back' | null>(null)
  const [calendar, setCalendar] = useState(false),
    [preview, setPreview] = useState(false),
    [saving, setSaving] = useState(false),
    [toast, setToast] = useState('')
  const last = useRef(leave)
  const dirty = JSON.stringify(initial) !== JSON.stringify(draft)
  const link = 'creator.link/' + creator.username
  const valid = draft.rates.every((r) => Number.isInteger(r) && r > 0 && r <= 100000)
  function navigate(to: Tab | 'back') {
    if (to === tab || saving) return
    if (dirty) setPending(to)
    else if (to === 'back') back()
    else setTab(to)
  }
  useEffect(() => {
    if (leave !== last.current) {
      last.current = leave
      navigate('back')
    }
  }, [leave])
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 2500)
    return () => clearTimeout(id)
  }, [toast])
  useEffect(() => {
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault()
    }
    if (dirty) window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  async function commit(to: Tab | 'back' | null = null) {
    setSaving(true)
    setPending(null)
    await new Promise((resolve) => setTimeout(resolve, 450))
    save(draft, to === 'back' || (!to && first))
    setSaving(false)
    setToast('Changes saved')
    if (to && to !== 'back') setTab(to)
  }
  const patch = (part: Partial<Settings>) => setDraft({ ...draft, ...part })
  return (
    <>
      <button className="mb-6 flex items-center gap-1 text-muted" onClick={() => navigate('back')}>
        <ArrowLeft size={16} />
        Bookings
      </button>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1>Availability{tab === 'Pricing' ? ' & pricing' : ''}</h1>
          <p className="subtitle">Set when people can book you, and what your calls cost.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <label className="secondary gap-2">
            <Globe size={15} />
            <select
              aria-label="Time zone"
              value={draft.zone}
              onChange={(e) => patch({ zone: e.target.value })}
            >
              {[
                defaults.zone,
                'America/New_York',
                'Europe/London',
                'Asia/Dubai',
                'Asia/Singapore',
                'UTC',
              ].map((z) => (
                <option key={z}>{z}</option>
              ))}
            </select>
          </label>
          <button
            className="primary"
            disabled={saving || (!dirty && !first) || !valid}
            onClick={() => commit()}
          >
            {saving ? 'Saving…' : 'Save ' + tab.toLowerCase()}
          </button>
        </div>
      </div>
      <div className="my-3 inline-flex gap-1 rounded-xl border p-1">
        {(['Availability', 'Pricing'] as const).map((t) => (
          <button
            key={t}
            onClick={() => navigate(t)}
            className={(tab === t ? 'primary' : 'secondary border-transparent') + ' gap-2 py-1.5'}
          >
            {t === 'Availability' ? <CalendarDays size={15} /> : <Tag size={15} />}
            {t}
          </button>
        ))}
      </div>
      {tab === 'Availability' ? (
        <div className="grid items-start gap-6 xl:grid-cols-[2fr_1fr]">
          <Week hours={draft.hours} change={(hours) => patch({ hours })} />
          <div className="space-y-4">
            <section className="panel space-y-3 p-5">
              <h3>Unavailable days</h3>
              <p className="text-[13px] text-muted">
                No one can book you on these days. If your AI agent is on, it still takes brand
                calls.
              </p>
              {draft.blocks.map((b) => (
                <div key={b.start} className="flex items-center gap-3 rounded-lg bg-stone p-3">
                  <div className="text-center font-semibold">
                    <small className="block uppercase">
                      {new Date(b.start + 'T12:00:00').toLocaleDateString('en', { month: 'short' })}
                    </small>
                    {+b.start.slice(-2)}
                    {b.start !== b.end &&
                      '–' + (b.end.slice(0, 7) === b.start.slice(0, 7) ? +b.end.slice(-2) : b.end)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <b className="block truncate">{b.note || 'Unavailable'}</b>
                    <span className="text-xs text-muted">Unavailable all day</span>
                  </div>
                  <button
                    aria-label={'Remove ' + b.note}
                    onClick={() => patch({ blocks: draft.blocks.filter((item) => item !== b) })}
                  >
                    <X size={15} />
                  </button>
                </div>
              ))}
              <button className="secondary w-full" onClick={() => setCalendar(true)}>
                Add unavailable days
              </button>
            </section>
            <section className="panel space-y-3 p-5">
              <h3>Booking rules</h3>
              <p className="text-[13px] text-muted">
                Recommended settings — most creators keep these.
              </p>
              {rules.map(({ label, values, unit }, i) => (
                <label
                  className="flex flex-wrap items-center justify-between gap-2 text-[13px] font-medium"
                  key={label}
                >
                  {label}
                  <select
                    className="rounded-lg bg-stone p-2"
                    value={draft.rules[i]}
                    onChange={(e) =>
                      patch({ rules: draft.rules.map((v, j) => (i === j ? +e.target.value : v)) })
                    }
                  >
                    {values.map((v) => (
                      <option key={v} value={v}>
                        {v} {unit}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <button
                className="text-xs font-medium"
                onClick={() => patch({ rules: defaults.rules })}
              >
                Reset to recommended
              </button>
            </section>
            <section className="panel space-y-2 p-4 text-xs">
              <h3>Barter collaborations</h3>
              <p className="text-muted">
                Whether brands can offer you a product exchange deal instead of a paid one — based
                on your Instagram follower count.
              </p>
              <b className="block">●　Available to you — under 10,000 Instagram followers</b>
            </section>
          </div>
        </div>
      ) : (
        <section className="panel max-w-2xl space-y-5 p-6">
          <h3>Call prices</h3>
          <p className="text-muted">
            Set the price for each 1:1 call. Existing requests keep their original price.
          </p>
          {['Video call · 30 min', 'Voice call · 15 min'].map((t, i) => (
            <label key={t} className="flex items-center justify-between gap-4">
              {t}
              <span>
                ₹{' '}
                <input
                  type="number"
                  className="field h-11 w-32"
                  min={1}
                  max={100000}
                  value={draft.rates[i] || ''}
                  onChange={(e) =>
                    patch({ rates: draft.rates.map((v, j) => (i === j ? +e.target.value : v)) })
                  }
                />
              </span>
            </label>
          ))}
          {!valid && (
            <p role="alert" className="text-red-600">
              Enter a whole amount from ₹1 to ₹100,000.
            </p>
          )}
        </section>
      )}
      <div className="fixed right-3 bottom-4 left-3 flex items-center gap-3 rounded-full border bg-white p-2 pl-5 shadow-lg sm:right-10 sm:left-auto">
        <Link2 size={16} />
        <span className="min-w-0 flex-1 truncate text-xs">
          <span className="block text-muted">Your booking page</span>
          <b>{link}</b>
        </span>
        <button
          className="px-3"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText('https://' + link)
              setToast('Demo link copied')
            } catch {
              setToast(link)
            }
          }}
        >
          Copy
        </button>
        <button className="primary gap-2 rounded-full" onClick={() => setPreview(true)}>
          <ArrowUpRight size={14} />
          Open
        </button>
      </div>
      {toast && (
        <p role="status" className="toast">
          {toast}
        </p>
      )}
      {calendar && (
        <Calendar
          blocks={draft.blocks}
          calls={calls}
          close={() => setCalendar(false)}
          add={(block) => {
            patch({ blocks: [...draft.blocks, block] })
            setCalendar(false)
          }}
        />
      )}
      {pending && (
        <Modal label="Save changes" onClose={() => setPending(null)}>
          <h2>Save changes to {tab.toLowerCase()}?</h2>
          <p>
            You changed your {tab === 'Availability' ? 'weekly hours' : 'call prices'}. If you leave
            now, these changes won’t be saved.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button
              className="secondary"
              onClick={() => {
                setDraft(initial)
                setPending(null)
                if (pending === 'back') back()
                else setTab(pending)
              }}
            >
              Discard
            </button>
            <button className="primary" disabled={!valid} onClick={() => commit(pending)}>
              Save and {pending === 'back' ? 'leave' : 'switch'}
            </button>
          </div>
          <button onClick={() => setPending(null)}>Keep editing</button>
        </Modal>
      )}
      {preview && (
        <Modal label="Your booking page" onClose={() => setPreview(false)}>
          <h2>{creator.first}’s booking page</h2>
          <p>
            Video · 30 min · ₹{draft.rates[0]}　Voice · 15 min · ₹{draft.rates[1]}
          </p>
          <p>{draft.zone}</p>
          {days.map((d, i) => (
            <div key={d} className="flex justify-between gap-3">
              <b>{d}</b>
              {draft.hours[i].map(hoursText).join(', ') || 'Unavailable'}
            </div>
          ))}
          <p>Demo preview · {link}</p>
        </Modal>
      )}
    </>
  )
}
