import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react'
import { api } from './api'

interface AuthState {
  owner: boolean
  checked: boolean // false until /api/auth/me has answered
  login: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthState>({
  owner: false,
  checked: false,
  login: async () => {},
  logout: async () => {},
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [owner, setOwner] = useState(false)
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    api.me().then((me) => setOwner(me.owner)).catch(() => setOwner(false)).finally(() => setChecked(true))
  }, [])

  const login = useCallback(async (username: string, password: string) => {
    const me = await api.login(username, password)
    setOwner(me.owner)
  }, [])

  const logout = useCallback(async () => {
    await api.logout().catch(() => undefined)
    setOwner(false)
  }, [])

  return <AuthContext.Provider value={{ owner, checked, login, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
