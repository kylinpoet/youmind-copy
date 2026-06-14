# -*- coding: utf-8 -*-
import os
BASE = os.path.dirname(os.path.abspath(__file__))
def wf(rel, content):
    path = os.path.join(BASE, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f'  OK: {rel}')

wf('src/pages/Landing.jsx', """import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Zap, Globe, Lock, ArrowRight } from 'lucide-react'

export default function Landing() {
  const { user } = useAuth()
  const nav = useNavigate()
  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans">
      <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl tracking-tight text-gray-900">OWeb</span>
            </div>
            <div className="flex items-center gap-4">
              {user ? (
                <button onClick={() => nav('/dashboard')} className="text-sm font-medium bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-all cursor-pointer">\u8fdb\u5165\u63a7\u5236\u53f0</button>
              ) : (
                <>
                  <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors cursor-pointer">\u767b\u5f55</Link>
                  <Link to="/register" className="text-sm font-medium bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-all hover:shadow-lg cursor-pointer">\u514d\u8d39\u6ce8\u518c</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <section className="pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-indigo-50/50 rounded-full blur-3xl -z-10 opacity-60" />
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-sm font-medium mb-8">
              <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" /><span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500" /></span>
              \u65b0\u4e00\u4ee3\u9759\u6001\u7f51\u9875\u6258\u7ba1\u5e73\u53f0
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-gray-900 mb-8 leading-tight">
              \u6781\u901f\u6258\u7ba1\u4f60\u7684<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">\u4e2a\u4eba\u7f51\u9875\u4e0e\u9879\u76ee</span>
            </h1>
            <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed">
              \u544a\u522b\u7e41\u7410\u7684\u670d\u52a1\u5668\u914d\u7f6e\uff0c\u4e0a\u4f20\u5373\u751f\u6210\u4e13\u5c5e\u94fe\u63a5\u3002\u9002\u5408\u5206\u4eab\u7ed9\u7279\u5b9a\u5bf9\u8c61\u6216\u4f5c\u4e3a\u4e2a\u4eba\u5c55\u793a\u3002
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link to={user ? '/dashboard' : '/register'} className="px-8 py-4 bg-indigo-600 text-white rounded-xl font-semibold text-lg hover:bg-indigo-700 transition-all hover:shadow-xl hover:-translate-y-0.5 w-full sm:w-auto flex items-center justify-center gap-2">
                \u5f00\u59cb\u514d\u8d39\u6258\u7ba1<ArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/square" className="px-8 py-4 bg-white text-gray-700 border border-gray-200 rounded-xl font-semibold text-lg hover:bg-gray-50 transition-all hover:border-gray-300 w-full sm:flex items-center justify-center gap-2 cursor-pointer">
                \u8fdb\u5165\u793e\u533a\u5e7f\u573a
              </Link>
            </div>
          </div>
          <div className="mt-20 relative mx-auto max-w-5xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
              {[{url:'user2.oweb.cn/resume',label:'\u4e2a\u4eba\u7b80\u5386',h:'h-48'},{url:'user3.oweb.cn/app',label:'Web \u5e94\u7528',h:'h-64'},{url:'user4.oweb.cn/blog',label:'\u4e2a\u4eba\u535a\u5ba2',h:'h-48'}].map((m,i) => (
                <div key={i} className={`relative group transform ${i!==1?'translate-y-8 md:translate-y-12':''} hover:-translate-y-2 transition-transform duration-500 ${i===1?'z-20':'z-10'}`}>
                  <div className="bg-white rounded-lg shadow-2xl overflow-hidden border border-gray-200">
                    <div className="bg-gray-50 border-b border-gray-200 px-3 py-2 flex items-center gap-2">
                      <div className="flex gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-red-400"/><div className="w-2.5 h-2.5 rounded-full bg-yellow-400"/><div className="w-2.5 h-2.5 rounded-full bg-green-400"/></div>
                      <div className="flex-1 bg-white border border-gray-200 rounded text-[10px] text-gray-400 px-2 py-0.5 text-center mx-2 truncate">{m.url}</div>
                    </div>
                    <div className={`${m.h} bg-gray-50 p-4 relative overflow-hidden group-hover:bg-gray-100 transition-colors`}>
                      {i===1 ? (
                        <div className="flex gap-4 mb-4">{[1,2,3].map(n=><div key={n} className="w-1/3 h-20 bg-white rounded-lg shadow-sm opacity-60"/>)}</div>
                      ) : i===2 ? (
                        <><div className="h-4 w-1/2 bg-gray-300 rounded mb-4"/><div className="space-y-2"><div className="h-2 w-full bg-gray-200 rounded"/><div className="h-2 w-full bg-gray-200 rounded"/><div className="h-2 w-2/3 bg-gray-200 rounded"/></div><div className="mt-4 h-20 w-full bg-gray-200 rounded opacity-50"/></>
                      ) : (
                        <><div className="w-16 h-16 rounded-full bg-indigo-100 mb-4 mx-auto"/><div className="h-4 w-3/4 bg-gray-200 rounded mb-2 mx-auto"/><div className="h-3 w-1/2 bg-gray-200 rounded mx-auto"/><div className="mt-6 flex gap-2 justify-center"><div className="h-8 w-8 rounded bg-gray-200"/><div className="h-8 w-8 rounded bg-gray-200"/><div className="h-8 w-8 rounded bg-gray-200"/></div></>
                      )}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/5 transition-colors">
                        <span className="opacity-0 group-hover:opacity-100 bg-white px-3 py-1 rounded-full text-xs font-medium shadow-sm transform translate-y-2 group-hover:translate-y-0 transition-all">{m.label}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900">\u4ec5\u9700\u4e09\u6b65\uff0c\u5373\u523b\u4e0a\u7ebf</h2>
            <p className="mt-4 text-gray-600">\u6452\u5f03\u590d\u6742\u7684 CI/CD \u914d\u7f6e\uff0c\u56de\u5f52\u6700\u7b80\u5355\u7684\u53d1\u5e03\u65b9\u5f0f</p>
          </div>
          <div className="grid md:grid-cols-3 gap-12 relative">
            <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-indigo-100 -z-10"/>
            {[{icon:'\ud83d\udce4',t:'1. \u4e0a\u4f20\u6587\u4ef6',d:'\u5c06\u4f60\u7684 HTML/CSS/JS \u6587\u4ef6\u6253\u5305\u6210 ZIP\uff0c\u70b9\u51fb\u4e0a\u4f20\u6309\u94ae\uff0c\u6216\u76f4\u63a5\u62d6\u62fd\u5230\u63a7\u5236\u53f0\u3002'},{icon:'\u26a1\ufe0f',t:'2. \u81ea\u52a8\u90e8\u7f72',d:'\u7cfb\u7edf\u81ea\u52a8\u89e3\u538b\u3001\u914d\u7f6e SSL \u8bc1\u4e66\u5e76\u5206\u53d1\u5230\u8fb9\u7f18\u8282\u70b9\uff0c\u5168\u7a0b\u4ec5\u9700\u51e0\u79d2\u949f\u3002'},{icon:'\ud83d\udce8',t:'3. \u83b7\u5f97\u94fe\u63a5',d:'\u751f\u6210\u4e13\u5c5e\u79c1\u5bc6\u94fe\u63a5\uff08\u5982 username.oweb.cn/project\uff09\uff0c\u5168\u7403\u7686\u53ef\u8bbf\u95ee\u3002'}].map((s,i) => (
              <div key={i} className="relative flex flex-col items-center text-center">
                <div className="w-24 h-24 bg-white border-2 border-indigo-100 rounded-full flex items-center justify-center mb-6 shadow-sm z-10"><span className="text-4xl">{s.icon}</span></div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{s.t}</h3>
                <p className="text-gray-600 leading-relaxed max-w-xs">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">\u4e3a\u4ec0\u4e48\u9009\u62e9 OWeb\uff1f</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">\u4e13\u4e3a\u5f00\u53d1\u8005\u6253\u9020\u7684\u8f7b\u91cf\u7ea7\u6258\u7ba1\u670d\u52a1\uff0c\u5254\u9664\u4e00\u5207\u7e41\u6742\u914d\u7f6e\uff0c\u56de\u5f52\u7eaf\u7cb9\u7684\u90e8\u7f72\u4f53\u9a8c\u3002</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[{icon:<Zap/>,t:'\u79d2\u7ea7\u90e8\u7f72',d:'\u652f\u6301 ZIP \u538b\u7f29\u5305\u4e00\u952e\u4e0a\u4f20\uff0c\u540e\u7aef\u81ea\u52a8\u89e3\u538b\u5e76\u90e8\u7f72\u3002\u65e0\u8bba\u662f\u9759\u6001 HTML \u8fd8\u662f React/Vue \u6784\u5efa\u4ea7\u7269\uff0c\u77ac\u95f4\u4e0a\u7ebf\u3002'},{icon:<Globe/>,t:'\u4e13\u5c5e\u5b50\u57df\u540d',d:'\u6bcf\u4e2a\u7528\u6237\u62e5\u6709\u72ec\u7acb\u7684\u4e8c\u7ea7\u57df\u540d\u7a7a\u95f4\uff08\u5982 username.oweb.cn\uff09\uff0c\u8ba9\u4f60\u7684\u9879\u76ee\u62e5\u6709\u4e13\u4e1a\u4e14\u6613\u8bb0\u7684\u8bbf\u95ee\u5730\u5740\u3002'},{icon:<Lock/>,t:'\u9690\u79c1\u4f18\u5148',d:'\u53ea\u6709\u4f60\u5206\u4eab\u94fe\u63a5\u7684\u5bf9\u8c61\u624d\u80fd\u8bbf\u95ee\uff0c\u975e\u5e38\u9002\u5408\u5185\u90e8\u6d4b\u8bd5\u3001\u4e2a\u4eba\u7b80\u5386\u6216\u79c1\u5bc6\u9879\u76ee\u3002'}].map((f,i) => (
              <div key={i} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 mb-6">{f.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{f.t}</h3>
                <p className="text-gray-600 leading-relaxed">{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-gray-900 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600 rounded-full blur-[100px] opacity-20 translate-x-1/2 -translate-y-1/2"/>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-600 rounded-full blur-[100px] opacity-20 -translate-x-1/2 translate-y-1/2"/>
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl font-bold mb-6">\u51c6\u5907\u597d\u53d1\u5e03\u4f60\u7684\u4e0b\u4e00\u4e2a\u60f3\u6cd5\u4e86\u5417\uff1f</h2>
          <p className="text-xl text-gray-300 mb-10">\u52a0\u5165 OWeb\uff0c\u4f53\u9a8c\u6700\u7eaf\u7cb9\u7684\u7f51\u9875\u6258\u7ba1\u670d\u52a1\uff01\u4ec5\u9700\u51e0\u79d2\u949f\u5373\u53ef\u5f00\u59cb\u3002</p>
          <Link to="/register" className="px-10 py-4 bg-white text-gray-900 rounded-xl font-bold text-lg hover:bg-gray-100 transition-colors shadow-xl cursor-pointer inline-block">\u7acb\u5373\u514d\u8d39\u6ce8\u518c</Link>
        </div>
      </section>

      <footer className="bg-gray-50 border-t border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gray-900 rounded-md flex items-center justify-center"><Zap className="w-3 h-3 text-white"/></div>
            <span className="font-bold text-gray-900">OWeb</span>
          </div>
          <div className="flex gap-8 text-sm text-gray-500">
            {['\u5173\u4e8e\u6211\u4eec','\u4f7f\u7528\u6587\u6863','\u9690\u79c1\u653f\u7b56','\u8054\u7cfb\u652f\u6301'].map(t=><button key={t} className="hover:text-gray-900 transition-colors cursor-pointer">{t}</button>)}
          </div>
          <div className="text-sm text-gray-400">\u00a9 2026 OWeb. All rights reserved.</div>
        </div>
      </footer>
    </div>
  )
}
""")

print('Landing.jsx written OK')