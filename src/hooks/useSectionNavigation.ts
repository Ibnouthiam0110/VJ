import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

// Sections of the home page, in page order.
export const SECTIONS = ['accueil', 'biographie', 'musique', 'clips', 'exclusive', 'actualites', 'galerie', 'concerts', 'contact'] as const

export type SectionId = (typeof SECTIONS)[number]

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const scrollToSection = (id: string) => {
  const target = document.getElementById(id)
  if (!target) return false
  target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
  return true
}

// Scrolls to a section of the home page, opening the home page first when needed.
export function useSectionNavigation() {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  return useCallback(
    (id: string) => {
      if (pathname === '/' && scrollToSection(id)) {
        window.history.replaceState(window.history.state, '', `#${id}`)
        return
      }
      navigate(`/#${id}`)
    },
    [pathname, navigate]
  )
}

// Section crossing the middle of the screen, to highlight it in the menus.
export function useActiveSection() {
  const { pathname } = useLocation()
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    if (pathname !== '/') {
      setActive(null)
      return
    }
    const visible = new Set<string>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id)
          else visible.delete(entry.target.id)
        }
        setActive(SECTIONS.find((id) => visible.has(id)) ?? null)
      },
      { rootMargin: '-28% 0px -67% 0px' }
    )
    // Some sections only appear once their content has loaded.
    const observed = new Set<Element>()
    const observeSections = () => {
      for (const id of SECTIONS) {
        const element = document.getElementById(id)
        if (element && !observed.has(element)) {
          observed.add(element)
          observer.observe(element)
        }
      }
    }
    const frame = requestAnimationFrame(observeSections)
    const mutations = new MutationObserver(observeSections)
    const main = document.querySelector('main')
    if (main) mutations.observe(main, { childList: true, subtree: true })
    return () => {
      cancelAnimationFrame(frame)
      mutations.disconnect()
      observer.disconnect()
    }
  }, [pathname])

  return active
}
