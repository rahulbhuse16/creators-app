import { useState } from 'react'
import { Calendar, Check, CreditCard, Lock, Phone, Video } from 'lucide-react'
import { Avatar, Modal } from '../shared/ui'
import { type Booking, dateLabel, medium, price, timeRange } from './model'
export function Details({
  call,
  close,
  accept,
  decline,
}: {
  call: Booking
  close: () => void
  accept: () => void
  decline: () => void
}) {
  const request = call.status === 'request'
  return (
    <Modal label="Call details" drawer onClose={close}>
      <div className="flex gap-3 border-b pb-5">
        <Avatar name={call.name} />
        <div>
          <h2>{call.name}</h2>
          <p className="text-muted">@{call.handle} · Fan since Aug 2026</p>
          <p className="mt-2 text-xs">
            {call.name === 'Priya Sharma' ? 'First-time booking' : 'Returning fan'}　
            <span className="rounded-full bg-orange-50 px-2 py-1 capitalize text-amber-700">
              {request ? 'Respond in ' + (call.video ? '22h' : '40h') : call.status}
            </span>
          </p>
        </div>
      </div>
      {(
        [
          [call.video ? Video : Phone, 'Call', medium(call), ''],
          [
            Calendar,
            'When',
            dateLabel(call.date) + ' · ' + timeRange(call) + ' IST',
            request && call.video
              ? '1 other request for this time — the first one you accept gets the slot.'
              : '',
          ],
          [
            CreditCard,
            'Payment',
            price(call) +
              (call.status === 'declined' || call.status === 'canceled' ? ' refunded' : ' paid'),
            request ? 'Held safely until you accept. Refunded automatically if you decline.' : '',
          ],
        ] as const
      ).map(([SymbolIcon, title, value, info]) => {
        return (
          <div key={String(title)} className="flex gap-4">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-surface">
              <SymbolIcon size={16} />
            </span>
            <div>
              <p className="text-sm text-muted">{String(title)}</p>
              <b>{String(value)}</b>
              <p className="mt-1 text-sm text-muted">{info}</p>
            </div>
          </div>
        )
      })}
      {call.message && (
        <div className="rounded-lg bg-stone p-4">
          <small>Message from {call.name.split(' ')[0]}</small>
          <p>“{call.message}”</p>
        </div>
      )}
      {call.status === 'declined' && call.reply && <p>{call.reply}</p>}
      {call.sendLink && (
        <p>
          <Check size={15} /> Booking link included in demo reply
        </p>
      )}
      <div className="mt-auto flex justify-end gap-2 border-t pt-5">
        {request ? (
          <>
            <button className="secondary border-red-400 text-red-600" onClick={decline}>
              Decline
            </button>
            <button className="primary" onClick={accept}>
              Accept
            </button>
          </>
        ) : (
          <button className="secondary" onClick={close}>
            Close
          </button>
        )}
      </div>
    </Modal>
  )
}
export function Decline({
  call,
  close,
  submit,
}: {
  call: Booking
  close: () => void
  submit: (reply: string, link: boolean) => void
}) {
  const [reason, setReason] = useState('I’m not available then'),
    [note, setNote] = useState(''),
    [link, setLink] = useState(true)
  const name = call.name.split(' ')[0]
  return (
    <Modal label="Decline request" onClose={close}>
      <div>
        <h2>Decline {name}’s request?</h2>
        <p className="text-muted">
          {dateLabel(call.date)} · {call.start} · {medium(call)} · {price(call)}
        </p>
      </div>
      <div>
        <b>Reason</b>
        <div className="mt-2 flex flex-wrap gap-2">
          {[
            'I’m not available then',
            'Not something I offer',
            'Fully booked this week',
            'Other',
          ].map((r) => (
            <button
              key={r}
              className={
                'rounded-full border px-3 py-2 text-xs ' + (reason === r ? 'bg-ink text-white' : '')
              }
              onClick={() => setReason(r)}
            >
              {r}
            </button>
          ))}
        </div>
      </div>
      <label>
        Message for {name} <span className="text-muted">(optional)</span>
        <small className="block text-muted">{name} will see this. A short note always helps.</small>
        <textarea
          className="field mt-2 h-24 resize-none p-3"
          placeholder="e.g. “Sorry, I’m travelling that day — would love to chat another time!”"
          value={note}
          maxLength={300}
          onChange={(e) => setNote(e.target.value)}
        />
        <small className="block text-right">{note.length} / 300</small>
      </label>
      <label className="flex gap-2">
        <input type="checkbox" checked={link} onChange={() => setLink(!link)} />
        <span>
          Send my booking link so {name} can pick another time
          <small className="block text-muted">
            They’ll see your open times for the next 30 days.
          </small>
        </span>
      </label>
      <p className="rounded-lg bg-surface p-3 text-xs">
        <Lock size={14} /> {name} gets the full {price(call)} back automatically. The slot opens up
        for others.
      </p>
      <div className="flex justify-end gap-2">
        <button className="secondary" onClick={close}>
          Cancel
        </button>
        <button
          className="danger"
          onClick={() => submit([reason, note].filter(Boolean).join(' · '), link)}
        >
          Decline request
        </button>
      </div>
    </Modal>
  )
}
