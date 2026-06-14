import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function ForgotPassword() {
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState(1)
  const [message, setMessage] = useState('')

  const sendCode = (e) => {
    e.preventDefault()
    if (!phone) return
    setMessage('验证码已发送（演示模式）')
    setStep(2)
  }

  const resetPwd = (e) => {
    e.preventDefault()
    setMessage('密码已重置（演示模式），请重新登录')
    setStep(3)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold mb-6 text-center">找回密码</h2>
        {step === 1 && (
          <form onSubmit={sendCode}>
            <div className="mb-4">
              <label className="block mb-1 font-medium">手机号</label>
              <input className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500" value={phone} onChange={e => setPhone(e.target.value)} />
            </div>
            <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition cursor-pointer">发送验证码</button>
          </form>
        )}
        {step === 2 && (
          <form onSubmit={resetPwd}>
            <div className="mb-4">
              <label className="block mb-1 font-medium">验证码</label>
              <input className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500" value={code} onChange={e => setCode(e.target.value)} />
            </div>
            <div className="mb-4">
              <label className="block mb-1 font-medium">新密码</label>
              <input className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500" type="password" />
            </div>
            <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition cursor-pointer">重置密码</button>
          </form>
        )}
        {step === 3 && (
          <div className="text-center">
            <p className="text-green-600 mb-4">{message || '操作成功'}</p>
            <Link to="/login" className="text-blue-600 hover:underline">返回登录</Link>
          </div>
        )}
        {message && step < 3 && <p className="mt-4 text-sm text-center text-gray-600">{message}</p>}
        <p className="mt-4 text-center text-sm"><Link className="text-blue-600 hover:underline" to="/login">返回登录</Link></p>
      </div>
    </div>
  )
}
