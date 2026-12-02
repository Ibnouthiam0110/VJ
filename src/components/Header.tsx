import { CSSProperties, MouseEvent, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import i18n from '../i18n/config'
import { SECTIONS, useActiveSection, useSectionNavigation } from '../hooks/useSectionNavigation'
import '../styles/Header.css'

const LINKS: Array<{ id: (typeof SECTIONS)[number]; label: string }> = [
  { id: 'accueil', label: 'header.home' },
  { id: 'biographie', label: 'header.bio' },
  { id: 'musique', label: 'header.music' },
  { id: 'clips', label: 'header.clips' },
  { id: 'exclusive', label: 'header.exclusive' },
  { id: 'actualites', label: 'header.news' },
  { id: 'galerie', label: 'header.gallery' },
  { id: 'concerts', label: 'header.concerts' },
  { id: 'contact', label: 'header.contact' },
]

const LANGUAGES = ['fr', 'en', 'wo'] as const

export default function Header() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const goToSection = useSectionNavigation()
  const active = useActiveSection()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const language = (i18n.language || 'fr').slice(0, 2)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      setScrolled(window.scrollY > 16)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  // While the menu is open: no page scrolling behind it, Escape closes it.
  useEffect(() => {
    if (!open) return
    const toggle = toggleRef.current
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    menuRef.current?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true })
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
      toggle?.focus({ preventScroll: true })
    }
  }, [open])

  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1200px)')
    const onChange = () => wide.matches && setOpen(false)
    wide.addEventListener('change', onChange)
    return () => wide.removeEventListener('change', onChange)
  }, [])

  const handleLink = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
    event.preventDefault()
    setOpen(false)
    goToSection(id)
  }

  const changeLanguage = (code: string) => {
    void i18n.changeLanguage(code)
  }

  return (
    <>
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`}>
      <div className="site-header-bar">
        <a href="/#accueil" className="site-logo" onClick={(event) => handleLink(event, 'accueil')}>
          <img src="/logo.png" alt="Mouhamed VJ" width="96" height="65" />
        </a>

        <nav className="site-nav" aria-label={t('header.main_menu')}>
          <ul>
            {LINKS.map((link) => (
              <li key={link.id}>
                <a
                  href={`/#${link.id}`}
                  className={active === link.id ? 'is-active' : undefined}
                  aria-current={active === link.id ? 'location' : undefined}
                  onClick={(event) => handleLink(event, link.id)}
                >
                  {t(link.label)}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-header-tools">
          <select
            className="site-language"
            value={language}
            onChange={(event) => changeLanguage(event.target.value)}
            aria-label={t('header.language')}
          >
            {LANGUAGES.map((code) => (
              <option key={code} value={code}>
                {code.toUpperCase()}
              </option>
            ))}
          </select>
          <button
            ref={toggleRef}
            type="button"
            className="site-menu-toggle"
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? t('header.close_menu') : t('header.open_menu')}
            onClick={() => setOpen((value) => !value)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>

      <div id="site-menu" ref={menuRef} className={`site-menu${open ? ' is-open' : ''}`} aria-hidden={!open}>
        <nav aria-label={t('header.main_menu')}>
          <ul>
            {LINKS.map((link, index) => (
              <li key={link.id} style={{ '--index': index } as CSSProperties}>
                <a
                  href={`/#${link.id}`}
                  className={active === link.id ? 'is-active' : undefined}
                  tabIndex={open ? undefined : -1}
                  onClick={(event) => handleLink(event, link.id)}
                >
                  {t(link.label)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="site-menu-languages" role="group" aria-label={t('header.language')}>
          {LANGUAGES.map((code) => (
            <button
              key={code}
              type="button"
              className={language === code ? 'is-active' : undefined}
              aria-pressed={language === code}
              tabIndex={open ? undefined : -1}
              onClick={() => changeLanguage(code)}
            >
              {code.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
    </>
  )
}
