import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Check, ChevronDown } from 'lucide-react'

interface Props<T extends string | number> {
  icon?: React.ReactNode
  label: string
  value: T
  options: T[]
  format: (value: T) => string
  onChange: (value: T) => void
  disabled?: (value: T) => boolean
  align?: 'left' | 'right' | 'responsive'
  hint?: string
}

export function Dropdown<T extends string | number>({
  icon,
  label,
  value,
  options,
  format,
  onChange,
  disabled = () => false,
  align = 'left',
  hint,
}: Props<T>) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [above, setAbove] = useState(false)
  const [active, setActive] = useState(value)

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
    const needed = Math.min(options.length, 6) * 33 + (hint ? 66 : 28)
    setAbove(window.innerHeight - rect.bottom < needed && rect.top > needed)
    setActive(value)
    setOpen(true)
  }

  function select(option: T) {
    if (disabled(option)) return
    onChange(option)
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
    const enabled = options.filter((option) => !disabled(option))
    const index = enabled.indexOf(active)
    const next =
      key === 'Home'
        ? enabled[0]
        : key === 'End'
          ? enabled.at(-1)
          : enabled[index + (key === 'ArrowUp' ? -1 : 1)]
    if (next === undefined) return
    setActive(next)
    const row = list.current?.children[options.indexOf(next)]
    row?.scrollIntoView?.({ block: 'nearest' })
  }

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-activedescendant={open ? id + '-' + options.indexOf(active) : undefined}
        className={
          'flex items-center justify-between rounded-lg border bg-white text-[13px] font-medium aria-expanded:border-ink aria-expanded:ring-1 aria-expanded:ring-ink ' +
          (icon ? 'h-[42px] min-w-[200px] gap-2 px-4' : 'h-8 min-w-[90px] gap-1 px-2')
        }
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={navigate}
        onBlur={() => setOpen(false)}
      >
        {icon}
        {format(value)}
        <ChevronDown size={14} className="text-muted" />
      </button>
      {open && (
        <div
          className={
            'absolute z-30 w-[188px] min-w-full rounded-[10px] border border-[#eeedeb] bg-white p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.15)] ' +
            (above ? 'bottom-[calc(100%+6px)] ' : 'top-[calc(100%+6px)] ') +
            (align === 'right'
              ? 'right-0'
              : align === 'responsive'
                ? 'right-0 sm:right-auto sm:left-0'
                : 'left-0')
          }
          onMouseDown={(e) => e.preventDefault()}
        >
          <div
            ref={list}
            id={id}
            role="listbox"
            aria-label={label}
            className="relative max-h-[198px] overflow-y-auto overscroll-contain [scrollbar-width:none]"
          >
            {options.map((option, index) => {
              const unavailable = disabled(option)
              const selected = option === value
              return (
                <div
                  key={option}
                  id={id + '-' + index}
                  role="option"
                  aria-selected={selected}
                  aria-disabled={unavailable}
                  onClick={() => select(option)}
                  className={
                    'flex h-[33px] items-center justify-between rounded-md px-2.5 text-[13px] ' +
                    (unavailable
                      ? 'cursor-not-allowed text-[#b5b6c0]'
                      : 'cursor-pointer hover:bg-[#f6f5f4] ') +
                    (selected ? ' bg-stone font-semibold' : active === option ? ' bg-surface' : '')
                  }
                >
                  {format(option)}
                  {selected ? (
                    <Check size={14} />
                  ) : (
                    unavailable && <span className="text-[10px]">In use</span>
                  )}
                </div>
              )
            })}
          </div>
          {hint && (
            <p className="border-t px-0.5 pt-1 text-[11px] leading-[14px] text-[#828396]">{hint}</p>
          )}
        </div>
      )}
    </div>
  )
}
