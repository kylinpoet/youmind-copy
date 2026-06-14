import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Zap, Globe, Lock, ArrowRight, Upload, Link2, ExternalLink } from 'lucide-react'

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
                <button onClick={() => nav('/dashboard')} className="text-sm font-medium bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-all cursor-pointer">进入控制台</button>
              ) : (
                <>
                  <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors cursor-pointer">登录</Link>
                  <Link to="/register" className="text-sm font-medium bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-all hover:shadow-lg cursor-pointer">免费注册</Link>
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
              新一代静态网页托管平台
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-gray-900 mb-8 leading-[1.14] md:leading-[1.18]">
              极速托管你的
              <span className="block mt-3 md:mt-4 text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">个人网页与项目</span>
            </h1>
            <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed">
              告别繁琐的服务器配置，上传即生成专属链接。 适合分享给特定对象或作为个人展示。
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link to={user ? '/dashboard' : '/register'} className="px-8 py-4 bg-indigo-600 text-white rounded-xl font-semibold text-lg hover:bg-indigo-700 transition-all hover:shadow-xl hover:-translate-y-0.5 w-full sm:w-56 flex items-center justify-center gap-2">
                开始免费托管 <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/square" className="px-8 py-4 bg-white text-gray-700 border border-gray-200 rounded-xl font-semibold text-lg hover:bg-gray-50 transition-all hover:border-gray-300 w-full sm:w-56 flex items-center justify-center gap-2 cursor-pointer">
                进入社区广场
              </Link>
            </div>
          </div>
          <div className="mt-20 relative mx-auto max-w-5xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
              {[{url:'user2.oweb.cn/resume',label:'个人简历',h:'h-48'},{url:'user3.oweb.cn/app',label:'Web 应用',h:'h-64'},{url:'user4.oweb.cn/blog',label:'个人博客',h:'h-48'}].map((m,i) => (
                <div key={i} className={`relative group transform ${i!==1?'translate-y-8 md:translate-y-12':''} hover:-translate-y-2 transition-transform duration-500 ${i===1?'z-20':'z-10'}`}>
                  <div className="bg-white rounded-lg shadow-2xl overflow-hidden border border-gray-200">
                    <div className="bg-gray-50 border-b border-gray-200 px-3 py-2 flex items-center gap-2">
                      <div className="flex gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-red-400"/><div className="w-2.5 h-2.5 rounded-full bg-yellow-400"/><div className="w-2.5 h-2.5 rounded-full bg-green-400"/></div>
                      <div className="flex-1 bg-white border border-gray-200 rounded text-[10px] text-gray-400 px-2 py-0.5 text-center mx-2 truncate">{m.url}</div>
                    </div>
                    <div className={`${m.h} bg-gray-50 p-4 relative overflow-hidden group-hover:bg-gray-100 transition-colors`}>
                      {i===1 ? (
                        <div className="flex gap-4 mb-4">
                          {[1,2,3].map(n=><div key={n} className="w-1/3 h-20 bg-white rounded-lg shadow-sm opacity-60"/>)}
                        </div>
                      ) : i===2 ? (
                        <>
                          <div className="h-4 w-1/2 bg-gray-300 rounded mb-4"/>
                          <div className="space-y-2"><div className="h-2 w-full bg-gray-200 rounded"/><div className="h-2 w-full bg-gray-200 rounded"/><div className="h-2 w-2/3 bg-gray-200 rounded"/></div>
                          <div className="mt-4 h-20 w-full bg-gray-200 rounded opacity-50"/>
                        </>
                      ) : (
                        <>
                          <div className="w-16 h-16 rounded-full bg-indigo-100 mb-4 mx-auto"/>
                          <div className="h-4 w-3/4 bg-gray-200 rounded mb-2 mx-auto"/>
                          <div className="h-3 w-1/2 bg-gray-200 rounded mx-auto"/>
                          <div className="mt-6 flex gap-2 justify-center"><div className="h-8 w-8 rounded bg-gray-200"/><div className="h-8 w-8 rounded bg-gray-200"/><div className="h-8 w-8 rounded bg-gray-200"/></div>
                        </>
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
            <h2 className="text-3xl font-bold text-gray-900">仅需三步，即刻上线</h2>
            <p className="mt-4 text-gray-600">摒弃复杂的 CI/CD 配置，回归最简单的发布方式</p>
          </div>
          <div className="grid md:grid-cols-3 gap-12 relative">
            <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-indigo-100 -z-10"/>
            {[{icon:'📂',t:'1. 上传文件',d:'将你的 HTML/CSS/JS 文件打包成 ZIP，点击上传按钮，或直接拖拽到控制台。'},{icon:'⚡️',t:'2. 自动部署',d:'系统自动解压、配置 SSL 证书并分发到边缘节点，全程仅需几秒钟。'},{icon:'🔗',t:'3. 获得链接',d:'生成专属私密链接（如 username.oweb.cn/project），全球皆可访问。'}].map((s,i) => (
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
            <h2 className="text-3xl font-bold text-gray-900 mb-4">为什么选择 OWeb？</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">专为开发者打造的轻量级托管服务，剔除一切繁杂配置，回归纯粹的部署体验。</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[{icon:<Zap/>,t:'秒级部署',d:'支持 ZIP 压缩包一键上传，后端自动解压并部署。无论是静态 HTML 还是 React/Vue 构建产物，瞬间上线。'},{icon:<Globe/>,t:'专属子域名',d:'每个用户拥有独立的二级域名空间（如 username.oweb.cn），让你的项目拥有专业且易记的访问地址。'},{icon:<Lock/>,t:'隐私优先',d:'只有你分享链接的对象才能访问,非常适合内部测试、个人简历或私密项目。'}].map((f,i) => (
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
          <h2 className="text-4xl font-bold mb-6">准备好发布你的下一个想法了吗？</h2>
          <p className="text-xl text-gray-300 mb-10">加入 OWeb，体验最纯粹的网页托管服务,仅需几秒钟即可开始。</p>
          <Link to="/register" className="px-10 py-4 bg-white text-gray-900 rounded-xl font-bold text-lg hover:bg-gray-100 transition-colors shadow-xl cursor-pointer inline-block">立即免费注册</Link>
        </div>
      </section>

      <footer className="bg-gray-50 border-t border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gray-900 rounded-md flex items-center justify-center"><Zap className="w-3 h-3 text-white"/></div>
            <span className="font-bold text-gray-900">OWeb</span>
          </div>
          <div className="flex gap-8 text-sm text-gray-500">
            {['关于我们','使用文档','隐私政策','联系支持'].map(t=><button key={t} className="hover:text-gray-900 transition-colors cursor-pointer">{t}</button>)}
          </div>
          <div className="text-sm text-gray-400">© 2026 OWeb. All rights reserved.</div>
        </div>
      </footer>
    </div>
  )
}
