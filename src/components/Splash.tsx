import { useEffect, useState } from 'react'
import '../styles/Splash.css'

const FADE_START = 2200
const DURATION = 2900

// Logo shown once per visit. The home page opening waits for it to start fading.
export default function Splash({ onComplete }: { onComplete: () => void }) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const root = document.documentElement
    root.classList.add('splash-active')
    const fade = setTimeout(() => root.classList.remove('splash-active'), FADE_START)
    const done = setTimeout(() => {
      setIsVisible(false)
      onComplete()
    }, DURATION)

    return () => {
      clearTimeout(fade)
      clearTimeout(done)
      root.classList.remove('splash-active')
    }
  }, [onComplete])

  if (!isVisible) return null

  return (
    <div className="splash-screen" aria-hidden="true">
      <div className="splash-content">
        <img src="/logo.png" alt="" className="splash-logo" />
      </div>
    </div>
  )
}
