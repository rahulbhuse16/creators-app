import { CodeInput } from './CodeInput'
import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, Eye, EyeOff, Mail, Smartphone } from 'lucide-react'
import { FcGoogle } from 'react-icons/fc'
import { FaApple } from 'react-icons/fa'
import { type Creator, digest, demo } from '../shared/store'
import { ErrorText, Modal } from '../shared/ui'
import { Profile } from './Profile'
type Step =
  'email' | 'mobile' | 'login' | 'create' | 'reset' | 'inbox' | 'change' | 'otp' | 'profile'
interface Props {
  accounts: Creator[]
  login: (user: Creator, isNew?: boolean) => void
  update: (user: Creator) => void
}
const titles = {
  login: 'Enter your password',
  create: 'Create a password',
  reset: 'Reset your password',
  inbox: 'Check your inbox',
  change: 'Choose a new password',
  otp: 'Enter verification code',
}
const actions = {
  email: 'Continue with Email',
  mobile: 'Send Code',
  login: 'Log In',
  create: 'Create Account',
  reset: 'Send Reset Link',
  inbox: 'Back to Log In',
  change: 'Save password',
  otp: 'Verify',
}
export function Login({ accounts, login, update }: Props) {
  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState(''),
    [mobile, setMobile] = useState(''),
    [password, setPassword] = useState(''),
    [show, setShow] = useState(false)
  const [code, setCode] = useState(''),
    [timer, setTimer] = useState(0),
    [error, setError] = useState(''),
    [provider, setProvider] = useState(''),
    [busy, setBusy] = useState(false)
  const [hash, setHash] = useState(''),
    [resent, setResent] = useState(false)
  const phone = step === 'mobile' || step === 'otp' || (step === 'profile' && !hash)
  const id = phone ? mobile.replace(/\D/g, '') : email.trim().toLowerCase()
  const account = accounts.find((u) => u.id === id)
  const passwordStep = step === 'login' || step === 'change' || step === 'create'
  useEffect(() => {
    if (timer > 0) {
      const t = setTimeout(() => setTimer(timer - 1), 1000)
      return () => clearTimeout(t)
    }
  }, [timer])
  function go(next: Step) {
    setStep(next)
    setError('')
    setShow(false)
    setPassword('')
    setCode('')
    setResent(false)
  }
  async function submit(e: FormEvent) {
    e.preventDefault()
    if (busy) return
    if (step === 'email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(id))
        return setError('Please enter a valid email address.')
      return go(account ? 'login' : 'create')
    }
    if (step === 'mobile') {
      if (!/^\+?[\d ()-]+$/.test(mobile) || id.length < 10 || id.length > 15)
        return setError('Please enter a valid mobile number.')
      setHash('')
      setTimer(30)
      return go('otp')
    }
    if (step === 'otp') {
      if (code !== '482916') return setError('That code didn’t match. Try again.')
      return account ? login(account) : go('profile')
    }
    if (step === 'reset') return go('inbox')
    if (step === 'inbox') return go('login')
    if (!passwordStep) return
    if (step !== 'login' && !/^(?=.*[a-zA-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/.test(password))
      return setError(
        'Password must be 8+ characters and include a letter, a number, and a symbol.',
      )
    setBusy(true)
    try {
      const next = await digest(id, password)
      if (step === 'create') {
        setHash(next)
        go('profile')
      } else if (account && step === 'change') {
        update({ ...account, hash: next })
        go('login')
      } else if (account && next === (account.hash ?? (await digest(id, 'Creator@123'))))
        login(account)
      else setError('Incorrect password. Try again or reset it.')
    } catch {
      setError(
        'Unable to save this demo session. Use localhost or HTTPS and enable browser storage.',
      )
    } finally {
      setBusy(false)
    }
  }
  const entry = step === 'email' || step === 'mobile'
  const descriptions = {
    login: 'Welcome back! Enter your password to continue.',
    create: 'You’re creating a new Creators.app account.',
    reset: 'We’ll send a reset link to the email above.',
    inbox: 'We’ve sent a password reset link to ' + id + '.',
    change: 'Set a new password for this demo account.',
    otp: 'We sent a 6-digit code to ' + mobile + '.',
  }
  return (
    <main className="auth">
      <div className={'backdrop ' + (!entry ? 'blur-sm' : '')} aria-hidden="true">
        <div className="flex justify-between px-7">
          <b>Creators.app</b>
          <span>Home　 About　 Pricing　 Blog</span>
          <span className="rounded bg-black px-6 py-1 text-white">Sign In</span>
        </div>
        <div className="mt-[11vh] text-xs tracking-widest">PLACEHOLDER EYEBROW TEXT</div>
        <h1 className="mx-auto mt-4 max-w-[700px] text-[50px] leading-tight font-bold">
          Lo-Fi Dummy Headline Goes Here
        </h1>
        <div className="mx-auto mt-[14vh] h-[48vh] w-[70%] bg-[#ccc]" />
      </div>
      {step === 'profile' ? (
        <Profile
          accounts={accounts}
          complete={(profile) => login({ ...profile, id, hash }, true)}
        />
      ) : (
        <form
          className={'auth-card ' + (entry ? 'entry' : '')}
          noValidate
          onSubmit={submit}
          onChange={() => setError('')}
        >
          <div className="flex flex-col gap-6">
            {entry ? (
              <>
                <div className="checker mx-auto size-[72px] rounded-full" />
                <div className="text-center">
                  <h1 className="text-xl font-semibold">Welcome to Creators.app</h1>
                  <p className="mt-1.5 text-muted">Please sign in or sign up below.</p>
                </div>
                <div className="flex justify-between font-medium">
                  <label htmlFor="contact">{phone ? 'Mobile number' : 'Email'}</label>
                  <button
                    type="button"
                    className="flex items-center gap-1.5"
                    onClick={() => go(phone ? 'email' : 'mobile')}
                  >
                    {phone ? (
                      <>
                        <Mail size={15} />
                        Use Email
                      </>
                    ) : (
                      <>
                        <Smartphone size={15} />
                        Use Mobile Number
                      </>
                    )}
                  </button>
                </div>
                <input
                  id="contact"
                  className="field"
                  aria-invalid={!!error}
                  type={phone ? 'tel' : 'email'}
                  autoComplete={phone ? 'tel' : 'email'}
                  placeholder={phone ? '+91 98765 43210' : 'you@email.com'}
                  value={phone ? mobile : email}
                  onChange={(e) => (phone ? setMobile : setEmail)(e.target.value)}
                />
              </>
            ) : (
              <>
                <button
                  className="self-start"
                  type="button"
                  aria-label="Back"
                  onClick={() =>
                    go(
                      step === 'otp'
                        ? 'mobile'
                        : step === 'reset' || step === 'inbox' || step === 'change'
                          ? 'login'
                          : 'email',
                    )
                  }
                >
                  <ArrowLeft size={18} />
                </button>
                {step !== 'otp' && (
                  <div className="flex min-h-14 items-center justify-between gap-2 rounded-lg bg-stone px-4">
                    <span className="truncate">{id}</span>
                    <button type="button" className="font-semibold" onClick={() => go('email')}>
                      Edit
                    </button>
                  </div>
                )}
                <div>
                  <h1 className="text-lg font-medium">{titles[step]}</h1>
                  <p className="mt-1.5 text-muted">{descriptions[step]}</p>
                </div>
                {passwordStep && (
                  <div>
                    <div className="relative">
                      <input
                        aria-label="Password"
                        aria-invalid={!!error}
                        type={show ? 'text' : 'password'}
                        autoComplete={step === 'login' ? 'current-password' : 'new-password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="field pr-12"
                        placeholder={step === 'login' ? 'Enter your password' : 'Create a password'}
                      />
                      <button
                        type="button"
                        className="absolute top-4 right-4 p-0.5"
                        aria-label={show ? 'Hide password' : 'Show password'}
                        onClick={() => setShow(!show)}
                      >
                        {show ? <EyeOff size={19} /> : <Eye size={19} />}
                      </button>
                    </div>
                    {error ? (
                      <div className="mt-2">
                        <ErrorText text={error} />
                      </div>
                    ) : (
                      step !== 'login' && (
                        <p className="mt-2 text-[13px] text-muted">
                          Use 8+ characters with a mix of letters, numbers &amp; symbols.
                        </p>
                      )
                    )}
                    {step === 'login' && (
                      <button
                        className="mt-2 ml-auto block font-medium"
                        type="button"
                        onClick={() => go('reset')}
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                )}
                {step === 'otp' && <CodeInput code={code} setCode={setCode} error={error} />}
              </>
            )}
            {!passwordStep && <ErrorText text={error} />}
            {step === 'otp' && (
              <p className="text-center text-[13px] text-muted">
                Didn’t get a code?{' '}
                <button
                  disabled={timer > 0}
                  type="button"
                  onClick={() => {
                    setTimer(30)
                    setCode('')
                    setError('')
                  }}
                >
                  Resend{timer ? ' in 00:' + String(timer).padStart(2, '0') : ''}
                </button>
              </p>
            )}
            <button
              disabled={
                busy ||
                (entry && !id) ||
                (passwordStep && !password) ||
                (step === 'otp' && code.length !== 6)
              }
              className="primary h-12 text-base"
            >
              {busy ? 'Please wait…' : actions[step]}
            </button>
            {step === 'inbox' && (
              <div className="flex justify-between text-sm">
                <button type="button" onClick={() => setResent(true)}>
                  {resent ? 'Link resent' : 'Didn’t get it? Resend link'}
                </button>
                <button type="button" onClick={() => go('change')}>
                  Open demo link
                </button>
              </div>
            )}
          </div>
          {step === 'email' && (
            <div className="social">
              {['Google', 'Apple'].map((p) => (
                <button key={p} type="button" onClick={() => setProvider(p)}>
                  {p === 'Google' ? <FcGoogle size={22} /> : <FaApple size={21} />}Sign in with {p}
                </button>
              ))}
            </div>
          )}
        </form>
      )}
      {provider && (
        <Modal label="Demo sign in" onClose={() => setProvider('')}>
          <h2>Sign in with {provider}</h2>
          <p>This preview uses a local demo account. No {provider} credentials are needed.</p>
          <button
            className="primary"
            onClick={() => login(accounts.find((u) => u.id === demo.id) ?? demo)}
          >
            Continue as {demo.id}
          </button>
        </Modal>
      )}
    </main>
  )
}
