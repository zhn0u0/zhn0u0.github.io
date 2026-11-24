import { useEffect, useState } from 'react'
import Hero from './Hero'
import Portfolio from './Portfolio'
import './App.css'

/* 轻量哈希路由：#/ 或空 -> 首页 Hero；#/portfolio -> 作品集空列表页 */
function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '')
  return hash === 'portfolio' ? 'portfolio' : 'home'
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

  return route === 'portfolio' ? <Portfolio /> : <Hero />
}

export default App
