import { useState } from 'react'
import { demo, useStored, type Creator } from './shared/store'
import { Login } from './auth/Login'
import { Workspace } from './bookings/Workspace'
import { Website } from './auth/Website'
import { ToastProvider } from './shared/Toast'
export default function App() {
  const [accounts, save] = useStored<Creator[]>('creators.accounts', [demo])
  const [session, setSession] = useState(() => sessionStorage.getItem('creator'))
  const [preview, setPreview] = useState(false)
  const active = accounts.find((user) => user.id === session)
  function update(user: Creator) {
    save([...accounts.filter((a) => a.id !== user.id), user])
  }
  function login(user: Creator, newUser = false) {
    update(user)
    sessionStorage.setItem('creator', user.id)
    setSession(user.id)
    setPreview(newUser)
  }
  if (!active) return <Login accounts={accounts} login={login} update={update} />
  if (preview)
    return (
      <Website
        creator={active}
        finish={(user) => {
          update(user)
          setPreview(false)
        }}
      />
    )
  return (
    <ToastProvider>
      <Workspace
        key={active.id}
        creator={active}
        customize={() => setPreview(true)}
        logout={() => {
          sessionStorage.removeItem('creator')
          setSession(null)
        }}
      />
    </ToastProvider>
  )
}
