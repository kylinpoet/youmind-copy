import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { User, Smartphone, Clock, FileText, HardDrive, KeyRound, Lock } from 'lucide-react'

export default function Profile() {
  const { user, token } = useAuth()
  const nav = useNavigate()
  const [profile, setProfile] = useState(null)
  const [stats, setStats] = useState({ projectCount: 0, totalSize: 0 })
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [changingPassword, setChangingPassword] = useState(false)

  useEffect(() => {
    if (!user) { nav('/login'); return }
    fetch('/api/profile', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : null)
      .then(data => { if(data) { setProfile(data.user || data); setStats({ projectCount: data.projectCount||0, totalSize: data.totalSize||0 }) } })
      .catch(() => {})
  }, [user, token])

  if (!user) return null
  const p = profile || user
  const fmtDate = d => { if(!d) return ''; const dt = new Date(d); return `${dt.getFullYear()}/${dt.getMonth()+1}/${dt.getDate()}` }
  const fmtSize = b => { if(!b) return '0 B'; const u = ['B','KB','MB','GB']; let i=0; let s=b; while(s>=1024 && i<u.length-1){s/=1024;i++} return s.toFixed(i?2:0)+' '+u[i] }
  const maskPhone = ph => { if(!ph) return ''; return ph.substring(0,3)+'****'+ph.substring(7) }

  const changePassword = async (e) => {
    e.preventDefault()
    setPasswordMessage('')
    setPasswordError('')

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('请填写完整密码信息')
      return
    }
    if (newPassword.length < 6) {
      setPasswordError('新密码至少需要 6 位')
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('两次输入的新密码不一致')
      return
    }

    setChangingPassword(true)
    try {
      const res = await fetch('/api/profile/password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ currentPassword, newPassword })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || '修改失败')

      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordMessage('密码已修改')
    } catch (err) {
      setPasswordError(err.message)
    } finally {
      setChangingPassword(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><User size={24} className="text-blue-600"/> 个人中心</h1>
          <button onClick={() => nav('/dashboard')} className="text-gray-600 hover:text-gray-900 px-4 py-2 rounded bg-white border border-gray-200 shadow-sm hover:bg-gray-50 transition cursor-pointer">返回控制台</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 md:col-span-1">
            <div className="flex flex-col items-center text-center pb-6 border-b border-gray-100">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center text-3xl font-bold text-blue-600 mb-4 shadow-inner">
                {(p.username||'?')[0].toUpperCase()}
              </div>
              <h2 className="text-2xl font-bold text-gray-800">{p.username}</h2>
              <span className="mt-2 px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">{p.role === 'ADMIN' ? '管理员' : '普通用户'}</span>
            </div>
            <div className="pt-6 space-y-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500 flex items-center gap-2"><Smartphone size={14}/> 手机号</span>
                <span className="text-gray-900 font-medium font-mono">{maskPhone(p.phone) || '未绑定'}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500 flex items-center gap-2"><Clock size={14}/> 注册时间</span>
                <span className="text-gray-900 font-medium">{fmtDate(p.createdAt)}</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center gap-3 hover:shadow-md transition-shadow">
              <div className="p-3 bg-indigo-50 rounded-full text-indigo-600"><FileText size={24}/></div>
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-900">{stats.projectCount}</div>
                <div className="text-sm text-gray-500 font-medium mt-1">项目数量</div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center gap-3 hover:shadow-md transition-shadow">
              <div className="p-3 bg-emerald-50 rounded-full text-emerald-600"><HardDrive size={24}/></div>
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-900">{fmtSize(stats.totalSize)}</div>
                <div className="text-sm text-gray-500 font-medium mt-1">已用空间</div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center gap-3 hover:shadow-md transition-shadow">
              <div className="p-3 bg-amber-50 rounded-full text-amber-600"><User size={24}/></div>
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-900">{p.role === 'ADMIN' ? '管理员' : '用户'}</div>
                <div className="text-sm text-gray-500 font-medium mt-1">账户类型</div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-5">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><KeyRound size={20}/></div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">修改密码</h2>
              <p className="text-sm text-gray-500 mt-0.5">为了账号安全，请先输入当前密码。</p>
            </div>
          </div>

          <form onSubmit={changePassword} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">当前密码</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-3 text-gray-400"/>
                <input type="password" value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)} className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">新密码</label>
              <input type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">确认新密码</label>
              <input type="password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="md:col-span-3 flex flex-col sm:flex-row sm:items-center gap-3">
              <button disabled={changingPassword} className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 disabled:bg-blue-300 transition cursor-pointer disabled:cursor-not-allowed">
                {changingPassword ? '修改中...' : '保存新密码'}
              </button>
              {passwordMessage && <span className="text-sm text-green-600">{passwordMessage}</span>}
              {passwordError && <span className="text-sm text-red-600">{passwordError}</span>}
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
