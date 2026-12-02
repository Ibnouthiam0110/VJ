import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import Header from './components/Header'
import Footer from './components/Footer'
import BottomNav from './components/BottomNav'
import Splash from './components/Splash'
import Home from './pages/Home'
import Bio from './pages/Bio'
import Music from './pages/Music'
import Clips from './pages/Clips'
import Blog from './pages/Blog'
import Gallery from './pages/Gallery'
import ExclusiveVideos from './pages/ExclusiveVideos'
import Agenda from './pages/Agenda'
import Contact from './pages/Contact'
import { startReveal } from './lib/reveal'

const queryClient = new QueryClient()

// Each page fades in when it opens, starts at the top (unless a section is targeted)
// and reveals its content as it scrolls into view.
function AppRoutes() {
  const location = useLocation()
  const viewRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!location.hash) window.scrollTo(0, 0)
  }, [location.pathname])

  useEffect(() => {
    if (!viewRef.current) return
    return startReveal(viewRef.current)
  }, [location.pathname])

  return (
    <div key={location.pathname} ref={viewRef} className="route-view">
      <Routes location={location}>
        <Route path="/" element={<Home />} />
        <Route path="/bio" element={<Bio />} />
        <Route path="/music" element={<Music />} />
        <Route path="/clips" element={<Clips />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/exclusive" element={<ExclusiveVideos />} />
        <Route path="/agenda" element={<Agenda />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
    </div>
  )
}

function App() {
  const [showSplash, setShowSplash] = useState(() => {
    const splashShown = sessionStorage.getItem('splashShown')
    return !splashShown
  })

  const handleSplashComplete = () => {
    sessionStorage.setItem('splashShown', 'true')
    setShowSplash(false)
  }

  return (
    <QueryClientProvider client={queryClient}>
      {showSplash && <Splash onComplete={handleSplashComplete} />}
      <BrowserRouter>
        <Header />
        <main className="main-content">
          <AppRoutes />
        </main>
        <Footer />
        <BottomNav />
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App
