import { useRef, useEffect, type ReactNode } from 'react'
import { X, TriangleAlert } from 'lucide-react'
export function Modal({
  children,
  onClose,
  drawer = false,
  label,
}: {
  children: ReactNode
  onClose: () => void
  drawer?: boolean
  label: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      aria-label={label}
      ref={ref}
      className={drawer ? 'drawer' : ''}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
    >
      <section className="relative flex min-h-full flex-col gap-5 p-6 sm:p-7">
        <button
          type="button"
          className="absolute top-5 right-5 p-1 text-muted"
          aria-label="Close"
          onClick={onClose}
        >
          <X size={18} />
        </button>
        {children}
      </section>
    </dialog>
  )
}
export function ErrorText({ text }: { text: string }) {
  return text ? (
    <p role="alert" className="flex items-center gap-1.5 text-[13px] text-red-600">
      <TriangleAlert size={14} />
      {text}
    </p>
  ) : null
}
export function Avatar({ name, image }: { name: string; image?: string }) {
  return image ? (
    <img className="size-9 rounded-full object-cover" src={image} alt="" />
  ) : (
    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#f4f4f8] font-medium">
      {name[0]}
    </span>
  )
}
