import { useQuery } from '@tanstack/react-query'
import { getArtist, mediaUrl, artistBio } from '../api'
import { useTranslation } from 'react-i18next'
import '../styles/pages.css'

export default function Bio() {
  const { t, i18n } = useTranslation()
  const { data: artist, isLoading } = useQuery({ queryKey: ['artist'], queryFn: getArtist })

  if (isLoading) return <div className="page"><p>{t('common.loading')}</p></div>

  const paragraphs = artistBio(artist, i18n.language)

  return (
    <div className="page">
      <div className="bio-container">
        {artist?.profileImage && (
          <img src={mediaUrl(artist.profileImage)} alt={artist.name} className="bio-image" />
        )}
        <div className="bio-content">
          <h1>{artist?.name || t('hero.name')}</h1>
          <div className="bio-text">
            {paragraphs.length > 0 ? (
              paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
            ) : (
              <p>{t('bio.read_less')}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
