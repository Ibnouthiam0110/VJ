// Entrance animations for the page content, started when each element scrolls into view.
// Elements are found by selector, so the page markup does not need to change. Nothing
// happens unless <html> has the "motion-ok" class (see main.tsx): visitors who asked
// their device to reduce motion see the content immediately.

type Effect = 'rise' | 'title' | 'zoom' | 'pop'

const RULES: Array<[selector: string, effect: Effect]> = [
  // Section headings
  [
    [
      '.section > h2',
      '.section > div > h2',
      '.section-title-concerts',
      '.clips-section > h2',
      '.clips-badge',
      '.accomplishments-subsection > h2',
      '.social-stats-section > h2',
      '.bio-label',
      '.bio-title',
      '.clips-header > *',
      '.page > h1',
      '.page > h2',
      '.page > .section > h1',
    ].join(','),
    'title',
  ],
  // Biography
  ['.bio-image-container, .bio-container > .bio-image', 'zoom'],
  ['.bio-paragraphs > p, .btn-bio, .bio-text > *', 'rise'],
  // Records, exclusive video, albums, clips, news
  ['.record-item', 'rise'],
  ['.exclusive-player, .exclusive-info', 'rise'],
  ['.grid > .card', 'rise'],
  ['.clips-section .gallery-grid > *, .clips-grid > *', 'rise'],
  ['.blog-grid > .blog-card', 'rise'],
  // Photos
  ['.gallery-grid > .gallery-item', 'zoom'],
  // Concerts
  ['.concerts-image-featured, .concerts-info-section, .concerts-dates-list > *, .concerts-list > .concert-card', 'rise'],
  // Figures
  ['.social-stat-card', 'pop'],
  // Contact
  ['.contact-container > *, #contact form', 'rise'],
]

const DURATION = 1000
const STEP = 90
const MAX_STEPS = 6

export function startReveal(root: HTMLElement): () => void {
  if (!document.documentElement.classList.contains('motion-ok')) return () => undefined

  const prepared = new WeakSet<Element>()
  const timers = new Set<number>()

  const finish = (element: HTMLElement) => {
    element.removeAttribute('data-reveal')
    element.classList.remove('is-revealed')
    element.style.removeProperty('--reveal-delay')
  }

  // Elements entering the screen together appear one after the other.
  const observer = new IntersectionObserver(
    (entries) => {
      let order = 0
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const element = entry.target as HTMLElement
        observer.unobserve(element)
        const delay = Math.min(order, MAX_STEPS) * STEP
        order += 1
        element.style.setProperty('--reveal-delay', `${delay}ms`)
        element.classList.add('is-revealed')
        // Once visible, the element gets its own styles back (hover effects, transitions).
        const timer = window.setTimeout(() => {
          timers.delete(timer)
          finish(element)
        }, DURATION + delay + 150)
        timers.add(timer)
      }
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.08 }
  )

  const scan = () => {
    for (const [selector, effect] of RULES) {
      root.querySelectorAll<HTMLElement>(selector).forEach((element) => {
        if (prepared.has(element)) return
        prepared.add(element)
        // Content that appears above the screen (late loading while scrolling) is left alone.
        if (element.getBoundingClientRect().bottom < 0) return
        element.dataset.reveal = effect
        observer.observe(element)
      })
    }
  }

  scan()
  // Sections fill in as their content loads.
  const mutations = new MutationObserver(scan)
  mutations.observe(root, { childList: true, subtree: true })

  return () => {
    mutations.disconnect()
    observer.disconnect()
    timers.forEach((timer) => window.clearTimeout(timer))
    root.querySelectorAll<HTMLElement>('[data-reveal]').forEach(finish)
  }
}
