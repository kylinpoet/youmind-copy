import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { ArrowLeft, Bell, Mail, CheckCircle } from 'lucide-react'

export default function Messages() {
  const { user, token } = useAuth()
  const nav = useNavigate()
  const [messages, setMessages] = useState([])
  const [tab, setTab] = useState('notifications')

  useEffect(() => {
    if (!user) { nav('/login'); return }
    fetch('/api/messages', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : [])
      .then(data => setMessages(data.messages || data || []))
      .catch(() => {})
  }, [user, token])

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow p-4 flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button onClick={() => nav('/dashboard')} className="text-gray-500 hover:text-gray-900 cursor-pointer"><ArrowLeft size={20}/></button>
          <h1 className="text-xl font-bold text-gray-800">站内信</h1>
        </div>
      </nav>
      <div className="max-w-4xl mx-auto p-4">
        <div className="flex gap-4 mb-6 border-b border-gray-200 pb-4">
          <button onClick={() => setTab('notifications')} className={`px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${tab==='notifications' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'}`}>
            <span className="flex items-center gap-2"><Bell size={16}/> 通知</span>
          </button>
          <button onClick={() => setTab('messages')} className={`px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${tab==='messages' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'}`}>
            <span className="flex items-center gap-2"><Mail size={16}/> 私信</span>
          </button>
        </div>
        <div className="space-y-4">
          {messages.length === 0 && (
            <div className="text-center py-16">
              <CheckCircle size={48} className="mx-auto text-gray-300 mb-4"/>
              <p className="text-gray-400 text-lg">暂无{tab === 'notifications' ? '通知' : '私信'}</p>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={m.id || i} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-50 rounded-full text-blue-600"><Bell size={16}/></div>
                <div className="flex-1">
                  <p className="text-gray-800 font-medium">{m.title || '系统通知'}</p>
                  <p className="text-gray-600 text-sm mt-1">{m.content || m.message}</p>
                  <span className="text-xs text-gray-400 mt-2 block">{m.createdAt ? new Date(m.createdAt).toLocaleString() : ''}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
