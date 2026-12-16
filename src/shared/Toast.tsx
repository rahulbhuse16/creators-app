import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Check } from 'lucide-react'

type Notification = {
  message: string
  undo?: () => void
  duration?: number
}

const ToastContext = createContext<((notice: Notification) => void) | null>(null)

export function useToast() {
  const notify = useContext(ToastContext)
  if (!notify) throw new Error('useToast requires a ToastProvider')
  return notify
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [notice, notify] = useState<Notification | null>(null)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (!notice || paused) return
    const timer = setTimeout(() => notify(null), notice.duration ?? (notice.undo ? 6000 : 3000))
    return () => clearTimeout(timer)
  }, [notice, paused])

  return (
    <ToastContext.Provider value={notify}>
      {children}
      {notice && (
        <div
          role="status"
          className="toast"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <Check aria-hidden="true" size={16} className="shrink-0" />
          <span className="min-w-0 wrap-anywhere">{notice.message}</span>
          {notice.undo && (
            <button
              type="button"
              className="font-semibold underline underline-offset-2"
              onClick={() => {
                notice.undo?.()
                setPaused(false)
                notify(null)
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}
    </ToastContext.Provider>
  )
}
