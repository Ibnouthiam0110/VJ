import { useQuery } from '@tanstack/react-query'
import { getArtist, getAlbums, getSongs, getBlogPosts, getConcerts, getGallery, mediaUrl, artistBio } from '../api'
import '../styles/pages.css'
import { FaSpotify, FaInstagram, FaYoutube, FaPlay, FaCalendar, FaFilm, FaStar, FaMedal, FaMobileAlt, FaMicrophone, FaFutbol, FaExpand, FaShareAlt, FaTimes, FaFacebook, FaComment, FaLink, FaLock, FaChevronLeft, FaChevronRight, FaShare, FaArrowUp } from 'react-icons/fa'
import { SiSnapchat, SiTwitter } from 'react-icons/si'
import { CSSProperties, Fragment, useState, useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useBackgroundMusic } from '../hooks/useBackgroundMusic'
import { useTranslation } from 'react-i18next'
import Awards from '../components/Awards'
import { scrollToSection } from '../hooks/useSectionNavigation'

// The artist's name, split so each letter can rise into place when the page opens.
function LetterByLetter({ text }: { text: string }) {
  let index = 0
  return (
    <>
      {text.split(' ').map((word, position) => (
        <Fragment key={position}>
          {position > 0 && ' '}
          <span className="hero-word" aria-hidden="true">
            {[...word].map((letter) => {
              const order = index++
              return (
                <span key={order} className="hero-letter" style={{ '--i': order } as CSSProperties}>
                  {letter}
                </span>
              )
            })}
          </span>
        </Fragment>
      ))}
    </>
  )
}

