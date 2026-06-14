import { useState } from 'react'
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
    if (!username || !password || !phone) { setError('必填项'); return }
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
        <h2 className="text-2xl font-bold mb-6 text-center">注册</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block mb-1 font-medium">用户名</label>
            <input className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500" value={username} onChange={e => setUsername(e.target.value)} />
          </div>
          <div className="mb-4">
            <label className="block mb-1 font-medium">手机号</label>
            <input className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500" value={phone} onChange={e => setPhone(e.target.value)} />
          </div>
          <div className="mb-6">
            <label className="block mb-1 font-medium">密码</label>
            <input className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500" type="password" value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
          <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition cursor-pointer disabled:bg-blue-400">{loading ? '注册中...' : '注册'}</button>
        </form>
        <p className="mt-4 text-center text-sm">已有账号？<Link className="text-blue-600 hover:underline" to="/login">登录</Link></p>
      </div>
    </div>
  )
}
