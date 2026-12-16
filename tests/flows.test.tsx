import { ToastProvider } from '../src/shared/Toast'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { Login } from '../src/auth/Login'
import { Availability } from '../src/bookings/Availability'
import { Calls } from '../src/bookings/Calls'
import { defaults, initialCalls } from '../src/bookings/model'
import { demo } from '../src/shared/store'
beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
})
afterEach(cleanup)
const button = (name: string) => screen.getByRole('button', { name })
const firstButton = (name: string) => screen.getAllByRole('button', { name })[0]
it('validates an email before selecting the existing-account branch', async () => {
  const user = userEvent.setup()
  render(<Login login={vi.fn()} accounts={[demo]} update={vi.fn()} />)
  const email = screen.getByLabelText('Email')
  await user.type(email, 'aanya')
  await user.click(button('Continue with Email'))
  expect(screen.getByRole('alert').textContent).toContain('valid email')
  await user.type(email, '@example.com')
  await user.click(button('Continue with Email'))
  await user.click(button('Forgot password?'))
  await user.click(button('Send Reset Link'))
  expect(screen.getByText('Check your inbox')).toBeTruthy()
  await user.click(button('Back to Log In'))
  expect(button('Log In')).toBeTruthy()
})
it('rejects weak passwords on the new-account branch', async () => {
  const user = userEvent.setup()
  render(<Login login={vi.fn()} accounts={[demo]} update={vi.fn()} />)
  await user.type(screen.getByLabelText('Email'), 'test@example.com')
  await user.click(button('Continue with Email'))
  await user.type(screen.getByLabelText('Password'), 'weak123')
  await user.click(button('Create Account'))
  expect(screen.getByRole('alert').textContent).toContain('8+')
})
it('supports OTP retry and profile completion', async () => {
  const user = userEvent.setup(),
    login = vi.fn()
  render(<Login login={login} accounts={[demo]} update={vi.fn()} />)
  await user.click(button('Use Mobile Number'))
  await user.type(screen.getByLabelText('Mobile number'), '9876543210')
  await user.click(button('Send Code'))
  const code = screen.getByLabelText('Verification code')
  await user.type(code, '000000')
  await user.click(button('Verify'))
  expect(screen.getByRole('alert')).toBeTruthy()
  await user.clear(code)
  await user.type(code, '482916')
  await user.click(button('Verify'))
  await user.type(screen.getByLabelText('First Name'), 'Lee')
  await user.type(screen.getByLabelText('Last Name'), 'Wu')
  await user.type(screen.getByLabelText('Username'), 'leewu')
  await user.click(button('Continue'))
  expect(login).toHaveBeenCalledWith(expect.objectContaining({ username: 'leewu' }), true)
})
it('copies hours, guards changes, and saves a date range without removing calls', async () => {
  const user = userEvent.setup(),
    save = vi.fn()
  render(
    <ToastProvider>
      <Availability
        creator={demo}
        initial={defaults}
        first={false}
        leave={0}
        calls={initialCalls}
        back={vi.fn()}
        save={save}
      />
    </ToastProvider>,
  )
  await user.click(firstButton('Copy'))
  await user.click(button('Copy to 4 days'))
  await user.click(button('Pricing'))
  await user.click(button('Keep editing'))
  await user.click(button('Add unavailable days'))
  await user.click(button('7'))
  await user.click(button('10'))
  expect(screen.getByText(/2 booked calls/)).toBeTruthy()
  await user.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Add unavailable days' }),
  )
  await user.click(button('Save availability'))
  await screen.findByText('Availability saved · Your booked calls stay as they are')
  const settings = save.mock.calls[0][0]
  expect(settings.blocks).toHaveLength(2)
  expect(settings.hours[1]).toEqual(defaults.hours[0])
  expect(defaults.blocks).toHaveLength(1)
})
function Dashboard() {
  const [calls, set] = useState(initialCalls)
  return (
    <ToastProvider>
      <Calls calls={calls} setCalls={set} manage={() => {}} />
    </ToastProvider>
  )
}
it('moves accepted and declined requests to the correct lists', async () => {
  const user = userEvent.setup()
  render(<Dashboard />)
  await user.click(firstButton('Accept'))
  expect(button('More for Priya Sharma')).toBeTruthy()
  await user.click(button('Decline'))
  await user.click(button('Decline request'))
  expect(screen.getByText(/all caught up/)).toBeTruthy()
  await user.click(button('Past calls'))
  expect(within(screen.getByRole('dialog')).getByText(/declined/)).toBeTruthy()
})
it('shows the Live badge beside Join now only while the call is live', async () => {
  const user = userEvent.setup()
  render(<Dashboard />)
  expect(screen.queryByText('Live')).toBeNull()
  await user.click(button('Opens at 3:50 PM'))
  await user.click(button('Started 2 min ago'))
  expect(screen.getByText('Live').nextElementSibling).toBe(firstButton('Join now'))
  await user.click(firstButton('Join now'))
  await user.click(button('End call'))
  expect(screen.queryByText('Live')).toBeNull()
})

it('opens the demo join window and ends the selected call', async () => {
  const user = userEvent.setup()
  render(<Dashboard />)
  await user.click(button('Opens at 3:50 PM'))
  await user.click(button('In 10 min'))
  expect(screen.queryByText('Live')).toBeNull()
  await user.click(firstButton('Join now'))
  await user.click(button('End call'))
  expect(screen.queryByText('Kabir Singh')).toBeNull()
})

it('restores a declined request from the refund toast', async () => {
  const user = userEvent.setup()
  render(<Dashboard />)
  await user.click(firstButton('Decline'))
  await user.click(button('Decline request'))
  const toast = within(screen.getByRole('status'))
  expect(toast.getByText('Request declined · Priya is refunded ₹1,500')).toBeTruthy()
  await user.click(toast.getByRole('button', { name: 'Undo' }))
  expect(screen.queryByRole('status')).toBeNull()
  expect(screen.getAllByRole('button', { name: 'Accept' })).toHaveLength(2)
})
