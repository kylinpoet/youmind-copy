import { useState } from 'react'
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
    if (!username || !password) { setError('必填项'); return }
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
        <h2 className="text-2xl font-bold mb-6 text-center">登录</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block mb-1 font-medium">用户名</label>
            <input className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500" name="username" value={username} onChange={e => setUsername(e.target.value)} />
          </div>
          <div className="mb-6">
            <label className="block mb-1 font-medium">密码</label>
            <input className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500" type="password" name="password" value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
          <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition cursor-pointer disabled:bg-blue-400">{loading ? '登录中...' : '登录'}</button>
        </form>
        <p className="mt-4 text-center text-sm">还没有账号？ <Link className="text-blue-600 hover:underline" to="/register">注册</Link></p>
        <p className="mt-2 text-center text-sm">忘记密码？<Link className="text-blue-600 hover:underline" to="/forgot">通过短信验证码找回</Link></p>
      </div>
    </div>
  )
}
