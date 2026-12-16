export function CodeInput({
  code,
  setCode,
  error,
}: {
  code: string
  setCode: (val: string) => void
  error: string
}) {
  return (
    <div className="relative">
      <input
        aria-label="Verification code"
        className="peer absolute inset-0 z-10 w-full opacity-0"
        autoComplete="one-time-code"
        inputMode="numeric"
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
      />
      <div className="flex justify-between gap-1">
        {Array.from({ length: 6 }, (_, i) => (
          <span
            key={i}
            className={
              'grid aspect-square w-14 place-items-center rounded-lg border text-xl ' +
              (error ? 'border-red-500 text-red-600' : i === code.length ? 'border-ink' : '')
            }
          >
            {code[i]}
          </span>
        ))}
      </div>
    </div>
  )
}
