import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { ArrowLeft, BarChart3, Folder, KeyRound, Megaphone, Shield, Trash2, Users } from 'lucide-react'

export default function Admin() {
  const { user, token } = useAuth()
  const nav = useNavigate()
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [projects, setProjects] = useState([])
  const [tab, setTab] = useState('users')
  const [messageUserId, setMessageUserId] = useState('')
  const [messageTitle, setMessageTitle] = useState('')
  const [messageContent, setMessageContent] = useState('')
  const [resetUser, setResetUser] = useState(null)
  const [resetPassword, setResetPassword] = useState('')
  const [resettingPassword, setResettingPassword] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!user) {
      nav('/login')
      return
    }
    if (user.role !== 'ADMIN') return
    loadAdmin()
  }, [user, token])

  const authHeaders = { Authorization: `Bearer ${token}` }

  const loadAdmin = async () => {
    const [statsRes, usersRes, projectsRes] = await Promise.all([
      fetch('/api/admin/stats', { headers: authHeaders }),
      fetch('/api/admin/users', { headers: authHeaders }),
      fetch('/api/admin/projects', { headers: authHeaders })
    ])

    if (statsRes.ok) setStats(await statsRes.json())
    if (usersRes.ok) setUsers((await usersRes.json()).users || [])
    if (projectsRes.ok) setProjects((await projectsRes.json()).projects || [])
  }

  const fmtSize = (bytes) => {
    if (!bytes) return '0 B'
    const units = ['B', 'KB', 'MB', 'GB']
    let size = bytes
    let idx = 0
    while (size >= 1024 && idx < units.length - 1) {
      size /= 1024
      idx += 1
    }
    return `${size.toFixed(idx ? 2 : 0)} ${units[idx]}`
  }

  const fmtDate = (value) => {
    if (!value) return ''
    return new Date(value).toLocaleString()
  }

  const updateUserRole = async (id, role) => {
    await fetch(`/api/admin/users/${id}/role`, {
      method: 'PATCH',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ role })
    })
    loadAdmin()
  }

  const deleteUser = async (id) => {
    if (!confirm('确定删除这个用户及其所有项目吗？')) return
    const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE', headers: authHeaders })
    if (!res.ok) setNotice((await res.json()).error || '删除失败')
    loadAdmin()
  }

  const startResetPassword = (item) => {
    setNotice('')
    setResetUser(item)
    setResetPassword('')
  }

  const resetUserPassword = async (event) => {
    event.preventDefault()
    if (!resetUser) return
    setNotice('')

    if (resetPassword.length < 6) {
      setNotice('新密码至少需要 6 位')
      return
    }

    setResettingPassword(true)
    try {
      const res = await fetch(`/api/admin/users/${resetUser.id}/password`, {
        method: 'PATCH',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: resetPassword })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || '重置失败')

      setNotice(`已重置 ${resetUser.username} 的密码`)
      setResetUser(null)
      setResetPassword('')
    } catch (err) {
      setNotice(err.message)
    } finally {
      setResettingPassword(false)
    }
  }

  const toggleProjectVisibility = async (project) => {
    await fetch(`/api/admin/projects/${project.id}/visibility`, {
      method: 'PATCH',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublic: !project.isPublic })
    })
    loadAdmin()
  }

  const deleteProject = async (id) => {
    if (!confirm('确定删除这个项目吗？')) return
    await fetch(`/api/admin/projects/${id}`, { method: 'DELETE', headers: authHeaders })
    loadAdmin()
  }

  const sendMessage = async (event) => {
    event.preventDefault()
    setNotice('')
    const res = await fetch('/api/admin/messages', {
      method: 'POST',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: messageUserId, title: messageTitle, content: messageContent })
    })

    if (res.ok) {
      setNotice('站内信已发送')
      setMessageTitle('')
      setMessageContent('')
    } else {
      setNotice((await res.json()).error || '发送失败')
    }
  }

  if (!user) return null

  if (user.role !== 'ADMIN') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-8 max-w-md text-center">
          <Shield className="w-10 h-10 mx-auto text-gray-300 mb-4" />
          <h1 className="text-xl font-bold text-gray-900 mb-2">需要管理员权限</h1>
          <p className="text-gray-500 mb-6">当前账号没有访问后台管理的权限。</p>
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800">
            <ArrowLeft size={16} /> 返回控制台
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="text-gray-500 hover:text-gray-900">
              <ArrowLeft size={20} />
            </Link>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Shield size={22} className="text-blue-600" /> 后台管理
            </h1>
          </div>
          <span className="text-sm text-gray-500">管理员：{user.username}</span>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: '用户数', value: stats?.userCount ?? 0, icon: <Users size={22} />, color: 'text-blue-600 bg-blue-50' },
            { label: '项目数', value: stats?.projectCount ?? 0, icon: <Folder size={22} />, color: 'text-indigo-600 bg-indigo-50' },
            { label: '公开项目', value: stats?.publicCount ?? 0, icon: <BarChart3 size={22} />, color: 'text-emerald-600 bg-emerald-50' },
            { label: '总空间', value: fmtSize(stats?.totalSize), icon: <Shield size={22} />, color: 'text-amber-600 bg-amber-50' }
          ].map((item) => (
            <div key={item.label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <div className={`w-11 h-11 rounded-lg flex items-center justify-center mb-4 ${item.color}`}>
                {item.icon}
              </div>
              <div className="text-2xl font-bold text-gray-900">{item.value}</div>
              <div className="text-sm text-gray-500 mt-1">{item.label}</div>
            </div>
          ))}
        </div>

        <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
          <div className="border-b border-gray-100 px-4 pt-4">
            <div className="flex gap-2">
              <button onClick={() => setTab('users')} className={`px-4 py-2 rounded-t-lg text-sm font-medium ${tab === 'users' ? 'bg-blue-50 text-blue-700' : 'text-gray-500 hover:text-gray-900'}`}>
                用户管理
              </button>
              <button onClick={() => setTab('projects')} className={`px-4 py-2 rounded-t-lg text-sm font-medium ${tab === 'projects' ? 'bg-blue-50 text-blue-700' : 'text-gray-500 hover:text-gray-900'}`}>
                项目管理
              </button>
              <button onClick={() => setTab('messages')} className={`px-4 py-2 rounded-t-lg text-sm font-medium ${tab === 'messages' ? 'bg-blue-50 text-blue-700' : 'text-gray-500 hover:text-gray-900'}`}>
                站内信
              </button>
            </div>
          </div>

          {notice && <div className="mx-4 mt-4 bg-blue-50 text-blue-700 px-4 py-2 rounded-lg text-sm">{notice}</div>}

          {tab === 'users' && (
            <div>
              {resetUser && (
                <form onSubmit={resetUserPassword} className="m-4 p-4 bg-gray-50 border border-gray-100 rounded-xl flex flex-col md:flex-row md:items-end gap-3">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">为 {resetUser.username} 设置新密码</label>
                    <input type="password" value={resetPassword} onChange={(e) => setResetPassword(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 bg-white" placeholder="至少 6 位" autoFocus />
                  </div>
                  <div className="flex gap-2">
                    <button disabled={resettingPassword} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-blue-300">
                      {resettingPassword ? '重置中...' : '确认重置'}
                    </button>
                    <button type="button" onClick={() => { setResetUser(null); setResetPassword('') }} className="border border-gray-200 bg-white text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50">
                      取消
                    </button>
                  </div>
                </form>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-500">
                    <tr>
                      <th className="text-left p-4 font-medium">用户</th>
                      <th className="text-left p-4 font-medium">手机</th>
                      <th className="text-left p-4 font-medium">角色</th>
                      <th className="text-left p-4 font-medium">项目</th>
                      <th className="text-left p-4 font-medium">空间</th>
                      <th className="text-left p-4 font-medium">注册时间</th>
                      <th className="text-right p-4 font-medium">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((item) => (
                      <tr key={item.id} className="border-t border-gray-100">
                        <td className="p-4 font-medium text-gray-900">{item.username}</td>
                        <td className="p-4 text-gray-500">{item.phone || '-'}</td>
                        <td className="p-4">
                          <select value={item.role} onChange={(e) => updateUserRole(item.id, e.target.value)} className="border border-gray-200 rounded-lg px-2 py-1 bg-white">
                            <option value="USER">普通用户</option>
                            <option value="ADMIN">管理员</option>
                          </select>
                        </td>
                        <td className="p-4 text-gray-600">{item.projectCount}</td>
                        <td className="p-4 text-gray-600">{fmtSize(item.totalSize)}</td>
                        <td className="p-4 text-gray-500">{fmtDate(item.createdAt)}</td>
                        <td className="p-4">
                          <div className="flex justify-end gap-3">
                            <button onClick={() => startResetPassword(item)} className="text-blue-500 hover:text-blue-700" title="重置密码">
                              <KeyRound size={16} />
                            </button>
                            <button onClick={() => deleteUser(item.id)} className="text-red-500 hover:text-red-700 disabled:text-gray-300" disabled={item.id === user.id} title="删除用户">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'projects' && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-500">
                  <tr>
                    <th className="text-left p-4 font-medium">项目</th>
                    <th className="text-left p-4 font-medium">用户</th>
                    <th className="text-left p-4 font-medium">状态</th>
                    <th className="text-left p-4 font-medium">大小</th>
                    <th className="text-left p-4 font-medium">访问</th>
                    <th className="text-left p-4 font-medium">创建时间</th>
                    <th className="text-right p-4 font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project) => (
                    <tr key={project.id} className="border-t border-gray-100">
                      <td className="p-4">
                        <a href={`http://localhost:3001/sites/${project.username}/${project.name}`} target="_blank" rel="noreferrer" className="font-medium text-blue-600 hover:underline">
                          {project.name}
                        </a>
                        <div className="text-xs text-gray-400 mt-1">{project.description || '暂无描述'}</div>
                      </td>
                      <td className="p-4 text-gray-600">{project.username}</td>
                      <td className="p-4">
                        <button onClick={() => toggleProjectVisibility(project)} className={`px-2 py-1 rounded-full text-xs ${project.isPublic ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                          {project.isPublic ? '公开' : '私有'}
                        </button>
                      </td>
                      <td className="p-4 text-gray-600">{fmtSize(project.size)}</td>
                      <td className="p-4 text-gray-600">{project.views || 0}</td>
                      <td className="p-4 text-gray-500">{fmtDate(project.createdAt)}</td>
                      <td className="p-4 text-right">
                        <button onClick={() => deleteProject(project.id)} className="text-red-500 hover:text-red-700">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'messages' && (
            <form onSubmit={sendMessage} className="p-6 max-w-2xl">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">收件人</label>
                <select value={messageUserId} onChange={(e) => setMessageUserId(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 bg-white" required>
                  <option value="">选择用户</option>
                  {users.map((item) => <option key={item.id} value={item.id}>{item.username}</option>)}
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">标题</label>
                <input value={messageTitle} onChange={(e) => setMessageTitle(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2" required />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">内容</label>
                <textarea value={messageContent} onChange={(e) => setMessageContent(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 min-h-28" required />
              </div>
              <button className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                <Megaphone size={16} /> 发送站内信
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  )
}
