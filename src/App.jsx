import { useEffect, useState } from 'react'
import Hero from './Hero'
import Learn from './Learn'
import LearnDetail from './LearnDetail'
import './App.css'

/* 轻量哈希路由：#/ 或空 -> 首页 Hero；#/learn（兼容旧 #/portfolio）-> 个人文档列表（大屏全栈踩坑修复）；
   #/learn/{id} -> 问题详情页（id 对照 learnDocs.js 里写死的详情内容） */
function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '')
  if (hash === 'learn' || hash === 'portfolio') return { page: 'learn' }
  const m = hash.match(/^learn\/([a-z0-9-]+)$/)
  if (m) return { page: 'doc', id: m[1] }
  return { page: 'home' }
}

function App() {
  const [route, setRoute] = useState(currentRoute)

  useEffect(() => {
    const onHashChange = () => {
      setRoute(currentRoute())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  if (route.page === 'learn') return <Learn />
  if (route.page === 'doc') return <LearnDetail key={route.id} id={route.id} />
  return <Hero />
}

export default App
