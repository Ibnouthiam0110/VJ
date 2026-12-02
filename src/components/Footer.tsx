import { useQuery } from '@tanstack/react-query'
import { FaFacebook, FaInstagram, FaYoutube, FaSpotify, FaTwitter, FaTiktok, FaSnapchat } from 'react-icons/fa'
import { MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { getArtist } from '../api'
import { useSectionNavigation } from '../hooks/useSectionNavigation'
import '../styles/Footer.css'

const SOCIAL_NETWORKS = [
  { key: 'facebook', label: 'Facebook', icon: FaFacebook },
  { key: 'instagram', label: 'Instagram', icon: FaInstagram },
  { key: 'youtube', label: 'YouTube', icon: FaYoutube },
  { key: 'spotify', label: 'Spotify', icon: FaSpotify },
  { key: 'twitter', label: 'Twitter', icon: FaTwitter },
  { key: 'tiktok', label: 'TikTok', icon: FaTiktok },
  { key: 'snapchat', label: 'Snapchat', icon: FaSnapchat },
]

export default function Footer() {
  const { t } = useTranslation()
  const currentYear = new Date().getFullYear()
  const { data: artist } = useQuery({ queryKey: ['artist'], queryFn: () => getArtist() })
  // Links come from the artist space; until they are filled in, the usual icons stay in place.
  const configured = SOCIAL_NETWORKS.filter(({ key }) => artist?.socialLinks?.[key])
  const networks = configured.length > 0 ? configured : SOCIAL_NETWORKS.filter(({ key }) => key !== 'snapchat')
  const goToSection = useSectionNavigation()

  const openSection = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
    event.preventDefault()
    goToSection(id)
  }

  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h3>{t('footer.about')}</h3>
          <p>{t('hero.name')} - {t('about.description')}</p>
        </div>

        <div className="footer-section">
          <h3>{t('footer.navigation')}</h3>
          <ul>
            <li><a href="/#accueil" onClick={(event) => openSection(event, 'accueil')}>{t('footer.home')}</a></li>
            <li><a href="/#biographie" onClick={(event) => openSection(event, 'biographie')}>{t('footer.bio')}</a></li>
            <li><a href="/#musique" onClick={(event) => openSection(event, 'musique')}>{t('footer.music')}</a></li>
            <li><a href="/#actualites" onClick={(event) => openSection(event, 'actualites')}>{t('footer.news')}</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>{t('footer.social_links')}</h3>
          <div className="social-links-footer">
            {networks.map(({ key, label, icon: Icon }) => {
              const href = artist?.socialLinks?.[key]
              return href ? (
                <a key={key} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}><Icon /></a>
              ) : (
                <a key={key} href="#" aria-label={label}><Icon /></a>
              )
            })}
          </div>
        </div>

        <div className="footer-section">
          <h3>{t('footer.contact')}</h3>
          <p>{t('footer.contact_email').replace('Email: contact@mouhamedev.sn', 'Email: ')}<a href="mailto:contact@mouhamedev.sn">contact@mouhamedev.sn</a></p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; {currentYear} {t('hero.name')}. {t('footer.copyright')}.</p>
      </div>
    </footer>
  )
}
