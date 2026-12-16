import { Intro } from './Intro'
import { useEffect, useState } from 'react'
import {
  BookOpen,
  CalendarDays,
  CalendarRange,
  ChartColumnIncreasing,
  ChevronsUpDown,
  ChevronRight,
  Handshake,
  House,
  Menu,
  MessageCircleMore,
  Wallet,
  Waypoints,
  X,
} from 'lucide-react'
import { useStored, type Creator } from '../shared/store'
import { Modal } from '../shared/ui'
import { defaults, initialCalls } from './model'
import { Availability } from './Availability'
import { Calls } from './Calls'
type Page = 'intro' | 'calls' | 'settings'
const groups = [
  {
    title: 'Overview',
    items: [
      ['Home', House],
      ['Bookings', CalendarDays],
      ['Messages', MessageCircleMore],
      ['Analytics', ChartColumnIncreasing],
    ],
  },
  {
    title: 'Main',
    items: [
      ['Brands & Work', Handshake],
      ['DM Automation', Waypoints],
      ['Scheduling Posts', CalendarRange],
    ],
  },
  {
    title: 'More',
    items: [
      ['Wallet & Earnings', Wallet],
      ['Learn & Earn', BookOpen],
    ],
  },
] as const
export function Workspace({
  creator,
  logout,
  customize,
}: {
  creator: Creator
  logout: () => void
  customize: () => void
}) {
  const key = 'creator.' + creator.id
  const [settings, save] = useStored(key + '.settings', defaults)
  const [calls, setCalls] = useStored(key + '.calls', initialCalls)
  const [ready, setReady] = useStored(key + '.ready', false)
  const [page, setPage] = useState<Page>(ready ? 'calls' : 'intro')
  const [open, setOpen] = useState(false),
    [menu, setMenu] = useState(false),
    [notice, setNotice] = useState('')
  const [leave, setLeave] = useState(0)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [page])
  function navigate() {
    setOpen(false)
    if (page === 'settings') setLeave((v) => v + 1)
    else setPage(ready ? 'calls' : 'intro')
  }
  return (
    <div className="workspace text-[14px]">
      <header className="flex items-center gap-4 border-b p-4 lg:hidden">
        <button aria-label="Menu" onClick={() => setOpen(true)}>
          <Menu />
        </button>
        <b>Creators.app</b>
      </header>
      {open && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-20 bg-black/30"
          onClick={() => setOpen(false)}
        />
      )}
      <aside className={'sidebar ' + (open ? 'flex' : 'hidden lg:flex')}>
        <div className="mb-6 flex items-center gap-2 text-xl font-semibold">
          <span className="size-6 rounded-md bg-ink" />
          Creators.app
          <button className="ml-auto lg:hidden" onClick={() => setOpen(false)}>
            <X />
          </button>
        </div>
        <p className="caps">Your website</p>
        <button
          onClick={() => (page === 'settings' ? setNotice('Website') : customize())}
          className="secondary mt-3 mb-6 justify-start gap-2 rounded-xl p-3 text-sm font-normal"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-neutral-800 text-xs text-white">
            {creator.first[0]}
            {creator.last[0]}
          </span>
          <span className="truncate">creators.app/{creator.username}</span>
          <ChevronRight className="ml-auto shrink-0" size={16} />
        </button>
        {groups.map((g) => (
          <div key={g.title} className="mb-5">
            <p className="caps mb-2 pl-2">{g.title}</p>
            {g.items.map(([name, Icon]) => (
              <button
                key={name}
                className={'nav ' + (name === 'Bookings' ? 'border bg-white' : '')}
                onClick={() =>
                  name === 'Bookings' || name === 'Home' ? navigate() : setNotice(name)
                }
              >
                <Icon size={16} />
                {name}
                {name === 'Brands & Work' && (
                  <span className="ml-auto rounded-full bg-red-500 px-1.5 text-xs text-white">
                    3
                  </span>
                )}
              </button>
            ))}
          </div>
        ))}
        <div className="mt-auto">
          {menu && (
            <div className="panel mb-2 grid gap-2 p-3">
              {page !== 'settings' && (
                <button
                  className="nav"
                  onClick={() => {
                    setMenu(false)
                    setPage('intro')
                    setOpen(false)
                  }}
                >
                  Booking setup
                </button>
              )}
              <button className="nav" onClick={logout}>
                Log out
              </button>
            </div>
          )}
          <button
            className="secondary w-full justify-start gap-3 rounded-xl p-3 text-left"
            onClick={() => setMenu(!menu)}
          >
            {creator.photo ? (
              <img src={creator.photo} alt="" className="size-8 rounded-full" />
            ) : (
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-neutral-800 text-xs text-white">
                {creator.first[0]}
                {creator.last[0]}
              </span>
            )}
            <span className="truncate">
              {creator.first} {creator.last}
              <small className="block truncate text-muted">{creator.id}</small>
            </span>
            <ChevronsUpDown className="ml-auto shrink-0" size={16} />
          </button>
        </div>
      </aside>
      <main className="mx-auto max-w-[1480px] p-4 pb-24 sm:p-8 sm:pb-28 xl:px-10">
        {page === 'intro' ? (
          <Intro ready={ready} start={() => setPage('settings')} />
        ) : page === 'settings' ? (
          <Availability
            key={key}
            creator={creator}
            calls={calls}
            initial={settings}
            leave={leave}
            back={() => setPage(ready ? 'calls' : 'intro')}
            save={(data, exit) => {
              save(data)
              setReady(true)
              if (exit) setPage('calls')
            }}
            first={!ready}
          />
        ) : (
          <Calls calls={calls} setCalls={setCalls} manage={() => setPage('settings')} />
        )}
      </main>
      {notice && (
        <Modal label={notice} onClose={() => setNotice('')}>
          <h2>{notice}</h2>
          <p>
            {notice === 'Website'
              ? 'Return to Bookings before customizing your website.'
              : 'This demo includes creator login and Bookings. Other dashboard sections aren’t connected.'}
          </p>
          <button onClick={() => setNotice('')} className="primary">
            Close
          </button>
        </Modal>
      )}
    </div>
  )
}
