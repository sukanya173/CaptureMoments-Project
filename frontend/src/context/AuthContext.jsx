import { createContext, useContext, useState, useEffect } from 'react'
import { api } from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('cm_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    if (user) localStorage.setItem('cm_user', JSON.stringify(user))
    else localStorage.removeItem('cm_user')
  }, [user])

  async function login(email, password) {
    const data = await api.login({ email, password })
    localStorage.setItem('cm_token', data.token)
    setUser(data.user)
    return data.user
  }

  async function register(payload) {
    const data = await api.register(payload)
    localStorage.setItem('cm_token', data.token)
    setUser(data.user)
    return data.user
  }

  function logout() {
    localStorage.removeItem('cm_token')
    setUser(null)
  }

  function refreshUser(updated) {
    setUser(updated)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
