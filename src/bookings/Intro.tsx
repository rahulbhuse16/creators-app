import { ArrowUpRight, CalendarDays } from 'lucide-react'
export function Intro({ start, ready }: { start: () => void; ready: boolean }) {
  return (
    <>
      <h1>Bookings</h1>
      <p className="subtitle">Get booked for 1:1 calls by fans and brands.</p>
      <div className="hero relative mt-4 flex items-center overflow-hidden rounded-3xl bg-ink px-7 py-10 text-white xl:px-14 xl:py-14">
        <div className="relative z-10 max-w-[550px] md:w-[63%]">
          <p className="mb-5 text-xs tracking-[.16em] text-zinc-300">BOOKINGS · 1:1 CALLS</p>
          <h2 className="text-[clamp(28px,2.68vw,40px)] leading-[1.15] font-semibold tracking-tight">
            Get paid for your time,
            <br />
            and let brands come to you
          </h2>
          <p className="my-5 text-base text-zinc-300">
            Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set
            the hours and prices — and approve every request.
          </p>
          <button className="secondary h-12 gap-2 rounded-xl px-6 text-ink" onClick={start}>
            Set up bookings <ArrowUpRight size={16} />
          </button>
          <p className="mt-4 text-xs text-zinc-400">
            Takes about 3 minutes. Nothing goes live until you share your link.
          </p>
        </div>
        <div
          aria-hidden="true"
          className="relative mx-auto hidden flex-col items-end gap-6 text-xs text-ink md:flex"
        >
          <div className="w-64 rotate-3 rounded-2xl bg-white p-4 shadow-xl">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-stone p-2">P</span>
              <div>
                <b>Priya Sharma</b>
                <p className="text-[10px] text-muted">Video · 30 min · Thu, 4:00 PM</p>
              </div>
              <b className="ml-auto">₹1,500</b>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-center">
              <span className="rounded-lg border p-2">Decline</span>
              <span className="rounded-lg bg-ink p-2 text-white">Accept</span>
            </div>
          </div>
          <span className="mr-5 rounded-full bg-white px-3 py-1">✧　Nike wants a collab call</span>
        </div>
      </div>
      <div className="panel mt-5 overflow-hidden rounded-3xl">
        <div className="flex justify-between border-b px-7 py-4 text-xs tracking-wider">
          <span>GET STARTED · 2 STEPS + 1 OPTIONAL</span>
          <span className="flex items-center gap-1">
            <i className={'h-1 w-7 rounded-full ' + (ready ? 'bg-ink' : 'bg-zinc-200')} />
            <i className="mr-2 h-1 w-7 rounded-full bg-zinc-200" />
            {ready ? 1 : 0} of 2 done
          </span>
        </div>
        <div className="grid sm:grid-cols-2 sm:divide-x">
          {['Set your hours & prices', 'Let AI take brand calls'].map((t, i) => (
            <div className="p-7" key={t}>
              <span className="inline-grid size-7 place-items-center rounded-lg bg-surface font-semibold">
                {i + 1}
              </span>
              <h3 className="my-2 text-lg">
                {t}{' '}
                {i === 1 && (
                  <small className="rounded-full bg-surface px-2 text-xs">Optional</small>
                )}
              </h3>
              <p className="text-muted">
                {i
                  ? 'Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.'
                  : 'Pick when people can book you and what each call costs — all on one page.'}
              </p>
              {!i && (
                <button onClick={start} className="primary mt-6 gap-2">
                  <CalendarDays size={15} />
                  Set hours &amp; prices
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
