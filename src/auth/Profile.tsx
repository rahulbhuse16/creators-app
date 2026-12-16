import { useRef, useState } from 'react'
import { Plus, UserRound } from 'lucide-react'
import type { Creator } from '../shared/store'
import { ErrorText, Modal } from '../shared/ui'
type Fields = Pick<Creator, 'first' | 'last' | 'username' | 'photo'>
export function Profile({
  accounts,
  complete,
}: {
  accounts: Creator[]
  complete: (data: Fields) => void
}) {
  const [first, setFirst] = useState(''),
    [last, setLast] = useState(''),
    [username, setName] = useState(''),
    [photo, setPhoto] = useState(''),
    [error, setError] = useState('')
  const [file, setFile] = useState(''),
    [zoom, setZoom] = useState(1)
  const image = useRef<HTMLImageElement>(null)
  const taken = accounts.some((a) => a.username === username)
  function crop() {
    const img = image.current!
    if (!img.naturalWidth) return
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 320
    const size = Math.min(img.naturalWidth, img.naturalHeight) / zoom
    canvas
      .getContext('2d')!
      .drawImage(
        img,
        (img.naturalWidth - size) / 2,
        (img.naturalHeight - size) / 2,
        size,
        size,
        0,
        0,
        320,
        320,
      )
    setPhoto(canvas.toDataURL('image/jpeg', 0.85))
    setFile('')
  }
  return (
    <form
      className="auth-card flex max-w-[440px] flex-col gap-5 sm:px-10"
      onSubmit={(e) => {
        e.preventDefault()
        if (!taken && first.trim() && last.trim())
          complete({ first: first.trim(), last: last.trim(), username, photo })
      }}
    >
      <h1 className="text-center text-[28px] font-bold">Complete your profile</h1>
      <p className="text-center text-sm text-muted">This is how fans will see you.</p>
      <label className="relative mx-auto grid size-[90px] cursor-pointer place-items-center rounded-full bg-[#ddd] focus-within:ring">
        {photo ? (
          <img className="size-full rounded-full" src={photo} alt="Profile" />
        ) : (
          <UserRound size={44} className="text-neutral-500" />
        )}
        <Plus className="absolute right-0 bottom-0 rounded-full bg-ink p-1 text-white" />
        <input
          aria-label="Upload profile photo"
          type="file"
          className="sr-only"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (!f) return
            if (
              !['image/jpeg', 'image/png', 'image/webp'].includes(f.type) ||
              f.size > 5 * 1024 * 1024
            )
              return setError('Choose a JPG, PNG or WebP image under 5 MB.')
            const reader = new FileReader()
            reader.onload = () => {
              setZoom(1)
              setError('')
              setFile(String(reader.result))
            }
            reader.readAsDataURL(f)
          }}
        />
      </label>
      <ErrorText text={error} />
      <div className="grid grid-cols-2 gap-3 text-sm">
        <label>
          First Name
          <input
            required
            className="field mt-1"
            value={first}
            onChange={(e) => setFirst(e.target.value)}
          />
        </label>
        <label>
          Last Name
          <input
            required
            className="field mt-1"
            value={last}
            onChange={(e) => setLast(e.target.value)}
          />
        </label>
      </div>
      <label className="text-sm">
        Username
        <input
          required
          minLength={3}
          maxLength={28}
          className="field mt-1"
          value={username}
          aria-invalid={taken}
          onChange={(e) => setName(e.target.value.toLowerCase().replace(/[^a-z0-9_.]/g, ''))}
        />
      </label>
      {taken && (
        <div>
          <ErrorText text="This username is already taken." />
          <div className="mt-1 text-xs">
            Try:{' '}
            {[
              username + '.' + (last.toLowerCase().replace(/\W/g, '') || 'creator'),
              username + '_k',
              'its' + username,
            ].map((name) => (
              <button
                type="button"
                key={name}
                className="m-1 rounded-full bg-stone px-2 py-1"
                onClick={() => setName(name.slice(0, 28))}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      )}
      <p className="text-center text-xs text-muted">creators.app/{username}</p>
      <button
        disabled={!first.trim() || !last.trim() || username.length < 3}
        className="primary h-12"
      >
        Continue
      </button>
      {file && (
        <Modal label="Crop photo" onClose={() => setFile('')}>
          <h2>Crop photo</h2>
          <div className="mx-auto aspect-square w-full max-w-80 overflow-hidden rounded-full">
            <img
              ref={image}
              onError={() => {
                setError('Upload failed. Try a different photo.')
                setFile('')
              }}
              style={{ transform: 'scale(' + zoom + ')' }}
              className="size-full object-cover"
              src={file}
              alt="Crop preview"
            />
          </div>
          <input
            aria-label="Zoom"
            type="range"
            min={1}
            max={3}
            step=".01"
            value={zoom}
            onChange={(e) => setZoom(+e.target.value)}
          />
          <button type="button" className="primary" onClick={crop}>
            Save photo
          </button>
        </Modal>
      )}
    </form>
  )
}
