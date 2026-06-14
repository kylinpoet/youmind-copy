import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Bell, User, LogOut, Search, LayoutGrid, List, QrCode, Download, Trash2, ExternalLink, Globe, Shield } from 'lucide-react'

const ICON_COLORS = ['bg-teal-500','bg-violet-500','bg-rose-500','bg-amber-500','bg-cyan-500','bg-indigo-500','bg-emerald-500','bg-pink-500']

export default function Dashboard() {
  const { user, token, logout } = useAuth()
  const nav = useNavigate()
  const [projects, setProjects] = useState([])
  const [search, setSearch] = useState('')
  const [view, setView] = useState('grid')
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef()

  useEffect(() => {
    if (!user) { nav('/login'); return }
    loadProjects()
  }, [user])

  const loadProjects = async () => {
    try {
      const res = await fetch('/api/projects', { headers: { Authorization: `Bearer ${token}` } })
      if (res.ok) { const data = await res.json(); setProjects(data.projects || data || []) }
    } catch {}
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    const file = fileRef.current?.files[0]
    if (!file || !name) return
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    fd.append('name', name)
    fd.append('description', desc)
    try {
      const res = await fetch('/api/projects/upload', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd })
      if (res.ok) { setName(''); setDesc(''); if(fileRef.current) fileRef.current.value=''; loadProjects() }
    } catch {} finally { setUploading(false) }
  }

  const deleteProject = async (id) => {
    if (!confirm('确定删除？')) return
    await fetch(`/api/projects/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
    loadProjects()
  }

  const toggleVisibility = async (id, current) => {
    await fetch(`/api/projects/${id}/visibility`, { method: 'PATCH', headers: { 'Content-Type':'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ isPublic: !current }) })
    loadProjects()
  }

  const filtered = projects.filter(p => p.name?.toLowerCase().includes(search.toLowerCase()))
  const fmtDate = d => { if(!d) return ''; const dt = new Date(d); return `${dt.getFullYear()}/${dt.getMonth()+1}/${dt.getDate()}` }
  const fmtSize = b => { if(!b) return '0 B'; const u = ['B','KB','MB','GB']; let i=0; let s=b; while(s>=1024 && i<u.length-1){s/=1024;i++} return s.toFixed(i?2:0)+' '+u[i] }

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow p-4 flex justify-between items-center sticky top-0 z-10">
        <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">网站托管</h1>
        <div className="flex items-center gap-4">
          <Link to="/messages" className="p-2 text-gray-600 hover:text-blue-600 transition relative cursor-pointer" title="通知"><Bell size={20}/></Link>
          <Link to="/messages" className="text-blue-600 hover:text-blue-700 transition text-sm cursor-pointer">站内信</Link>
          {user.role === 'ADMIN' && <Link to="/admin" className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 transition cursor-pointer" title="后台管理"><Shield size={18}/> <span className="hidden md:inline">后台管理</span></Link>}
          <span className="text-gray-600 hidden md:inline">欢迎, <strong>{user.username}</strong></span>
          <Link to="/profile" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 transition cursor-pointer" title="个人中心"><User size={18}/> <span className="hidden md:inline">个人中心</span></Link>
          <div className="h-4 w-px bg-gray-300 mx-1 hidden md:block"/>
          <button onClick={()=>{logout();nav('/')}} className="flex items-center gap-2 text-red-600 hover:text-red-700 transition cursor-pointer" title="退出登录"><LogOut size={18}/> <span className="hidden md:inline">退出登录</span></button>
        </div>
      </nav>

      <div className="container mx-auto p-4 max-w-6xl">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 mb-8">
          <h2 className="text-lg font-semibold mb-4 text-gray-800">上传新项目</h2>
          <form onSubmit={handleUpload} className="flex flex-col md:flex-row gap-4 items-start md:items-end">
            <div className="flex-1 w-full md:w-auto">
              <label className="block text-sm font-medium mb-1 text-gray-700">项目名称 (Slug)</label>
              <input placeholder="my-site" className="border p-2 rounded w-full focus:ring-2 focus:ring-blue-500 outline-none" value={name} onChange={e=>setName(e.target.value)} />
            </div>
            <div className="flex-1 w-full md:w-auto">
              <label className="block text-sm font-medium mb-1 text-gray-700">描述</label>
              <input placeholder="My awesome site" className="border p-2 rounded w-full focus:ring-2 focus:ring-blue-500 outline-none" value={desc} onChange={e=>setDesc(e.target.value)} />
            </div>
            <div className="flex-1 w-full md:w-auto">
              <label className="block text-sm font-medium mb-1 text-gray-700">项目文件</label>
              <input ref={fileRef} accept=".html,.zip" className="border p-2 rounded w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 file:cursor-pointer cursor-pointer" type="file" />
            </div>
            <button type="submit" disabled={uploading} className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-blue-400 transition w-full md:w-auto whitespace-nowrap cursor-pointer disabled:cursor-not-allowed">{uploading ? '上传中...' : '上传'}</button>
          </form>
          <p className="text-xs text-gray-500 mt-3">上传单个 .html 文件或 .zip 压缩包 (请确保包含 index.html)。</p>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <h2 className="text-xl font-semibold text-gray-800">我的项目</h2>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <input placeholder="搜索项目..." className="pl-9 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none w-full" value={search} onChange={e=>setSearch(e.target.value)} />
              <Search size={18} className="absolute left-3 top-2.5 text-gray-400"/>
            </div>
            <div className="flex bg-white rounded-lg border border-gray-200 p-1">
              <button onClick={()=>setView('grid')} className={`p-2 rounded cursor-pointer ${view==='grid'?'bg-blue-100 text-blue-600':'text-gray-500 hover:bg-gray-100'}`} title="Grid View"><LayoutGrid size={20}/></button>
              <button onClick={()=>setView('list')} className={`p-2 rounded cursor-pointer ${view==='list'?'bg-blue-100 text-blue-600':'text-gray-500 hover:bg-gray-100'}`} title="List View"><List size={20}/></button>
            </div>
          </div>
        </div>

        <div className={view==='grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'flex flex-col gap-4'}>
          {filtered.map((p,i) => {
            const color = ICON_COLORS[i % ICON_COLORS.length]
            const visitUrl = `http://localhost:3001/sites/${user.username}/${p.name}`
            return (
              <div key={p.id} className="bg-white p-5 rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition group">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className={`w-12 h-12 text-lg ${color} text-white rounded-lg flex items-center justify-center font-bold shadow-sm`}>{(p.name||'?')[0].toUpperCase()}</div>
                    <div className="overflow-hidden">
                      <div className="flex items-center gap-2"><h3 className="font-bold text-lg text-gray-900 truncate" title={p.name}>{p.name}</h3></div>
                      <span className="text-xs text-gray-400">{fmtSize(p.size)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button className="text-gray-300 hover:text-indigo-600 transition p-1 cursor-pointer" title="分享二维码"><QrCode size={18}/></button>
                    <a href={`/api/projects/${p.id}/download`} className="text-gray-300 hover:text-blue-500 transition p-1 cursor-pointer" title="下载"><Download size={18}/></a>
                    <button onClick={()=>deleteProject(p.id)} className="text-gray-300 hover:text-red-500 transition p-1 cursor-pointer" title="删除"><Trash2 size={18}/></button>
                  </div>
                </div>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2 h-10">{p.description || '暂无描述'}</p>
                <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400 text-xs">{fmtDate(p.createdAt)}</span>
                    <button onClick={()=>toggleVisibility(p.id, p.isPublic)} className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded transition cursor-pointer ${p.isPublic ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                      <Globe size={12}/>{p.isPublic ? '公开' : '私有'}
                    </button>
                  </div>
                  <a href={visitUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline cursor-pointer">访问网站 <ExternalLink size={14}/></a>
                </div>
              </div>
            )
          })}
          {filtered.length === 0 && <div className="col-span-full text-center text-gray-400 py-12">暂无项目</div>}
        </div>
      </div>
    </div>
  )
}
