# -*- coding: utf-8 -*-
import os

BASE = os.path.dirname(os.path.abspath(__file__))

def wf(rel, content):
    path = os.path.join(BASE, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f'  OK: {rel}')

print('Writing all source files...')

wf('src/main.jsx', r"""import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <App />
    </AuthProvider>
  </BrowserRouter>
)
""")

wf('src/App.jsx', r"""import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import Dashboard from './pages/Dashboard'
import Square from './pages/Square'
import Profile from './pages/Profile'
import Messages from './pages/Messages'

export default function App() {
  const { loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="text-gray-500">\u52a0\u8f7d\u4e2d...</div></div>
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot" element={<ForgotPassword />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/square" element={<Square />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/messages" element={<Messages />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}
""")

wf('src/contexts/AuthContext.jsx', r"""import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (token) {
      fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.ok ? r.json() : Promise.reject())
        .then(data => { setUser(data.user || data); setLoading(false) })
        .catch(() => { localStorage.removeItem('token'); setToken(null); setUser(null); setLoading(false) })
    } else {
      setLoading(false)
    }
  }, [token])

  const login = async (username, password) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || '\u767b\u5f55\u5931\u8d25')
    localStorage.setItem('token', data.token)
    setToken(data.token)
    setUser(data.user || { username: data.username, role: data.role })
    return data
  }

  const register = async (username, password, phone) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, phone })
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || '\u6ce8\u518c\u5931\u8d25')
    localStorage.setItem('token', data.token)
    setToken(data.token)
    setUser(data.user || { username: data.username, role: data.role })
    return data
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
""")

wf('src/pages/Login.jsx', r"""import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const nav = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!username || !password) { setError('\u5fc5\u586b\u9879'); return }
    setLoading(true)
    setError('')
    try {
      await login(username, password)
      nav('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 relative">
      <div className="bg-white p-8 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold mb-6 text-center">\u767b\u5f55</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block mb-1 font-medium">\u7528\u6237\u540d</label>
            <input className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500" name="username" value={username} onChange={e => setUsername(e.target.value)} />
          </div>
          <div className="mb-6">
            <label className="block mb-1 font-medium">\u5bc6\u7801</label>
            <input className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500" type="password" name="password" value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
          <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition cursor-pointer disabled:bg-blue-400">{loading ? '\u767b\u5f55\u4e2d...' : '\u767b\u5f55'}</button>
        </form>
        <p className="mt-4 text-center text-sm">\u8fd8\u6ca1\u6709\u8d26\u53f7\uff1f <Link className="text-blue-600 hover:underline" to="/register">\u6ce8\u518c</Link></p>
        <p className="mt-2 text-center text-sm">\u5fd8\u8bb0\u5bc6\u7801\uff1f<Link className="text-blue-600 hover:underline" to="/forgot">\u901a\u8fc7\u77ed\u4fe1\u9a8c\u8bc1\u7801\u627e\u56de</Link></p>
      </div>
    </div>
  )
}
""")

wf('src/pages/Register.jsx', r"""import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Register() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const nav = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!username || !password || !phone) { setError('\u5fc5\u586b\u9879'); return }
    setLoading(true)
    setError('')
    try {
      await register(username, password, phone)
      nav('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold mb-6 text-center">\u6ce8\u518c</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block mb-1 font-medium">\u7528\u6237\u540d</label>
            <input className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500" value={username} onChange={e => setUsername(e.target.value)} />
          </div>
          <div className="mb-4">
            <label className="block mb-1 font-medium">\u624b\u673a\u53f7</label>
            <input className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500" value={phone} onChange={e => setPhone(e.target.value)} />
          </div>
          <div className="mb-6">
            <label className="block mb-1 font-medium">\u5bc6\u7801</label>
            <input className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500" type="password" value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
          <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition cursor-pointer disabled:bg-blue-400">{loading ? '\u6ce8\u518c\u4e2d...' : '\u6ce8\u518c'}</button>
        </form>
        <p className="mt-4 text-center text-sm">\u5df2\u6709\u8d26\u53f7\uff1f<Link className="text-blue-600 hover:underline" to="/login">\u767b\u5f55</Link></p>
      </div>
    </div>
  )
}
""")

wf('src/pages/ForgotPassword.jsx', r"""import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function ForgotPassword() {
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState(1)
  const [message, setMessage] = useState('')

  const sendCode = (e) => {
    e.preventDefault()
    if (!phone) return
    setMessage('\u9a8c\u8bc1\u7801\u5df2\u53d1\u9001\uff08\u6f14\u793a\u6a21\u5f0f\uff09')
    setStep(2)
  }

  const resetPwd = (e) => {
    e.preventDefault()
    setMessage('\u5bc6\u7801\u5df2\u91cd\u7f6e\uff08\u6f14\u793a\u6a21\u5f0f\uff09\uff0c\u8bf7\u91cd\u65b0\u767b\u5f55')
    setStep(3)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold mb-6 text-center">\u627e\u56de\u5bc6\u7801</h2>
        {step === 1 && (
          <form onSubmit={sendCode}>
            <div className="mb-4">
              <label className="block mb-1 font-medium">\u624b\u673a\u53f7</label>
              <input className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500" value={phone} onChange={e => setPhone(e.target.value)} />
            </div>
            <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition cursor-pointer">\u53d1\u9001\u9a8c\u8bc1\u7801</button>
          </form>
        )}
        {step === 2 && (
          <form onSubmit={resetPwd}>
            <div className="mb-4">
              <label className="block mb-1 font-medium">\u9a8c\u8bc1\u7801</label>
              <input className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500" value={code} onChange={e => setCode(e.target.value)} />
            </div>
            <div className="mb-4">
              <label className="block mb-1 font-medium">\u65b0\u5bc6\u7801</label>
              <input className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500" type="password" />
            </div>
            <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition cursor-pointer">\u91cd\u7f6e\u5bc6\u7801</button>
          </form>
        )}
        {step === 3 && (
          <div className="text-center">
            <p className="text-green-600 mb-4">{message || '\u64cd\u4f5c\u6210\u529f'}</p>
            <Link to="/login" className="text-blue-600 hover:underline">\u8fd4\u56de\u767b\u5f55</Link>
          </div>
        )}
        {message && step < 3 && <p className="mt-4 text-sm text-center text-gray-600">{message}</p>}
        <p className="mt-4 text-center text-sm"><Link className="text-blue-600 hover:underline" to="/login">\u8fd4\u56de\u767b\u5f55</Link></p>
      </div>
    </div>
  )
}
""")

print('Part 1 done. Writing more files...')