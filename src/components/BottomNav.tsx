import { FaCalendar, FaEnvelope, FaHome, FaMusic, FaUser } from 'react-icons/fa'
import { useTranslation } from 'react-i18next'
import { useActiveSection, useSectionNavigation } from '../hooks/useSectionNavigation'
import '../styles/BottomNav.css'

const ITEMS = [
  { id: 'accueil', label: 'header.home', icon: FaHome },
  { id: 'biographie', label: 'header.bio_short', icon: FaUser },
  { id: 'musique', label: 'header.music', icon: FaMusic },
  { id: 'concerts', label: 'header.concerts', icon: FaCalendar },
  { id: 'contact', label: 'header.contact', icon: FaEnvelope },
]

// Shortcut bar at the bottom of the screen on phones.
export default function BottomNav() {
  const { t } = useTranslation()
  const goToSection = useSectionNavigation()
  const active = useActiveSection()

  return (
    <nav className="bottom-nav" aria-label={t('header.shortcuts')}>
      {ITEMS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          className={`bottom-nav-item${active === id ? ' is-active' : ''}`}
          aria-current={active === id ? 'location' : undefined}
          onClick={() => goToSection(id)}
        >
          <Icon aria-hidden />
          <span>{t(label)}</span>
        </button>
      ))}
    </nav>
  )
}
