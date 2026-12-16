import { useState } from 'react'
import type { Creator } from '../shared/store'
import { Avatar } from '../shared/ui'
import { CreditCard, Image, Link2 } from 'lucide-react'
export function Website({
  creator,
  finish,
}: {
  creator: Creator
  finish: (creator: Creator) => void
}) {
  const [accent, setAccent] = useState(creator.accent || '#5734ff'),
    [font, setFont] = useState(creator.font || 'Geist')
  return (
    <main className="mx-auto max-w-[1440px] px-6 py-10 md:px-12">
      <h1 className="text-center text-3xl font-bold">Here’s your website</h1>
      <p className="mb-10 text-center text-muted">
        Preview and customize the look — you can always change this later.
      </p>
      <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        <div
          className="panel overflow-hidden shadow-md"
          style={{ fontFamily: font + ' Variable, sans-serif' }}
        >
          <div className="bg-stone p-3 text-sm">● ● ●　 creators.app/{creator.username}</div>
          <div className="flex justify-between border-b p-4 text-xs">
            Home　　 Bookings <span style={{ color: accent }}>Log in　 Join</span>
          </div>
          <div className="grid grid-cols-[1fr_1.5fr] gap-4 p-5 text-sm sm:grid-cols-[1fr_1.5fr_.9fr]">
            <div className="text-center">
              <div
                className="mb-4 grid aspect-square place-items-end justify-center rounded-xl bg-stone"
                style={{
                  background: creator.photo
                    ? 'url(' + creator.photo + ') center / cover'
                    : 'linear-gradient(155deg,' + accent + ',#ffdcc5)',
                }}
              >
                <Avatar name={creator.first} image={creator.photo} />
              </div>
              <b>
                {creator.first} {creator.last}
              </b>
              <p className="my-4 text-xs">Welcome to my community</p>
              <div className="rounded p-2 text-white" style={{ background: accent }}>
                Membership
              </div>
            </div>
            <div>
              <b>All　　 Members Only　　 Public</b>
              {['Sunday routines', 'Studio shoot'].map((title) => (
                <div key={title}>
                  <div className="my-4 grid h-52 grid-cols-3 gap-1">
                    {[1, 2, 3].map((n) => (
                      <div
                        className="grid place-items-center rounded bg-[#deddd9] first:col-span-2 first:row-span-2"
                        key={n}
                      >
                        <Image size={15} />
                      </div>
                    ))}
                  </div>
                  {title}
                </div>
              ))}
            </div>
            <div className="hidden sm:block">
              <div
                className="mb-5 rounded-xl p-4 py-10 text-white"
                style={{ background: 'linear-gradient(135deg,' + accent + ',#18171e)' }}
              >
                Live Q&amp;A: Building a Slow Morning Routine
              </div>
              <b>Subscriptions</b>
              {['Community', 'Inner Circle'].map((t) => (
                <div key={t} className="mt-3 rounded-lg bg-stone p-3">
                  {t}
                  <div
                    className="mt-3 rounded p-1 text-center text-xs text-white"
                    style={{ background: accent }}
                  >
                    Subscribe
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="panel space-y-5 p-7">
            <h2>Make it yours</h2>
            <p>Pick a look for your site. You can change this anytime.</p>
            <p>Color</p>
            <div className="flex gap-5">
              {Object.entries({
                Purple: '#5734ff',
                Charcoal: '#101010',
                Orange: '#ff5300',
                Red: '#ef2727',
              }).map(([name, color]) => (
                <button key={name} className="text-xs" onClick={() => setAccent(color)}>
                  <span
                    className={
                      'mx-auto mb-2 block size-9 rounded-full ' +
                      (color === accent ? 'ring ring-offset-4' : '')
                    }
                    style={{ background: color }}
                  />
                  {name}
                </button>
              ))}
            </div>
            <p>Font</p>
            {['Geist', 'Figtree', 'DM Sans', 'Urbanist'].map((f) => (
              <button
                key={f}
                style={{ fontFamily: f + ' Variable' }}
                onClick={() => setFont(f)}
                className={
                  'mb-3 block w-full rounded-lg bg-stone p-3 text-left ' +
                  (font === f ? 'ring' : '')
                }
              >
                Aa　{f}
              </button>
            ))}
          </div>
          <div className="panel space-y-4 p-7 text-muted">
            <p>
              <Image /> Post exclusive content for your subscribers
            </p>
            <p>
              <CreditCard /> Sell memberships &amp; one-off unlocks
            </p>
            <p>
              <Link2 /> Replace every other bio link with this one
            </p>
          </div>
        </div>
      </div>
      <div className="mt-8 flex flex-wrap gap-4">
        <button
          className="primary h-14 bg-[#5734ff]"
          onClick={() => finish({ ...creator, font, accent })}
        >
          Complete Building the Website
        </button>
        <button className="secondary" onClick={() => finish(creator)}>
          Skip to Dashboard
        </button>
      </div>
    </main>
  )
}
