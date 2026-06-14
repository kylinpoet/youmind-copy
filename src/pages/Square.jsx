import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { ArrowLeft, LayoutDashboard, Search, Filter, Eye, Heart } from 'lucide-react'

const GRADIENTS = [
  'linear-gradient(135deg, rgb(168,229,240), rgb(82,96,224))',
  'linear-gradient(135deg, rgb(252,165,165), rgb(167,139,250))',
  'linear-gradient(135deg, rgb(134,239,172), rgb(59,130,246))',
  'linear-gradient(135deg, rgb(253,186,116), rgb(239,68,68))',
  'linear-gradient(135deg, rgb(196,181,253), rgb(251,146,60))',
  'linear-gradient(135deg, rgb(147,197,253), rgb(196,181,253))',
]

export default function Square() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('latest')

  useEffect(() => {
    fetch('/api/square')
      .then(r => r.ok ? r.json() : [])
      .then(data => setItems(data.projects || data || []))
      .catch(() => {})
  }, [])

  const filtered = items
    .filter(p => p.name?.toLowerCase().includes(search.toLowerCase()) || p.username?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sort === 'popular') return (b.likes||0) - (a.likes||0)
      if (sort === 'views') return (b.views||0) - (a.views||0)
      return new Date(b.createdAt) - new Date(a.createdAt)
    })

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Link to="/" className="text-gray-500 hover:text-gray-900 cursor-pointer"><ArrowLeft size={20}/></Link>
              <h1 className="text-xl font-bold text-gray-900">社区广场</h1>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/dashboard" className="flex items-center gap-1.5 px-4 py-1.5 bg-blue-600 text-white rounded-full text-sm hover:bg-blue-700 transition shadow-sm hover:shadow cursor-pointer">控制台 <LayoutDashboard size={14}/></Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div className="relative w-full md:w-96">
            <input placeholder="搜索项目..." className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={search} onChange={e=>setSearch(e.target.value)} />
            <Search size={18} className="absolute left-3 top-2.5 text-gray-400"/>
          </div>
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-gray-500"/>
            <select className="border border-gray-300 rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer" value={sort} onChange={e=>setSort(e.target.value)}>
              <option value="latest">最新发布</option>
              <option value="popular">最多点赞</option>
              <option value="views">最多访问</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((p, i) => (
            <div key={p.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md hover:-translate-y-1 transition-all cursor-pointer group">
              <div className="h-40 w-full flex items-center justify-center text-white text-4xl font-bold uppercase select-none" style={{background: GRADIENTS[i % GRADIENTS.length]}}>
                {(p.name||'??').substring(0,2)}
              </div>
              <div className="p-4">
                <h3 className="font-bold text-gray-900 truncate mb-1 group-hover:text-blue-600 transition">{p.name}</h3>
                <p className="text-xs text-gray-500 line-clamp-2 h-8 mb-4">{p.description || '暂无简介'}</p>
                <div className="flex items-center justify-between text-xs text-gray-400 border-t border-gray-50 pt-3">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-bold text-[10px]">{(p.username||'?')[0].toUpperCase()}</div>
                    <span className="truncate max-w-[80px]">{p.username}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1"><Eye size={12}/> {p.views||0}</span>
                    <span className="flex items-center gap-1 text-pink-500"><Heart size={12} className="fill-pink-500"/> {p.likes||0}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <div className="col-span-full text-center text-gray-400 py-12">暂无公开项目</div>}
        </div>
      </main>
    </div>
  )
}
