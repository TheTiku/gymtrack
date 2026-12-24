import { createContext, useContext } from 'react'
import type { Profile } from '@/features/profile/profile'

export interface AccountContextValue {
  owner: string
  profile: Profile
}

export const AccountContext = createContext<AccountContextValue | null>(null)

/** Dueño de los datos y su perfil, ya cargado. Solo dentro de la app. */
export function useAccount() {
  const value = useContext(AccountContext)
  if (!value) throw new Error('useAccount fuera de AccountContext')
  return value
}