export default function Home() {
  const { t, i18n } = useTranslation()
  const [selectedAlbum, setSelectedAlbum] = useState<any>(null)
  const [selectedSong, setSelectedSong] = useState<any>(null)
  const [showBioModal, setShowBioModal] = useState(false)
  const [showShareModal, setShowShareModal] = useState(false)
  const [selectedGalleryIdx, setSelectedGalleryIdx] = useState<number | null>(null)
  const [showAllGallery, setShowAllGallery] = useState(false)
  const [playingExclusiveVideo, setPlayingExclusiveVideo] = useState(false)
  const [exclusiveVideoFullscreen, setExclusiveVideoFullscreen] = useState(false)
  const [showExclusiveShareModal, setShowExclusiveShareModal] = useState(false)
  const galleryRef = useRef<HTMLDivElement>(null)
  const clipsRef = useRef<HTMLDivElement>(null)
  const exclusiveRef = useRef<HTMLDivElement>(null)
  const [clipsToShow, setClipsToShow] = useState(6)
  const [currentPhotoIndex] = useState(0)
  const [showIndicator, setShowIndicator] = useState(true)
  const heroPhotos = ['/images/hero/mouhamed.jfif', '/images/VJ2.png', '/images/hero/mouhamed.jfif']
  const videoRef = useRef<HTMLVideoElement>(null)
  const { toggleMusic, isPlaying: isHeroMusicPlaying } = useBackgroundMusic()
  const location = useLocation()

  // Opened from a menu link such as /#concerts: go to that section once it is on the page.
  useEffect(() => {
    const id = decodeURIComponent(location.hash.replace(/^#/, ''))
    if (!id) return
    let attempts = 0
    const timer = window.setInterval(() => {
      attempts += 1
      if (scrollToSection(id) || attempts > 20) window.clearInterval(timer)
    }, 120)
    return () => window.clearInterval(timer)
  }, [location.key, location.hash])


  useEffect(() => {
    const timer = setTimeout(() => setShowIndicator(false), 3000)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const handleTimeUpdate = () => {
      if (video.currentTime >= 177) { // 2:57
        video.currentTime = 0
        video.play()
      }
    }

    video.addEventListener('timeupdate', handleTimeUpdate)
    return () => video.removeEventListener('timeupdate', handleTimeUpdate)
  }, [])

  useEffect(() => {
    if (!exclusiveRef.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !isHeroMusicPlaying) {
        setPlayingExclusiveVideo(true)
      } else {
        setPlayingExclusiveVideo(false)
        setExclusiveVideoFullscreen(false)
      }
    }, { threshold: 0.1 })
    observer.observe(exclusiveRef.current)
    return () => observer.disconnect()
  }, [isHeroMusicPlaying])

  const { data: artist } = useQuery({ queryKey: ['artist'], queryFn: () => getArtist() })
  const { data: albums } = useQuery({ queryKey: ['albums'], queryFn: () => getAlbums() })
  const { data: songs } = useQuery({ queryKey: ['songs'], queryFn: () => getSongs() })
  const { data: blog } = useQuery({ queryKey: ['blog'], queryFn: async () => getBlogPosts() })
  const { data: concerts } = useQuery({ queryKey: ['concerts'], queryFn: () => getConcerts() })
  const { data: gallery } = useQuery({ queryKey: ['gallery'], queryFn: () => getGallery() })

  const customBio = artistBio(artist, i18n.language)
  const bioParagraphs = customBio.length > 0 ? customBio : [t('bio.default_para1'), t('bio.default_para2'), t('bio.default_para3')]
  const bioImage = mediaUrl(artist?.profileImage) || '/images/VJ2.png'
  const featuredConcert = concerts?.find((concert: any) => concert.status !== 'past' && new Date(concert.date).getTime() >= Date.now() - 12 * 3600 * 1000)
  const photoCount = gallery?.filter((item: any) => item.type === 'photo').length ?? 0

  // The lightbox only shows photos: skip the videos stored in the same list.
  const stepGallery = (from: number, direction: number) => {
    if (!gallery?.length) return from
    for (let step = 1; step <= gallery.length; step++) {
      const index = (((from + direction * step) % gallery.length) + gallery.length) % gallery.length
      if (gallery[index]?.type === 'photo') return index
    }
    return from
  }

  useEffect(() => {
    const interval = setInterval(() => {
      if (concerts && concerts.length > 0) {
        // Countdown timer for concerts
        concerts.forEach((concert: any) => {
          const now = new Date().getTime()
          const concertDate = new Date(concert.date).getTime()
          const distance = concertDate - now

          if (distance > 0) {
            // Countdown is active
          }
        })
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [concerts])

const songsWithoutAlbum = songs
    ?.filter((song: any) => !song.albumId)
    .sort((a: any, b: any) => {
      const dateA = a.releaseDate ? new Date(a.releaseDate).getTime() : 0;
      const dateB = b.releaseDate ? new Date(b.releaseDate).getTime() : 0;
      return dateB - dateA;
    }) || []

  return (
    <div className="page">
      {/* HERO */}
      <section className="hero" id="accueil">
        {/* VIDEO MP4 - Desktop only */}
        <div className="hero-video-desktop">
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', top: 0, left: 0 }}
          >
            <source src="/hero.mp4" type="video/mp4" />
          </video>
        </div>

        {/* CAROUSEL PHOTOS - Mobile/Tablet */}
        <div className="hero-carousel-mobile">
          <img
            src={heroPhotos[currentPhotoIndex]}
            alt={t('hero.name')}
            style={{ cursor: 'pointer', width: '100%', height: '100%', objectFit: 'cover' }}
            onClick={toggleMusic}
            title={t('hero.click_to_listen')}
          />
          {showIndicator && (
            <div className="hero-image-indicator" onClick={toggleMusic}>
              <FaPlay /> {t('hero.click_text')}
            </div>
          )}
        </div>

        {/* HERO CONTENT - Wally Seck Style */}
        <div className="hero-content">
          <p className="hero-label">{t('hero.tagline_mobile')}</p>
          <h1 className="hero-title" aria-label={t('hero.name')}><LetterByLetter text={t('hero.name')} /></h1>
          <p className="hero-subtitle">{t('hero.tagline_desktop')}</p>
          <div className="hero-actions">
            <a href="#musique" className="hero-btn primary"><FaPlay style={{ marginRight: '0.5rem', display: 'inline' }} /> {t('hero.listen_btn')}</a>
            <a href="#concerts" className="hero-btn"><FaCalendar style={{ marginRight: '0.5rem', display: 'inline' }} /> {t('hero.agenda_btn')}</a>
          </div>
        </div>
      </section>

{/* BIOGRAPHIE */}
      <section className="bio-section" id="biographie">
        <div className="bio-container-wally">
          <div className="bio-image-container">
            <img src={bioImage} alt={artist?.name} className="bio-image-large" />
          </div>
          <div className="bio-content">
            <p className="bio-label">{t('bio.label')}</p>
            <h1 className="bio-title">{t('hero.name')}</h1>
            <div className="bio-paragraphs">
              {bioParagraphs.slice(0, 3).map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
            <button onClick={() => setShowBioModal(true)} className="btn btn-bio"><FaPlay style={{ marginRight: '0.5rem', display: 'inline' }} /> {t('bio.read_more')}</button>
          </div>
        </div>
      </section>

      {/* PALMARÈS & DISTINCTIONS */}
      <Awards />

      {/* ACCOMPLISSEMENTS */}
      <section className="accomplishments-section">
        <div className="accomplishments-container">

          {/* RECORDS ET CERTIFICATIONS DÉTAIL */}
          <div className="accomplishments-subsection">
            <h2>{t('accomplishments.records_certifications').split(' & ')[0]} & <span className="highlight">{t('accomplishments.records_certifications').split(' & ')[1]}</span></h2>

            <div className="records-detail">
              <div className="record-item">
                <div className="record-icon"><FaFilm /></div>
                <div className="record-content">
                  <h4>{t('accomplishments.youtube_record.title')}</h4>
                  <p>{t('accomplishments.youtube_record.description')}</p>
                </div>
              </div>

              <div className="record-item">
                <div className="record-icon"><FaStar /></div>
                <div className="record-content">
                  <h4>{t('accomplishments.platinum_single.title')}</h4>
                  <p>{t('accomplishments.platinum_single.description')}</p>
                </div>
              </div>

              <div className="record-item">
                <div className="record-icon"><FaMedal /></div>
                <div className="record-content">
                  <h4>{t('accomplishments.gold_album.title')}</h4>
                  <p>{t('accomplishments.gold_album.description')}</p>
                </div>
              </div>

              <div className="record-item">
                <div className="record-icon"><FaMobileAlt /></div>
                <div className="record-content">
                  <h4>{t('accomplishments.digital_audience.title')}</h4>
                  <p>{t('accomplishments.digital_audience.description')}</p>
                </div>
              </div>

              <div className="record-item">
                <div className="record-icon"><FaMicrophone /></div>
                <div className="record-content">
                  <h4>{t('accomplishments.ambassador.title')}</h4>
                  <p>{t('accomplishments.ambassador.description')}</p>
                </div>
              </div>

              <div className="record-item">
                <div className="record-icon"><FaFutbol /></div>
                <div className="record-content">
                  <h4>{t('accomplishments.legendary_performances.title')}</h4>
                  <p>{t('accomplishments.legendary_performances.description')}</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* VIDÉOS EXCLUSIVES SECTION */}
      <section className="section" id="exclusive" style={{ paddingTop: '4rem' }} ref={exclusiveRef}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ borderTop: '2px solid #d4af37', margin: '0 0 1rem 0' }}></div>
          <h2 style={{ fontSize: '3rem', fontWeight: 900, margin: 0, letterSpacing: '2px' }}>
            {t('exclusive.section_label').split(' ')[0]} <span style={{ color: '#d4af37' }}>{t('exclusive.section_label').split(' ')[1]}</span>
          </h2>
        </div>
        <div className="video-container">
          {gallery?.filter((m: any) => m.type === 'video')?.slice(0, 1).map((video: any) => {
            const getYoutubeId = (url: string) => {
              if (url.includes('watch?v=')) return url.split('watch?v=')[1].split('&')[0];
              return url.split('/').pop();
            };
            const youtubeId = getYoutubeId(video.url);
            const startTime = video.startTime || 0;
            return (
              <div key={video.id} style={{ display: 'contents' }}>
                {/* LEFT: VIDEO BLOCK */}
                <div className="exclusive-player">
                  {!playingExclusiveVideo ? (
                    <div className="exclusive-poster" style={{ backgroundImage: `url(https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg)` }}>
                      <button type="button" className="exclusive-play" onClick={() => setPlayingExclusiveVideo(true)} aria-label={video.title}>
                        <span><FaPlay /></span>
                      </button>
                    </div>
                  ) : (
                    <iframe
                      width="100%"
                      height="100%"
                      src={`https://www.youtube.com/embed/${youtubeId}?start=${startTime}&autoplay=1`}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      style={{ position: 'absolute', top: 0, left: 0 }}
                    />
                  )}
                </div>

                {/* RIGHT: INFO BLOCK */}
                <div className="exclusive-info">
                  <p style={{ color: '#999', fontSize: '0.9rem', marginBottom: '1.5rem', fontStyle: 'italic' }}>
                    {video.description}
                  </p>
                  <h3 style={{ color: '#fff', fontSize: '2rem', fontWeight: 700, margin: '0 0 1rem 0', textTransform: 'uppercase', letterSpacing: '1px', lineHeight: 1.2 }}>
                    {video.title}
                  </h3>
                  <p style={{ color: '#d4af37', fontSize: '1rem', fontWeight: 600, margin: '0 0 2rem 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    {video.category}
                  </p>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button onClick={() => { setPlayingExclusiveVideo(true); setExclusiveVideoFullscreen(true); }} style={{ padding: '0.75rem 1.5rem', background: '#d4af37', color: '#000', border: 'none', borderRadius: '0.5rem', fontWeight: 600, cursor: 'pointer', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <FaExpand /> {t('modal.fullscreen')}
                    </button>
                    <button onClick={() => setShowExclusiveShareModal(true)} style={{ padding: '0.75rem 1.5rem', background: 'transparent', color: '#d4af37', border: '2px solid #d4af37', borderRadius: '0.5rem', fontWeight: 600, cursor: 'pointer', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <FaShareAlt /> {t('modal.share')}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* EXCLUSIVE VIDEO SHARE MODAL */}
      {showExclusiveShareModal && (
        <div className="vj-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1500 }} onClick={() => setShowExclusiveShareModal(false)}>
          <button onClick={() => setShowExclusiveShareModal(false)} style={{ position: 'fixed', top: '80px', right: '50px', background: '#d4af37', border: 'none', color: '#000', width: '60px', height: '60px', borderRadius: '50%', fontSize: '40px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, lineHeight: 1 }}><FaTimes /></button>
          <div className="vj-dialog" style={{ position: 'relative', background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.05) 0%, rgba(212, 175, 55, 0.02) 100%)', border: '1px solid rgba(212, 175, 55, 0.2)', borderRadius: '0.8rem', padding: '2rem', maxWidth: '450px', textAlign: 'center', backdropFilter: 'blur(10px)' }} onClick={(e) => e.stopPropagation()}>

            <h2 style={{ color: '#d4af37', fontSize: '1.3rem', fontWeight: 700, margin: '0 0 0.8rem 0', letterSpacing: '1px' }}>{t('modal.share_video').toUpperCase()}</h2>

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', justifyContent: 'center' }}>
              <button onClick={() => { const url = window.location.href; window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank'); }} style={{ padding: '0.8rem 1.2rem', background: 'rgba(212, 175, 55, 0.1)', color: '#d4af37', border: '1px solid #d4af37', borderRadius: '0.4rem', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem', transition: 'all 0.3s', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FaFacebook /> {t('share.facebook')}
              </button>
              <button onClick={() => { const url = window.location.href; window.open(`https://wa.me/?text=${encodeURIComponent(t('modal.share_with_friends') + ': ' + url)}`, '_blank'); }} style={{ padding: '0.8rem 1.2rem', background: 'rgba(212, 175, 55, 0.1)', color: '#d4af37', border: '1px solid #d4af37', borderRadius: '0.4rem', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FaComment /> {t('share.whatsapp')}
              </button>
              <button onClick={() => { const url = window.location.href; window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(t('modal.share_with_friends'))}`, '_blank'); }} style={{ padding: '0.8rem 1.2rem', background: 'rgba(212, 175, 55, 0.1)', color: '#d4af37', border: '1px solid #d4af37', borderRadius: '0.4rem', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <SiTwitter /> {t('share.twitter')}
              </button>
              <button onClick={() => { navigator.clipboard.writeText(window.location.href); alert(t('modal.share_video')); }} style={{ padding: '0.8rem 1.2rem', background: 'rgba(212, 175, 55, 0.2)', color: '#d4af37', border: '1px solid #d4af37', borderRadius: '0.4rem', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FaLink /> {t('share.copy_link')}
              </button>
            </div>

            <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(212, 175, 55, 0.15)', borderRadius: '0.4rem', padding: '0.8rem', fontSize: '0.75rem', color: '#999', wordBreak: 'break-all' }}>
              {t('modal.exclusive_video_only')}
            </div>
          </div>
        </div>
      )}

      {/* EXCLUSIVE VIDEO FULLSCREEN MODAL */}
      {exclusiveVideoFullscreen && gallery?.filter((m: any) => m.type === 'video')?.slice(0, 1).map((video: any) => {
        const getYoutubeId = (url: string) => {
          if (url.includes('watch?v=')) return url.split('watch?v=')[1].split('&')[0];
          return url.split('/').pop();
        };
        const youtubeId = getYoutubeId(video.url);
        const startTime = video.startTime || 0;
        return (
          <div key={video.id} className="vj-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }} onClick={() => setExclusiveVideoFullscreen(false)}>
            <div className="vj-dialog" style={{ position: 'relative', width: '95%', height: '95%', background: '#000' }} onClick={(e) => e.stopPropagation()}>
              <iframe
                width="100%"
                height="100%"
                src={`https://www.youtube.com/embed/${youtubeId}?start=${startTime}&autoplay=1`}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
              <button onClick={() => setExclusiveVideoFullscreen(false)} style={{ position: 'absolute', top: '20px', right: '20px', background: '#d4af37', color: '#000', border: 'none', width: '50px', height: '50px', borderRadius: '50%', cursor: 'pointer', fontSize: '28px', fontWeight: 'bold', zIndex: 2001, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><FaTimes /></button>
            </div>
          </div>
        );
      })}

      {/* MUSIQUE/ALBUMS */}
      <section className="section" id="musique">
        <h2>{t('discography_section.title')}</h2>
        {albums?.length > 0 ? (
          <div className="grid">
            {albums.map((album: any) => (
              <div key={album.id} className="card">
                <button type="button" className="card-cover" onClick={() => setSelectedAlbum(album)} aria-label={album.title}>
                <img src={mediaUrl(album.coverImage) || '/images/placeholder.png'} alt="" loading="lazy" decoding="async" onError={(e) => { (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22200%22%3E%3Crect fill=%22%23333%22 width=%22200%22 height=%22200%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%23666%22%3EAlbum Cover%3C/text%3E%3C/svg%3E'; }} />
                <span className="card-play" aria-hidden="true"><FaPlay /></span>
                </button>
                <h3>{album.title}</h3>
                <p className="year">{new Date(album.releaseDate).getUTCFullYear()}</p>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: 'var(--secondary)', fontSize: '1.2rem' }}>{t('discography_section.upcoming')}</p>
        )}
      </section>

      {/* CLIPS & VIDÉOS */}
      {songsWithoutAlbum.length > 0 && (
        <section className="clips-section" id="clips" ref={clipsRef}>
          <div className="clips-badge">{t('clips_section.badge')}</div>
          <h2>{t('clips_section.title').split(' CLIPS')[0]} <span className="clips-highlight">CLIPS</span></h2>
          <div className="gallery-grid">
            {songsWithoutAlbum.slice(0, clipsToShow).map((song: any) => {
              const youtubeId = song.youtubeUrl?.split('v=')[1]?.split('&')[0];
              const thumbnailUrl = youtubeId ? `https://img.youtube.com/vi/${youtubeId}/sddefault.jpg` : mediaUrl(song.coverImage) || '/images/placeholder.png';
              return (
                <div key={song.id} className="gallery-item" style={{ cursor: 'pointer' }} onClick={() => {
                  setSelectedAlbum({ id: song.id, title: song.title, releaseDate: new Date(), songs: [song], coverImage: thumbnailUrl })
                  setSelectedSong(song)
                }}>
                  <img src={thumbnailUrl} alt={song.title} loading="lazy" decoding="async" />
                  <div className="gallery-overlay">
                    <h3>{song.title}</h3>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                      <p>{song.youtubeUrl ? t('clips_section.clip_label') : t('clips_section.single_label')}</p>
                      {song.releaseDate && <p style={{ fontSize: '0.9rem', color: 'var(--secondary)' }}>{new Date(song.releaseDate).getUTCFullYear()}</p>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {songsWithoutAlbum.length > 6 && (
            <div style={{ textAlign: 'center', marginTop: '2rem', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
              {clipsToShow < songsWithoutAlbum.length && (
                <button
                  onClick={() => setClipsToShow(clipsToShow + 6)}
                  style={{
                    padding: '0.75rem 2rem',
                    backgroundColor: 'var(--secondary)',
                    color: '#000',
                    border: 'none',
                    borderRadius: '0.5rem',
                    fontSize: '1rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {t('clips_section.view_more')}
                </button>
              )}
              {clipsToShow > 6 && (
                <button
                  onClick={() => {
                    setClipsToShow(6)
                    setTimeout(() => {
                      clipsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    }, 0)
                  }}
                  style={{
                    padding: '0.75rem 2rem',
                    backgroundColor: 'var(--secondary)',
                    color: '#000',
                    border: 'none',
                    borderRadius: '0.5rem',
                    fontSize: '1rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {t('clips_section.view_less')}
                </button>
              )}
            </div>
          )}
        </section>
      )}

      {/* SHARE MODAL */}
      {showShareModal && (
        <div className="vj-overlay" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2001,
          padding: '2rem'
        }} onClick={() => setShowShareModal(false)}>
          <div className="vj-dialog" style={{
            background: 'rgba(20, 20, 20, 0.95)',
            border: '2px solid rgba(212, 175, 55, 0.4)',
            borderRadius: '1.5rem',
            padding: '2.5rem',
            maxWidth: '500px',
            width: '100%',
            textAlign: 'center',
            backdropFilter: 'blur(10px)',
            position: 'relative'
          }} onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setShowShareModal(false)}
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'transparent',
                border: 'none',
                color: 'var(--secondary)',
                fontSize: '1.8rem',
                cursor: 'pointer',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <FaTimes />
            </button>
            <div style={{ fontSize: '2.5rem', marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}><FaShare style={{ color: 'var(--secondary)' }} /></div>
            <h3 style={{ color: 'white', fontSize: '1.5rem', marginBottom: '0.5rem', fontWeight: 700 }}>{t('modal.share_video')}</h3>
            <p style={{ color: '#aaa', marginBottom: '2rem' }}>{t('modal.share_with_friends')}</p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
              <button style={{
                background: '#0A66C2',
                color: 'white',
                border: 'none',
                padding: '1rem',
                borderRadius: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                fontSize: '1rem',
                transition: 'all 0.3s ease'
              }} onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${window.location.href}`, '_blank')}>
                f<br/>{t('share.facebook')}
              </button>
              <button style={{
                background: '#25D366',
                color: 'white',
                border: 'none',
                padding: '1rem',
                borderRadius: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                fontSize: '1rem',
                transition: 'all 0.3s ease',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.5rem'
              }} onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(window.location.href)}`, '_blank')}>
                <FaComment /><br/>{t('share.whatsapp')}
              </button>
              <button style={{
                background: '#1DA1F2',
                color: 'white',
                border: 'none',
                padding: '1rem',
                borderRadius: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                fontSize: '1rem',
                transition: 'all 0.3s ease',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.5rem'
              }} onClick={() => window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}`, '_blank')}>
                <SiTwitter /><br/>{t('share.twitter')}
              </button>
              <button style={{
                background: 'var(--secondary)',
                color: '#000',
                border: 'none',
                padding: '1rem',
                borderRadius: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                fontSize: '1rem',
                transition: 'all 0.3s ease',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.5rem'
              }} onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                alert(t('share.link_copied'));
              }}>
                <FaLink /><br/>{t('share.copy_link')}
              </button>
            </div>

            <div style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(212, 175, 55, 0.3)',
              borderRadius: '0.75rem',
              padding: '1rem',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem'
            }}>
              <input type="text" value={window.location.href} readOnly style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--secondary)',
                flex: 1,
                fontSize: '0.85rem',
                outline: 'none'
              }} />
              <button style={{
                background: 'var(--secondary)',
                color: '#000',
                border: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '0.5rem',
                fontWeight: 600,
                cursor: 'pointer',
                fontSize: '0.85rem'
              }} onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                alert(t('share.link_copied'));
              }}>
                {t('share.copy_link')}
              </button>
            </div>

            <div style={{
              background: 'rgba(212, 175, 55, 0.1)',
              border: '1px solid rgba(212, 175, 55, 0.3)',
              borderRadius: '0.75rem',
              padding: '1rem',
              color: 'var(--secondary)',
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <FaLock /> {t('modal.exclusive_video_only')}
            </div>
          </div>
        </div>
      )}

      {/* CONCERTS */}
      <section className="concerts-section" id="concerts">
        <h2 className="section-title-concerts">{t('concerts_section.title')}</h2>
        {featuredConcert ? (
          <>
            {/* Top section: Image + Title + Description */}
            <div className="concerts-top-section">
              {/* Image */}
              <div className="concerts-image-featured">
                {featuredConcert.image && (
                  <img src={mediaUrl(featuredConcert.image)} alt={featuredConcert.title} loading="lazy" decoding="async" />
                )}
              </div>

              {/* Title and description */}
              <div className="concerts-info-section">
                <h2>{featuredConcert.title || t('concerts_section.prince_tour')}</h2>
                <div className="concerts-dates-list">
                  <p className="concert-description">
                    {new Date(featuredConcert.date).toLocaleDateString(i18n.language === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}, {featuredConcert.location}
                  </p>
                  {featuredConcert.description && (
                    <p className="concert-description">{featuredConcert.description}</p>
                  )}
                  {featuredConcert.ticketUrl && (
                    <a href={featuredConcert.ticketUrl} target="_blank" rel="noopener noreferrer" className="btn">
                      {t('concerts.buy_ticket')}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : (
          <p style={{ textAlign: 'center', color: 'var(--secondary)', fontSize: '1.2rem' }}>{t('concerts_section.upcoming')}</p>
        )}
      </section>

      {/* ACTUALITES */}
      <section className="section" id="actualites">
        <h2>{t('blog_section.title')}</h2>
        {(blog as any)?.data?.length > 0 ? (
          <div className="blog-grid">
            {(blog as any).data.map((post: any) => (
              <article key={post.id} className="blog-card">
                <img loading="lazy" decoding="async" src={mediaUrl(post.featuredImage) || 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22200%22%3E%3Crect fill=%22%23ddd%22 width=%22300%22 height=%22200%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%23999%22%3EBlog Image%3C/text%3E%3C/svg%3E'} alt={post.title} onError={(e) => { (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22200%22%3E%3Crect fill=%22%23ddd%22 width=%22300%22 height=%22200%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%23999%22%3EBlog Image%3C/text%3E%3C/svg%3E'; }} />
                <h3>{post.title}</h3>
                <p>{post.excerpt}</p>
                <p className="date">{new Date(post.publishedAt).toLocaleDateString('fr-FR', { timeZone: 'UTC' })}</p>
              </article>
            ))}
          </div>
        ) : (
          <p>{t('blog_section.upcoming')}</p>
        )}
      </section>

      {/* GALERIE */}
      <section className="section" id="galerie" ref={galleryRef}>
        <h2>{t('gallery_section.title')}</h2>
        {photoCount > 0 ? (
          <>
            <div className="gallery-grid">
              {(showAllGallery ? gallery?.filter((item: any) => item.type === 'photo') : gallery?.filter((item: any) => item.type === 'photo').slice(0, 3)).map((item: any) => (
              <div key={item.id} className="gallery-item" onClick={() => setSelectedGalleryIdx(gallery.indexOf(item))} style={{ cursor: 'pointer' }}>
                {item.youtubeUrl || item.url?.includes('youtu') ? (
                  <div style={{ width: '100%', height: '100%', backgroundColor: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', color: 'var(--secondary)' }}><FaFilm /></div>
                ) : (
                  <img src={mediaUrl(item.url)} alt="gallery" loading="lazy" decoding="async" onError={(e) => { (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22300%22%3E%3Crect fill=%22%23ddd%22 width=%22300%22 height=%22300%22/%3E%3C/svg%3E'; }} />
                )}
              </div>
            ))}
            </div>

            {photoCount > 3 && (
              <div style={{ textAlign: 'center', marginTop: '2rem', marginBottom: '2rem' }}>
                <button
                  onClick={() => {
                    if (showAllGallery) {
                      setTimeout(() => {
                        galleryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                      }, 0)
                    }
                    setShowAllGallery(!showAllGallery)
                  }}
                  style={{
                    backgroundColor: 'var(--secondary)',
                    color: '#000',
                    border: 'none',
                    padding: '12px 30px',
                    fontSize: '1rem',
                    fontWeight: '600',
                    borderRadius: '5px',
                    cursor: 'pointer',
                    transition: 'background-color 0.3s ease'
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#d4a842')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--secondary)')}
                >
                  {showAllGallery ? t('gallery_lightbox.view_less') : t('gallery_lightbox.view_more')}
                </button>
              </div>
            )}

          </>
        ) : (
          <p>{t('gallery_section.upcoming')}</p>
        )}

        {/* Lightbox */}
        {selectedGalleryIdx !== null && gallery && (
          <div className="vj-overlay" style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.95)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            cursor: 'pointer'
          }} onClick={() => setSelectedGalleryIdx(null)}>
            <div className="vj-dialog" style={{
              position: 'relative',
              width: '90%',
              height: '90%',
              maxWidth: '1200px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }} onClick={(e) => e.stopPropagation()}>
              {gallery[selectedGalleryIdx]?.youtubeUrl ? (
                <iframe
                  width="100%"
                  height="100%"
                  src={`https://www.youtube.com/embed/${gallery[selectedGalleryIdx].youtubeUrl.split('v=')[1]?.split('&')[0]}${gallery[selectedGalleryIdx].startTime ? `?start=${gallery[selectedGalleryIdx].startTime}` : ''}`}
                  allowFullScreen
                  style={{ border: 'none' }}
                />
              ) : (
                <img src={mediaUrl(gallery[selectedGalleryIdx]?.url)} alt="gallery" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
              )}

              {/* Navigation buttons */}
              <button onClick={(e) => { e.stopPropagation(); setSelectedGalleryIdx(stepGallery(selectedGalleryIdx, -1)); }} style={{
                position: 'absolute',
                left: '20px',
                backgroundColor: 'rgba(255, 255, 255, 0.3)',
                border: 'none',
                color: 'white',
                fontSize: '2rem',
                padding: '10px 15px',
                cursor: 'pointer',
                borderRadius: '5px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}><FaChevronLeft /></button>

              <button onClick={(e) => { e.stopPropagation(); setSelectedGalleryIdx(stepGallery(selectedGalleryIdx, 1)); }} style={{
                position: 'absolute',
                right: '20px',
                backgroundColor: 'rgba(255, 255, 255, 0.3)',
                border: 'none',
                color: 'white',
                fontSize: '2rem',
                padding: '10px 15px',
                cursor: 'pointer',
                borderRadius: '5px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}><FaChevronRight /></button>

              {/* Close button */}
              <button onClick={() => setSelectedGalleryIdx(null)} style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                backgroundColor: 'rgba(255, 255, 255, 0.3)',
                border: 'none',
                color: 'white',
                fontSize: '1.5rem',
                padding: '10px 15px',
                cursor: 'pointer',
                borderRadius: '5px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}><FaTimes /></button>
            </div>
          </div>
        )}
      </section>

      {/* SOCIAL STATS */}
      <section className="social-stats-section">
        <h2>{t('stats_section.title')}</h2>
        <div className="social-stats-grid">
          <div className="social-stat-card">
            <FaSpotify className="stat-logo" />
            <div className="stat-number">{t('stats_section.spotify_followers')}</div>
            <div className="stat-growth"><FaArrowUp style={{ marginRight: '0.25rem', display: 'inline' }} />{t('stats_section.spotify_growth')}</div>
            <div className="stat-platform">{t('stats_section.spotify')}</div>
          </div>
          <div className="social-stat-card">
            <SiSnapchat className="stat-logo" />
            <div className="stat-number">{t('stats_section.snapchat_followers')}</div>
            <div className="stat-growth"><FaArrowUp style={{ marginRight: '0.25rem', display: 'inline' }} />{t('stats_section.snapchat_growth')}</div>
            <div className="stat-platform">{t('stats_section.snapchat')}</div>
          </div>
          <div className="social-stat-card">
            <FaInstagram className="stat-logo" />
            <div className="stat-number">{t('stats_section.instagram_followers')}</div>
            <div className="stat-growth"><FaArrowUp style={{ marginRight: '0.25rem', display: 'inline' }} />{t('stats_section.instagram_growth')}</div>
            <div className="stat-platform">{t('stats_section.instagram')}</div>
          </div>
          <div className="social-stat-card">
            <FaYoutube className="stat-logo" />
            <div className="stat-number">{t('stats_section.youtube_followers')}</div>
            <div className="stat-growth"><FaArrowUp style={{ marginRight: '0.25rem', display: 'inline' }} />{t('stats_section.youtube_growth')}</div>
            <div className="stat-platform">{t('stats_section.youtube')}</div>
          </div>
        </div>
      </section>

      {/* MODAL ALBUM */}
      {selectedAlbum && (
        <div className="vj-overlay" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.95)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '2rem'
        }} onClick={() => { setSelectedAlbum(null); setSelectedSong(null); }}>
          <div style={{
            backgroundColor: '#0a0a0a',
            borderRadius: '1.5rem',
            overflowY: 'auto',
            maxWidth: '800px',
            width: '100%',
            maxHeight: '80vh',
            position: 'relative',
            boxShadow: '0 20px 80px rgba(212, 175, 55, 0.3)',
            display: 'flex',
            border: '1px solid rgba(212, 175, 55, 0.3)'
          }} onClick={(e) => e.stopPropagation()} className="modal-scroll vj-dialog">
            <button
              onClick={() => { setSelectedAlbum(null); setSelectedSong(null); }}
              style={{
                position: 'absolute',
                top: '1.5rem',
                right: '1.5rem',
                background: 'rgba(212, 175, 55, 0.2)',
                border: '1px solid rgba(212, 175, 55, 0.4)',
                color: '#d4af37',
                fontSize: '1.5rem',
                cursor: 'pointer',
                width: '2.5rem',
                height: '2.5rem',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 10,
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(212, 175, 55, 0.3)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(212, 175, 55, 0.2)'; }}
            >
              <FaTimes />
            </button>

            {selectedAlbum.songs && selectedAlbum.songs.length === 1 ? (
              // CLIP LAYOUT - Video centered
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', padding: '2rem' }}>
                <h2 style={{ margin: '3.5rem 0 1.5rem 0', color: '#d4af37', fontSize: '1.3rem', fontWeight: 700, textAlign: 'center' }}>{selectedAlbum.title}</h2>

                {selectedSong && selectedSong.audioUrl && (
                  <div style={{ marginBottom: '1.5rem', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
                    {!selectedSong.youtubeUrl && selectedAlbum.coverImage && (
                      <img src={mediaUrl(selectedAlbum.coverImage)} alt={selectedSong.title} style={{ width: '100%', maxWidth: '260px', aspectRatio: '1', objectFit: 'cover', borderRadius: '1rem' }} />
                    )}
                    <audio key={selectedSong.id} controls autoPlay={!selectedSong.youtubeUrl} src={mediaUrl(selectedSong.audioUrl)} style={{ width: '100%', colorScheme: 'dark' }} />
                  </div>
                )}

                {selectedSong && selectedSong.youtubeUrl && (
                  <div style={{ marginBottom: '1.5rem', width: '100%' }}>
                    <iframe
                      width="100%"
                      height="300"
                      src={`https://www.youtube.com/embed/${selectedSong.youtubeUrl.split('v=')[1]?.split('&')[0]}?autoplay=1`}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      style={{ borderRadius: '0.5rem' }}
                    />
                  </div>
                )}

                {selectedSong?.youtubeUrl && (
                  <p style={{ textAlign: 'center', fontSize: '0.85rem', marginTop: '1rem' }}>
                    <a
                      href={selectedSong.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: '#d4af37' }}
                    >
                      <FaYoutube aria-hidden /> {t('music.watch_on_youtube')}
                    </a>
                  </p>
                )}

                {selectedSong?.lyrics && (
                  <div style={{ marginTop: '1rem', maxHeight: '220px', overflowY: 'auto', padding: '1rem', backgroundColor: 'rgba(212, 175, 55, 0.05)', borderRadius: '0.5rem', border: '1px solid rgba(212, 175, 55, 0.2)' }} className="lyrics-scroll">
                    <p style={{ color: '#999', fontSize: '0.7rem', textTransform: 'uppercase', margin: '0 0 0.75rem 0' }}>{t('music.lyrics')}</p>
                    <p style={{ color: '#ddd', fontSize: '0.85rem', lineHeight: '1.6', margin: 0, whiteSpace: 'pre-wrap' }}>{selectedSong.lyrics}</p>
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* LEFT - COVER & NOW PLAYING (Albums) */}
                <div style={{ flex: '0 0 50%', padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid rgba(212, 175, 55, 0.2)' }}>
                  <img
                    src={mediaUrl(selectedAlbum.coverImage)}
                    alt={selectedAlbum.title}
                    style={{
                      width: '100%',
                      maxWidth: '300px',
                      aspectRatio: '1',
                      objectFit: 'cover',
                      borderRadius: '1rem',
                      marginBottom: '2rem',
                      boxShadow: '0 10px 40px rgba(212, 175, 55, 0.2)'
                    }}
                  />

                  <h2 style={{ margin: '3.5rem 0 0.5rem 0', color: '#d4af37', fontSize: '1.5rem', fontWeight: 700, textAlign: 'center' }}>{selectedAlbum.title}</h2>
                  <p style={{ color: '#999', marginBottom: '1.5rem', fontSize: '0.85rem', textAlign: 'center' }}>
                    {new Date(selectedAlbum.releaseDate).getUTCFullYear()}
                  </p>

                  {selectedSong && (
                    <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid rgba(212, 175, 55, 0.2)', width: '100%', textAlign: 'center' }}>
                      <p style={{ color: '#999', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 0.75rem 0' }}>{t('music.now_playing')}</p>
                      <p style={{ color: '#d4af37', fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>{selectedSong.title}</p>
                    </div>
                  )}
                </div>

                {/* RIGHT - SONGS LIST (Albums) */}
                {selectedAlbum.songs && selectedAlbum.songs.length > 0 && (
                  <div style={{ flex: '0 0 50%', padding: '2rem', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <h3 style={{ color: '#d4af37', fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1.5rem 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {t('music.songs_count')} ({selectedAlbum.songs.length})
                </h3>

                {selectedSong && (
                  <>
                    {selectedSong.audioUrl && (
                      <audio key={selectedSong.id} controls autoPlay src={mediaUrl(selectedSong.audioUrl)} style={{ width: '100%', marginBottom: '1rem', colorScheme: 'dark' }} />
                    )}

                    {selectedSong.youtubeUrl && (
                      <div style={{ marginBottom: '1.5rem' }}>
                        <iframe
                          width="100%"
                          height="140"
                          src={`https://www.youtube.com/embed/${selectedSong.youtubeUrl.split('v=')[1]?.split('&')[0]}?autoplay=${selectedSong.audioUrl ? 0 : 1}`}
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          style={{ borderRadius: '0.5rem' }}
                        />
                      </div>
                    )}

                    {selectedSong.lyrics && (
                      <div style={{
                        marginBottom: '1rem',
                        maxHeight: '200px',
                        overflowY: 'scroll',
                        padding: '1rem',
                        backgroundColor: 'rgba(212, 175, 55, 0.05)',
                        borderRadius: '0.5rem',
                        border: '1px solid rgba(212, 175, 55, 0.2)'
                      }} className="lyrics-scroll">
                        <p style={{ color: '#999', fontSize: '0.7rem', textTransform: 'uppercase', margin: '0 0 0.75rem 0' }}>{t('music.lyrics')}</p>
                        <p style={{ color: '#ddd', fontSize: '0.85rem', lineHeight: '1.6', margin: 0, whiteSpace: 'pre-wrap' }}>
                          {selectedSong.lyrics}
                        </p>
                      </div>
                    )}
                  </>
                )}

                <div style={{
                  flex: 1,
                  overflowY: 'scroll',
                  paddingRight: '0.75rem',
                  scrollBehavior: 'smooth'
                }}
                className="songs-scroll"
                >
                  {selectedAlbum.songs.map((song: any, idx: number) => (
                    <div
                      key={song.id}
                      onClick={() => setSelectedSong(song)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '0.85rem',
                        borderRadius: '0.5rem',
                        marginBottom: '0.5rem',
                        cursor: 'pointer',
                        transition: 'all 0.15s',
                        backgroundColor: selectedSong?.id === song.id ? 'rgba(212, 175, 55, 0.15)' : 'transparent',
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(212, 175, 55, 0.1)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = selectedSong?.id === song.id ? 'rgba(212, 175, 55, 0.15)' : 'transparent'; }}
                    >
                      <span style={{ color: '#d4af37', fontSize: '1rem', fontWeight: 700, minWidth: '1.5rem' }}>{String(idx + 1).padStart(2, '0')}</span>
                      <div style={{ flex: 1, marginLeft: '1rem' }}>
                        <p style={{ color: selectedSong?.id === song.id ? '#d4af37' : '#fff', fontWeight: selectedSong?.id === song.id ? 700 : 500, margin: 0, fontSize: '0.9rem' }}>{song.title}</p>
                      </div>
                      {(song.youtubeUrl || song.audioUrl) && (
                        <span style={{ color: selectedSong?.id === song.id ? '#d4af37' : '#666', fontSize: '1rem', marginLeft: '0.75rem', fontWeight: 'bold', transition: 'color 0.15s', display: 'flex', alignItems: 'center' }}>
                          <FaPlay />
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
              </>
            )}
          </div>
        </div>
      )}

      {/* CONTACT SECTION */}
      <section className="section" id="contact" style={{ paddingTop: '4rem', paddingBottom: '4rem' }}>
        <h2>{t('contact.section_title').split(' ')[0]} <span style={{ color: '#d4af37' }}>{t('contact.section_title').split(' ')[1]}</span></h2>
        <div style={{ maxWidth: '600px', margin: '2rem auto', padding: '2rem', background: 'rgba(212, 175, 55, 0.05)', borderRadius: '0.75rem', border: '1px solid rgba(212, 175, 55, 0.2)' }}>
          <form style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <label style={{ color: '#d4af37', display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>{t('contact.name_label')}</label>
              <input type="text" placeholder={t('contact.name_placeholder')} style={{ width: '100%', padding: '0.75rem', background: '#1a1a1a', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '0.5rem', color: '#fff' }} />
            </div>
            <div>
              <label style={{ color: '#d4af37', display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>{t('contact.email_label')}</label>
              <input type="email" placeholder={t('contact.email_placeholder')} style={{ width: '100%', padding: '0.75rem', background: '#1a1a1a', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '0.5rem', color: '#fff' }} />
            </div>
            <div>
              <label style={{ color: '#d4af37', display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>{t('contact.message_label')}</label>
              <textarea placeholder={t('contact.message_placeholder')} rows={5} style={{ width: '100%', padding: '0.75rem', background: '#1a1a1a', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '0.5rem', color: '#fff', fontFamily: 'inherit' }} />
            </div>
            <button type="submit" style={{ padding: '0.75rem 2rem', background: '#d4af37', color: '#000', border: 'none', borderRadius: '0.5rem', fontWeight: 600, cursor: 'pointer', textTransform: 'uppercase' }}>{t('contact.submit')}</button>
          </form>
        </div>
      </section>

      {/* MODAL BIO */}
      {showBioModal && (
        <div className="vj-overlay" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '2rem'
        }}>
          <div className="vj-dialog" style={{
            backgroundColor: '#0a0a0a',
            borderRadius: '0.75rem',
            maxWidth: '90%',
            maxHeight: '90vh',
            overflow: 'auto',
            padding: '3rem',
            position: 'relative',
            border: '1px solid rgba(212, 175, 55, 0.2)'
          }}>
            <button onClick={() => setShowBioModal(false)} style={{
              position: 'absolute',
              top: '1rem',
              right: '1rem',
              background: 'none',
              border: 'none',
              color: '#d4af37',
              fontSize: '2rem',
              cursor: 'pointer',
              padding: 0,
              width: '2rem',
              height: '2rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <FaTimes />
            </button>

            <h2 style={{ color: '#d4af37', fontSize: '2rem', marginBottom: '1.5rem', marginTop: 0 }}>{t('bio.modal_title')}</h2>
            <div style={{ color: '#fff', lineHeight: '1.8', fontSize: '1rem' }}>
              {bioParagraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
