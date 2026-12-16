import { useState } from 'react'
export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    const item = localStorage.getItem(key)
    return item ? (JSON.parse(item) as T) : initial
  })
  function save(next: T) {
    localStorage.setItem(key, JSON.stringify(next))
    setValue(next)
  }
  return [value, save] as const
}
export type Creator = {
  id: string
  first: string
  last: string
  username: string
  photo?: string
  hash?: string
  accent?: string
  font?: string
}
export const demo: Creator = {
  id: 'aanya@example.com',
  first: 'Aanya',
  last: 'Kapoor',
  username: 'aanya',
}
export async function digest(id: string, password: string) {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ])
  const bytes = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: encoder.encode('creators-demo:' + id),
      iterations: 120000,
      hash: 'SHA-256',
    },
    key,
    256,
  )
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
}
