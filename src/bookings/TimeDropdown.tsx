import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { time } from './model'

interface Props {
  field: 'start' | 'end'
  value: number
  disabled: (hour: number) => boolean
  onChange: (hour: number) => void
}

export function TimeDropdown({ field, value, disabled, onChange }: Props) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [above, setAbove] = useState(false)
  const [active, setActive] = useState(value)
  const hours = Array.from({ length: 48 }, (_, i) => (i + (field === 'end' ? 1 : 0)) / 2)

  useEffect(() => {
    if (!open) return
    function dismiss(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  useLayoutEffect(() => {
    if (!open || !list.current) return
    const row = list.current.querySelector<HTMLElement>('[aria-selected="true"]')
    if (row) list.current.scrollTop = Math.max(0, row.offsetTop - 2 * row.offsetHeight)
  }, [open])

  function show() {
    const rect = root.current!.getBoundingClientRect()
    setAbove(window.innerHeight - rect.bottom < 264 && rect.top > 264)
    setActive(value)
    setOpen(true)
  }

  function select(hour: number) {
    if (disabled(hour)) return
    onChange(hour)
    setOpen(false)
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    const key = event.key
    if (key === 'Escape' || key === 'Tab') {
      setOpen(false)
      return
    }
    if (open && (key === 'Enter' || key === ' ')) {
      event.preventDefault()
      select(active)
      return
    }
    if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(key)) return
    event.preventDefault()
    if (!open) return show()
    const enabled = hours.filter((hour) => !disabled(hour))
    const index = enabled.indexOf(active)
    const next =
      key === 'Home'
        ? enabled[0]
        : key === 'End'
          ? enabled.at(-1)
          : enabled[index + (key === 'ArrowUp' ? -1 : 1)]
    if (next === undefined) return
    setActive(next)
    const row = list.current?.children[hours.indexOf(next)]
    row?.scrollIntoView?.({ block: 'nearest' })
  }

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        role="combobox"
        aria-label={field + ' time'}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-activedescendant={open ? id + '-' + active : undefined}
        className="flex h-8 min-w-[90px] items-center justify-between gap-1 rounded-lg border bg-white px-2 text-[13px] font-medium aria-expanded:border-ink aria-expanded:ring-1 aria-expanded:ring-ink"
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={navigate}
        onBlur={() => setOpen(false)}
      >
        {time(value)}
        <ChevronDown size={14} className="text-muted" />
      </button>
      {open && (
        <div
          className={
            'absolute z-30 w-[188px] rounded-[10px] border border-[#eeedeb] bg-white p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.15)] ' +
            (above ? 'bottom-[calc(100%+6px)] ' : 'top-[calc(100%+6px)] ') +
            (field === 'end' ? 'right-0 sm:right-auto sm:left-0' : 'left-0')
          }
          onMouseDown={(e) => e.preventDefault()}
        >
          <div
            ref={list}
            id={id}
            role="listbox"
            aria-label={field + ' time'}
            className="relative h-[198px] overflow-y-auto overscroll-contain [scrollbar-width:none]"
          >
            {hours.map((hour) => {
              const unavailable = disabled(hour)
              const selected = hour === value
              return (
                <div
                  key={hour}
                  id={id + '-' + hour}
                  role="option"
                  aria-selected={selected}
                  aria-disabled={unavailable}
                  onClick={() => select(hour)}
                  className={
                    'flex h-[33px] items-center justify-between rounded-md px-2.5 text-[13px] ' +
                    (unavailable
                      ? 'cursor-not-allowed text-[#b5b6c0]'
                      : 'cursor-pointer hover:bg-[#f6f5f4] ') +
                    (selected ? ' bg-stone font-semibold' : active === hour ? ' bg-surface' : '')
                  }
                >
                  {time(hour)}
                  {selected ? (
                    <Check size={14} />
                  ) : (
                    unavailable && <span className="text-[10px]">In use</span>
                  )}
                </div>
              )
            })}
          </div>
          <p className="border-t px-0.5 pt-1 text-[11px] leading-[14px] text-[#828396]">
            Times already in your hours are greyed out.
          </p>
        </div>
      )}
    </div>
  )
}
