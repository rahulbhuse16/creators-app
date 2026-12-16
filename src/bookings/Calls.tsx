import { useToast } from '../shared/Toast'
import { Metrics } from './Metrics'
import { Room } from './Room'
import { useState } from 'react'
import {
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  Clock3,
  CornerDownRight,
  Ellipsis,
  Phone,
  Settings2,
  Sparkles,
  Video,
} from 'lucide-react'
import { Modal, Avatar } from '../shared/ui'
import { dateLabel, medium, price, timeRange, type Booking } from './model'
import { Details, Decline } from './CallDialogs'
type Panel = 'details' | 'decline' | 'cancel' | 'room' | 'brands' | 'past' | 'clock' | 'all'
const clock = ['In 2h 15m', 'In 10 min', 'Started 2 min ago']
export function Calls({
  calls,
  setCalls,
  manage,
}: {
  calls: Booking[]
  setCalls: (next: Booking[]) => void
  manage: () => void
}) {
  const [panel, setPanel] = useState<Panel | null>(null),
    [selected, select] = useState(''),
    [menu, setMenu] = useState(''),
    [stage, setStage] = useState(0)
  const notify = useToast()
  const requests = calls.filter((c) => c.status === 'request')
  const upcoming = calls
    .filter((c) => c.status === 'upcoming')
    .sort((a, b) => a.date.localeCompare(b.date))
  const past = calls.filter((c) => !['upcoming', 'request'].includes(c.status))
  const next = upcoming[0],
    current = calls.find((c) => c.name === selected)
  function open(p: Panel, c?: Booking) {
    select(c?.name || '')
    setPanel(p)
    setMenu('')
  }
  function close() {
    setPanel(null)
  }
  function decide(call: Booking, status: Booking['status'], reply?: string, sendLink?: boolean) {
    setCalls(
      calls.map((c) =>
        c === call
          ? { ...c, status, accepted: status === 'upcoming' || c.accepted, reply, sendLink }
          : c,
      ),
    )
    if (status === 'declined') {
      notify({
        message: 'Request declined · ' + call.name.split(' ')[0] + ' is refunded ' + price(call),
        undo: () => setCalls(calls),
      })
    } else {
      notify({
        message:
          status === 'upcoming'
            ? call.name + ' added to Upcoming'
            : status === 'completed'
              ? 'Call ended'
              : call.name + ' · ' + price(call) + ' refunded',
      })
    }
    if (call === next || status === 'upcoming') setStage(0)
    close()
  }
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1>Bookings</h1>
          <p className="subtitle">
            Manage 1:1 call requests from fans and brands, and your upcoming calls.
          </p>
        </div>
        <button className="secondary gap-2" onClick={manage}>
          <Settings2 size={16} />
          Manage availability &amp; Pricing
        </button>
      </div>
      <Metrics calls={calls} />
      <div className="grid items-start gap-6 xl:grid-cols-[2.15fr_1fr]">
        <div className="min-w-0">
          <button className="mb-5 ml-auto flex items-center gap-1" onClick={() => open('past')}>
            Past calls <ChevronRight size={14} />
          </button>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="eyebrow">Needs your response　{requests.length}</span>
            <span className="text-xs text-muted">
              Unanswered requests expire after 48h, or 2h before the call
            </span>
          </div>
          {!requests.length && (
            <p className="panel p-6 text-muted">You’re all caught up. No pending requests.</p>
          )}
          {requests.map((c) => (
            <article className="panel mb-3 space-y-3 p-5" key={c.name}>
              <div className="flex items-start justify-between gap-1">
                <div className="flex gap-2">
                  <Avatar name={c.name} />
                  <div>
                    <div className="flex flex-wrap items-center gap-x-4">
                      <b className="text-base">{c.name}</b>
                      <span className="text-xs text-muted">
                        {c.video ? <Video size={14} /> : <Phone size={14} />} {medium(c)}
                      </span>
                    </div>
                    <p className="text-xs text-muted sm:text-sm">
                      @{c.handle} · {c.video ? 'First-time booking' : 'Booked 2 calls before'}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <b className="text-base">{price(c)}</b>
                  <p className="mt-1 rounded-full bg-orange-50 px-2 py-1 text-[11px] text-amber-700">
                    <Clock3 size={11} /> Respond in {c.video ? '22h' : '40h'}
                  </p>
                </div>
              </div>
              <p>
                <CalendarDays size={15} />　{dateLabel(c.date)} · {timeRange(c)}
              </p>
              {c.video && (
                <small className="inline-block rounded-md bg-surface p-1.5">
                  <CornerDownRight size={13} /> 1 other request for this time · the first one you
                  accept gets the slot
                </small>
              )}
              <div className="flex items-center gap-2">
                <button className="mr-auto text-[13px]" onClick={() => open('details', c)}>
                  View details <ChevronRight size={13} />
                </button>
                <button className="secondary px-3 py-2" onClick={() => open('decline', c)}>
                  Decline
                </button>
                <button className="primary px-3 py-2" onClick={() => decide(c, 'upcoming')}>
                  Accept
                </button>
              </div>
            </article>
          ))}
          <p className="eyebrow mt-8 mb-3">Upcoming　{upcoming.length}</p>
          <div className="panel divide-y">
            {upcoming.map((c) => (
              <div key={c.name} className="relative flex flex-wrap items-center gap-3 p-4 sm:p-5">
                <div
                  className={
                    'grid size-13 place-content-center rounded-xl text-center ' +
                    (c === next ? 'bg-ink text-white' : 'bg-surface')
                  }
                >
                  <small>
                    {c.date === '2026-10-05'
                      ? 'TODAY'
                      : dateLabel(c.date).slice(0, 3).toUpperCase()}
                  </small>
                  <b className="text-lg">{+c.date.slice(-2)}</b>
                </div>
                <button
                  className="flex items-center gap-2 text-left"
                  onClick={() => open('details', c)}
                >
                  <Avatar name={c.name} />
                  <div>
                    <b>{c.name}</b>
                    <p className="text-xs text-muted">
                      {timeRange(c)} · {medium(c)} · {price(c)}
                    </p>
                  </div>
                </button>
                <div className="ml-auto flex items-center gap-3">
                  {c === next && stage === 2 && (
                    <span className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full bg-[#ffebea] px-2.5 text-xs font-medium text-[#f33838]">
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                      Live
                    </span>
                  )}
                  {c !== next ? (
                    <button className="secondary py-2" onClick={() => open('details', c)}>
                      Details
                    </button>
                  ) : stage ? (
                    <button
                      className={stage === 2 ? 'danger' : 'primary'}
                      onClick={() => open('room', c)}
                    >
                      <Video size={14} /> Join now
                    </button>
                  ) : (
                    <button
                      className="font-geist font-medium text-xs leading-none tracking-normal text-[#2E9260]  bg-[#EAFAF0] p-2 rounded-full"
                      onClick={() => open('clock')}
                    >
                      <Clock3 size={14} /> Starts in 2h 15m
                    </button>
                  )}
                  <button
                    className="p-2"
                    aria-label={'More for ' + c.name}
                    onClick={() => setMenu(menu === c.name ? '' : c.name)}
                  >
                    <Ellipsis size={16} />
                  </button>
                </div>
                {menu === c.name && (
                  <>
                    <button
                      className="fixed inset-0 z-10"
                      aria-label="Close menu"
                      onClick={() => setMenu('')}
                    />
                    <div className="panel absolute right-4 bottom-12 z-20 grid gap-3 p-4 text-left shadow-lg">
                      <button onClick={() => open('details', c)}>View details</button>
                      {c === next && <button onClick={() => open('clock')}>Demo call time</button>}
                      <button className="text-red-600" onClick={() => open('cancel', c)}>
                        Cancel call
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
            {!next && <p className="p-6 text-muted">No upcoming calls.</p>}
          </div>
          {next && (
            <button
              className="mx-auto mt-10 block rounded-lg bg-[#d94949] px-5 py-3 text-white"
              onClick={() => open('all')}
            >
              Cancel all upcoming calls
            </button>
          )}
        </div>
        <div className="space-y-4">
          {next && (
            <div className="space-y-4 rounded-2xl bg-ink p-5 text-white">
              <div className="flex items-center justify-between text-xs">
                <span className="rounded-full bg-white/10 px-2 py-1">
                  {stage === 2 ? 'Live now' : 'Next call'}
                </span>
                <button title="Demo call time" onClick={() => open('clock')}>
                  {clock[stage]}
                </button>
              </div>
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-white/10">
                  {next.name[0]}
                </span>
                <div>
                  <b className="text-base">{next.name}</b>
                  <p className="text-xs text-zinc-300">
                    {next.date === '2026-10-05' ? 'Today' : dateLabel(next.date)} · {next.start} ·{' '}
                    {medium(next)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => open(stage ? 'room' : 'clock', next)}
                className={
                  'w-full rounded-lg p-2 font-medium ' +
                  (stage === 2 ? 'bg-red-500' : stage ? 'bg-white text-ink' : 'bg-white/10')
                }
              >
                {stage
                  ? 'Join now'
                  : next.start === '4:00 PM'
                    ? 'Opens at 3:50 PM'
                    : 'Opens 10 minutes before'}
              </button>
              <p className="text-xs text-zinc-400">
                {stage === 2
                  ? next.name.split(' ')[0] + ' is waiting for you.'
                  : 'You can join 10 minutes before the call.'}
              </p>
            </div>
          )}
          <button
            className="panel flex w-full items-center gap-3 p-4 text-left text-xs"
            onClick={() => open('brands')}
          >
            <Sparkles size={16} />
            <span className="flex-1">Your AI agent spoke with 2 brands — Zomato and Lenskart</span>
            View all <ChevronRight size={13} />
          </button>
        </div>
      </div>
      {panel === 'details' && current && (
        <Details
          call={current}
          close={close}
          accept={() => decide(current, 'upcoming')}
          decline={() => open('decline', current)}
        />
      )}
      {panel === 'decline' && current && (
        <Decline
          call={current}
          close={close}
          submit={(reply, link) => decide(current, 'declined', reply, link)}
        />
      )}
      {(panel === 'cancel' || panel === 'all') && (
        <Modal label="Cancel calls" onClose={close}>
          <h2>
            {current ? 'Cancel your call with ' + current.name + '?' : 'Cancel all upcoming calls?'}
          </h2>
          <p>
            {current ? price(current) : upcoming.length + ' bookings'} will be refunded in this
            demo.
          </p>
          <button
            className="danger"
            onClick={() => {
              if (current) decide(current, 'canceled')
              else {
                setCalls(
                  calls.map((c) => (c.status === 'upcoming' ? { ...c, status: 'canceled' } : c)),
                )
                close()
                setStage(0)
              }
            }}
          >
            Confirm cancellation
          </button>
          <button onClick={close}>Keep bookings</button>
        </Modal>
      )}
      {panel === 'past' && (
        <Modal label="Past calls" onClose={close}>
          <h2>Past calls</h2>
          {!past.length && <p>No past calls yet.</p>}
          {past.map((c) => (
            <button
              key={c.name}
              className="secondary justify-between"
              onClick={() => open('details', c)}
            >
              {c.name}
              <span>
                {c.status} · {price(c)}
              </span>
              <ArrowUpRight size={16} />
            </button>
          ))}
        </Modal>
      )}
      {panel === 'brands' && (
        <Modal label="Brands" onClose={close}>
          <h2>Brand conversations</h2>
          {['Zomato', 'Lenskart'].map((n) => (
            <div className="panel p-5" key={n}>
              <b>{n}</b>
              <p>AI conversation completed · Awaiting collaboration brief</p>
            </div>
          ))}
        </Modal>
      )}
      {panel === 'clock' && (
        <Modal label="Demo call time" onClose={close}>
          <h2>Demo call time</h2>
          <p>Choose a time to preview the join window for {next.name}.</p>
          {clock.map((label, i) => (
            <button
              key={label}
              className={i === stage ? 'primary' : 'secondary'}
              onClick={() => {
                setStage(i)
                close()
              }}
            >
              {label}
            </button>
          ))}
        </Modal>
      )}
      {panel === 'room' && current && (
        <Room call={current} close={close} end={() => decide(current, 'completed')} />
      )}
    </>
  )
}
