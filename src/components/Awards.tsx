import { CSSProperties, ReactNode, useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import '../styles/Awards.css'

type Metal = 'platinum' | 'gold'

const PALETTES: Record<Metal, { light: string; mid: string; dark: string; deep: string; disc: string }> = {
  platinum: { light: '#ffffff', mid: '#d4d4d4', dark: '#7c7c7c', deep: '#3d3d3d', disc: '#262626' },
  gold: { light: '#fff1b8', mid: '#e9bf4f', dark: '#9a6c1c', deep: '#4a3208', disc: '#2a2113' },
}

// Point on a circle, the angle measured clockwise from twelve o'clock.
const polar = (cx: number, cy: number, r: number, degrees: number) => {
  const a = (degrees * Math.PI) / 180
  return { x: cx + r * Math.sin(a), y: cy - r * Math.cos(a) }
}

const CX = 120
const CY = 100
const STEM_RADIUS = 86

// Left half of the laurel wreath, from the bottom of the medal up to ten o'clock.
// The right half is the same branch mirrored.
const LEAVES = Array.from({ length: 10 }, (_, index) => {
  const angle = 202 + index * 12.6
  const point = polar(CX, CY, STEM_RADIUS, angle)
  const size = 1.08 - index * 0.05
  // The branch grows clockwise: a leaf points along the stem, turned outwards or inwards.
  return [
    { ...point, rotate: angle - 42, length: 24 * size, width: 6.6 * size },
    { ...point, rotate: angle + 34, length: 19 * size, width: 5.4 * size },
  ]
}).flat()

const STEM_START = polar(CX, CY, STEM_RADIUS, 168)
const STEM_END = polar(CX, CY, STEM_RADIUS, 322)
const TIP = STEM_END

const leafPath = (length: number, width: number) =>
  `M0 0C${length * 0.3} ${-width} ${length * 0.72} ${-width} ${length} 0C${length * 0.72} ${width} ${length * 0.3} ${width} 0 0Z`

const starPath = (cx: number, cy: number, outer: number, inner: number) =>
  Array.from({ length: 10 }, (_, index) => {
    const point = polar(cx, cy, index % 2 ? inner : outer, index * 36)
    return `${index ? 'L' : 'M'}${point.x.toFixed(2)} ${point.y.toFixed(2)}`
  }).join('') + 'Z'

const sparklePath = (x: number, y: number, size: number) =>
  `M${x} ${y - size}Q${x + size * 0.12} ${y - size * 0.12} ${x + size} ${y}Q${x + size * 0.12} ${y + size * 0.12} ${x} ${y + size}` +
  `Q${x - size * 0.12} ${y + size * 0.12} ${x - size} ${y}Q${x - size * 0.12} ${y - size * 0.12} ${x} ${y - size}Z`

type MedalProps = {
  metal: Metal
  ring: 'bevel' | 'line'
  children: (ids: { fill: string; text: string }) => ReactNode
}

function Medal({ metal, ring, children }: MedalProps) {
  const id = useId().replace(/:/g, '')
  const palette = PALETTES[metal]
  const ids = {
    leaf: `${id}-leaf`,
    ring: `${id}-ring`,
    disc: `${id}-disc`,
    rays: `${id}-rays`,
    clip: `${id}-clip`,
    glow: `${id}-glow`,
    fill: `${id}-fill`,
    text: `${id}-text`,
    branch: `${id}-branch`,
    shine: `${id}-shine`,
    face: `${id}-face`,
  }
  const sparkle = polar(CX, CY, 64, 312)
  const smallSparkle = polar(CX, CY, 64, 138)

  return (
    <svg className="award-medal" viewBox="0 0 240 212" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={ids.leaf} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={palette.light} />
          <stop offset="0.45" stopColor={palette.mid} />
          <stop offset="0.55" stopColor={palette.dark} />
          <stop offset="1" stopColor={palette.deep} />
        </linearGradient>
        <linearGradient id={ids.ring} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={palette.light} />
          <stop offset="0.22" stopColor={palette.mid} />
          <stop offset="0.45" stopColor={palette.deep} />
          <stop offset="0.62" stopColor={palette.mid} />
          <stop offset="0.8" stopColor={palette.dark} />
          <stop offset="1" stopColor={palette.light} />
        </linearGradient>
        <linearGradient id={ids.fill} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={palette.light} />
          <stop offset="0.5" stopColor={palette.mid} />
          <stop offset="1" stopColor={palette.dark} />
        </linearGradient>
        <linearGradient id={ids.text} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={palette.light} />
          <stop offset="0.6" stopColor={palette.mid} />
          <stop offset="1" stopColor={palette.dark} />
        </linearGradient>
        <radialGradient id={ids.disc} cx="0.42" cy="0.36" r="0.75">
          <stop offset="0" stopColor={palette.disc} />
          <stop offset="0.65" stopColor="#0b0a08" />
          <stop offset="1" stopColor="#040404" />
        </radialGradient>
        <radialGradient id={ids.rays} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={palette.light} stopOpacity="0.32" />
          <stop offset="1" stopColor={palette.light} stopOpacity="0" />
        </radialGradient>
        <clipPath id={ids.clip}>
          <circle cx={CX} cy={CY} r="57" />
        </clipPath>
        <linearGradient id={ids.shine} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={ids.face}>
          <circle cx={CX} cy={CY} r="70.5" />
        </clipPath>
        <filter id={ids.glow} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
        <g id={ids.branch}>
          <path
            d={`M${STEM_START.x} ${STEM_START.y}A${STEM_RADIUS} ${STEM_RADIUS} 0 0 1 ${STEM_END.x} ${STEM_END.y}`}
            fill="none"
            stroke={`url(#${ids.ring})`}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {LEAVES.map((leaf, index) => (
            <path
              key={index}
              d={leafPath(leaf.length, leaf.width)}
              transform={`translate(${leaf.x.toFixed(2)} ${leaf.y.toFixed(2)}) rotate(${leaf.rotate.toFixed(1)})`}
              fill={`url(#${ids.leaf})`}
            />
          ))}
          <path d={leafPath(20, 5.4)} transform={`translate(${TIP.x.toFixed(2)} ${TIP.y.toFixed(2)}) rotate(314)`} fill={`url(#${ids.leaf})`} />
        </g>
      </defs>

      {/* Laurel wreath */}
      <g className="award-medal-laurel">
        <use href={`#${ids.branch}`} />
        <use href={`#${ids.branch}`} transform={`translate(${CX * 2} 0) scale(-1 1)`} />
      </g>

      {/* Medal */}
      <circle cx={CX} cy={CY} r="57" fill={`url(#${ids.disc})`} />
      <g clipPath={`url(#${ids.clip})`} opacity="0.28">
        {Array.from({ length: 24 }, (_, index) => {
          const from = polar(CX, CY, 70, index * 15 - 2.2)
          const to = polar(CX, CY, 70, index * 15 + 2.2)
          return <path key={index} d={`M${CX} ${CY}L${from.x} ${from.y}L${to.x} ${to.y}Z`} fill={`url(#${ids.rays})`} />
        })}
      </g>
      {ring === 'bevel' ? (
        <>
          <circle cx={CX} cy={CY} r="64" fill="none" stroke={`url(#${ids.ring})`} strokeWidth="13" />
          <circle cx={CX} cy={CY} r="70.2" fill="none" stroke={palette.light} strokeOpacity="0.45" strokeWidth="0.8" />
          <circle cx={CX} cy={CY} r="57.6" fill="none" stroke="#000" strokeOpacity="0.55" strokeWidth="1.2" />
          <circle cx={CX} cy={CY} r="55.5" fill="none" stroke={palette.mid} strokeOpacity="0.28" strokeWidth="1" />
        </>
      ) : (
        <>
          <circle cx={CX} cy={CY} r="62" fill="none" stroke={palette.mid} strokeOpacity="0.55" strokeWidth="7" filter={`url(#${ids.glow})`} />
          <circle cx={CX} cy={CY} r="62" fill="none" stroke={`url(#${ids.ring})`} strokeWidth="3.4" />
          <circle cx={CX} cy={CY} r="57" fill="none" stroke={palette.mid} strokeOpacity="0.18" strokeWidth="1" />
        </>
      )}

      {/* Light sweeping across the medal when it appears */}
      <g clipPath={`url(#${ids.face})`}>
        <rect className="award-medal-shine" x="-40" y="-20" width="36" height="250" fill={`url(#${ids.shine})`} transform="rotate(22 120 100)" />
      </g>

      {/* Light catching the rim */}
      <circle cx={sparkle.x} cy={sparkle.y} r="7" fill={palette.light} opacity="0.55" filter={`url(#${ids.glow})`} />
      <path d={sparklePath(sparkle.x, sparkle.y, 13)} fill="#fff" opacity="0.9" />
      <path d={sparklePath(smallSparkle.x, smallSparkle.y, 6)} fill="#fff" opacity="0.6" />

      {children({ fill: `url(#${ids.fill})`, text: `url(#${ids.text})` })}
    </svg>
  )
}

function MedalLabel({ label, fill, star = true }: { label: string; fill: string; star?: boolean }) {
  // Wide enough to fill the disc without touching it, whatever the language.
  const size = Math.min(30, 100 / (label.length * 0.7))
  return (
    <>
      <text
        x={CX}
        y={star ? CY - 2 : CY + 1}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={size.toFixed(1)}
        fontWeight="700"
        letterSpacing="1"
        fill={fill}
        className="award-medal-text"
      >
        {label}
      </text>
      {star && <path d={starPath(CX, CY + 25, 7.5, 3.2)} fill={fill} />}
    </>
  )
}

const playIcon = (fill: string) => (
  <>
    <rect x={CX - 28} y={CY - 20} width="56" height="40" rx="11" fill={fill} />
    <path d={`M${CX - 8} ${CY - 11}L${CX + 12} ${CY}L${CX - 8} ${CY + 11}Z`} fill="#1a1308" />
  </>
)

const chartIcon = (fill: string) => (
  <>
    <rect x={CX - 27} y={CY + 2} width="12" height="22" rx="1.5" fill={fill} />
    <rect x={CX - 11} y={CY - 8} width="12" height="32" rx="1.5" fill={fill} />
    <rect x={CX + 5} y={CY - 17} width="12" height="41" rx="1.5" fill={fill} />
    <path
      d={`M${CX - 30} ${CY - 6}L${CX - 14} ${CY - 18}L${CX - 2} ${CY - 12}L${CX + 20} ${CY - 32}`}
      fill="none"
      stroke={fill}
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d={`M${CX + 26} ${CY - 38}L${CX + 23} ${CY - 22}L${CX + 11} ${CY - 34}Z`} fill={fill} />
  </>
)

function Microphone() {
  const id = useId().replace(/:/g, '')
  return (
    <svg className="awards-mic" viewBox="0 0 300 440" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${id}-halo`} cx="0.5" cy="0.42" r="0.5">
          <stop offset="0" stopColor="#f3c65a" stopOpacity="0.35" />
          <stop offset="1" stopColor="#f3c65a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-cylinder`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#060504" />
          <stop offset="0.2" stopColor="#2c2417" />
          <stop offset="0.33" stopColor="#5a4a2c" />
          <stop offset="0.5" stopColor="#1a150d" />
          <stop offset="0.82" stopColor="#3b311f" />
          <stop offset="1" stopColor="#060504" />
        </linearGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3b2d12" />
          <stop offset="0.3" stopColor="#f1d27a" />
          <stop offset="0.55" stopColor="#7a5a1e" />
          <stop offset="0.8" stopColor="#f6dc8e" />
          <stop offset="1" stopColor="#3b2d12" />
        </linearGradient>
        <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.9" />
          <stop offset="0.3" stopColor="#000" stopOpacity="0" />
          <stop offset="0.62" stopColor="#000" stopOpacity="0.1" />
          <stop offset="1" stopColor="#000" stopOpacity="0.92" />
        </linearGradient>
        <radialGradient id={`${id}-knob`} cx="0.35" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#f6dc8e" />
          <stop offset="0.5" stopColor="#7a5a1e" />
          <stop offset="1" stopColor="#1c150a" />
        </radialGradient>
        <pattern id={`${id}-mesh`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="7" height="7" fill="none" stroke="#e9c76b" strokeOpacity="0.5" strokeWidth="1.1" />
        </pattern>
        <clipPath id={`${id}-head`}>
          <path d="M82 238V112a68 68 0 0 1 136 0v126z" />
        </clipPath>
        <filter id={`${id}-soft`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
      </defs>

      <ellipse cx="150" cy="180" rx="135" ry="150" fill={`url(#${id}-halo)`} filter={`url(#${id}-soft)`} />

      {/* Yoke */}
      <path d="M58 250v86q0 52 92 52t92-52v-86" fill="none" stroke="#1c150a" strokeWidth="14" strokeLinecap="round" />
      <path d="M58 250v86q0 52 92 52t92-52v-86" fill="none" stroke={`url(#${id}-gold)`} strokeWidth="3" strokeOpacity="0.8" strokeLinecap="round" />
      <rect x="140" y="384" width="20" height="56" fill="#16110a" />

      {/* Grille */}
      <g clipPath={`url(#${id}-head)`}>
        <rect x="80" y="40" width="140" height="200" fill={`url(#${id}-cylinder)`} />
        <rect x="80" y="40" width="140" height="200" fill={`url(#${id}-mesh)`} />
        <rect x="80" y="40" width="140" height="200" fill={`url(#${id}-shade)`} />
        <ellipse cx="116" cy="120" rx="16" ry="64" fill="#fff" opacity="0.07" />
      </g>
      <path d="M82 238V112a68 68 0 0 1 136 0v126" fill="none" stroke={`url(#${id}-gold)`} strokeWidth="3.5" />
      <rect x="145" y="44" width="10" height="194" rx="3" fill={`url(#${id}-gold)`} opacity="0.9" />

      {/* Body */}
      <rect x="72" y="234" width="156" height="14" rx="4" fill={`url(#${id}-gold)`} />
      <rect x="78" y="248" width="144" height="88" fill={`url(#${id}-cylinder)`} />
      <path d="M78 250h144M78 334h144" stroke="#e9c76b" strokeOpacity="0.55" strokeWidth="1.5" />
      <ellipse cx="150" cy="336" rx="72" ry="7" fill="#0b0805" />

      {/* Knobs */}
      <circle cx="58" cy="262" r="14" fill={`url(#${id}-knob)`} />
      <circle cx="242" cy="262" r="14" fill={`url(#${id}-knob)`} />
      <circle cx="58" cy="262" r="5" fill="#1c150a" />
      <circle cx="242" cy="262" r="5" fill="#1c150a" />
    </svg>
  )
}

// Fine gold dust, placed the same way on every visit.
const DUST = (() => {
  let seed = 11
  const random = () => {
    seed = (seed * 9301 + 49297) % 233280
    return seed / 233280
  }
  return Array.from({ length: 70 }, () => ({
    x: 40 + random() * 60,
    y: 4 + random() * 80,
    r: 0.6 + random() * 1.6,
    o: 0.25 + random() * 0.6,
  }))
})()

function Backdrop() {
  return (
    <div className="awards-backdrop" aria-hidden="true">
      <div className="awards-disc" />
      <svg className="awards-dust" viewBox="0 0 100 100" preserveAspectRatio="none">
        {DUST.map((dot, index) => (
          <circle key={index} cx={dot.x} cy={dot.y} r={dot.r / 10} fill="#f5d27a" opacity={dot.o} />
        ))}
      </svg>
      <svg className="awards-ribbon awards-ribbon-left" viewBox="0 0 640 300" preserveAspectRatio="xMinYMax meet">
        <defs>
          <linearGradient id="awards-ribbon-left" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#f2c75c" stopOpacity="0" />
            <stop offset="0.35" stopColor="#f2c75c" stopOpacity="0.9" />
            <stop offset="1" stopColor="#f2c75c" stopOpacity="0" />
          </linearGradient>
          <filter id="awards-ribbon-left-glow" x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        <path d="M-20 96C150 120 300 200 420 320L372 320C260 214 130 140 -20 124Z" fill="url(#awards-ribbon-left)" opacity="0.22" />
        <path d="M-20 96C150 120 300 200 420 320" fill="none" stroke="url(#awards-ribbon-left)" strokeWidth="8" opacity="0.7" filter="url(#awards-ribbon-left-glow)" />
        <path d="M-20 96C150 120 300 200 420 320" fill="none" stroke="url(#awards-ribbon-left)" strokeWidth="2" />
        <path d="M-20 124C130 140 260 214 372 320" fill="none" stroke="url(#awards-ribbon-left)" strokeWidth="1.2" opacity="0.75" />
        <path d="M-20 160C110 176 210 226 300 320" fill="none" stroke="url(#awards-ribbon-left)" strokeWidth="1" opacity="0.45" />
        <path d="M-20 214C80 228 150 262 206 320" fill="none" stroke="url(#awards-ribbon-left)" strokeWidth="1" opacity="0.3" />
      </svg>
      <svg className="awards-ribbon awards-ribbon-right" viewBox="0 0 640 420" preserveAspectRatio="xMaxYMax meet">
        <defs>
          <linearGradient id="awards-ribbon-right" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#f2c75c" stopOpacity="0" />
            <stop offset="0.6" stopColor="#f2c75c" stopOpacity="0.95" />
            <stop offset="1" stopColor="#f2c75c" stopOpacity="0.2" />
          </linearGradient>
          <filter id="awards-ribbon-right-glow" x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        <path d="M40 150C260 160 470 110 660 -10" fill="none" stroke="url(#awards-ribbon-right)" strokeWidth="7" opacity="0.45" filter="url(#awards-ribbon-right-glow)" />
        <path d="M40 150C260 160 470 110 660 -10" fill="none" stroke="url(#awards-ribbon-right)" strokeWidth="1.8" />
        <path d="M120 440C300 400 470 360 660 330" fill="none" stroke="url(#awards-ribbon-right)" strokeWidth="6" opacity="0.4" filter="url(#awards-ribbon-right-glow)" />
        <path d="M120 440C300 400 470 360 660 330" fill="none" stroke="url(#awards-ribbon-right)" strokeWidth="1.4" />
        <path d="M220 440C380 410 520 384 660 370L660 392C520 404 390 428 280 440Z" fill="url(#awards-ribbon-right)" opacity="0.12" />
      </svg>
    </div>
  )
}

function Title({ text }: { text: string }) {
  // "PALMARÈS & DISTINCTIONS", "AWARDS & DISTINCTIONS", "PALMARÈS AK BANYE"
  const match = /^(.*?)\s+(&|ak)\s+(.*)$/i.exec(text)
  if (!match) return <span className="awards-title-silver">{text}</span>
  return (
    <>
      <span className="awards-title-silver">{match[1]}</span> <span className="awards-title-joint">{match[2]}</span>{' '}
      <span className="awards-title-gold">{match[3]}</span>
    </>
  )
}

export default function Awards() {
  const { t } = useTranslation()
  const sectionRef = useRef<HTMLElement>(null)
  const [inView, setInView] = useState(false)

  // The cards come in, and the medals catch the light, the first time the section is reached.
  useEffect(() => {
    const section = sectionRef.current
    if (!section || inView) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold: 0.2 }
    )
    observer.observe(section)
    return () => observer.disconnect()
  }, [inView])

  const awards = [
    {
      title: t('accomplishments.kaay_waay'),
      detail: t('accomplishments.platinum_single_amc'),
      medal: (
        <Medal metal="platinum" ring="bevel">
          {({ text }) => <MedalLabel label={t('accomplishments.platinum')} fill={text} />}
        </Medal>
      ),
    },
    {
      title: t('accomplishments.ya_meun'),
      detail: t('accomplishments.gold_record_amc'),
      medal: (
        <Medal metal="gold" ring="bevel">
          {({ text }) => <MedalLabel label={t('accomplishments.gold')} fill={text} />}
        </Medal>
      ),
    },
    {
      title: t('accomplishments.youtube'),
      detail: t('accomplishments.views_100m'),
      medal: (
        <Medal metal="gold" ring="line">
          {({ fill }) => playIcon(fill)}
        </Medal>
      ),
    },
    {
      title: t('accomplishments.kaay_waay'),
      detail: t('accomplishments.youtube_record_senegal'),
      medal: (
        <Medal metal="gold" ring="line">
          {({ fill }) => chartIcon(fill)}
        </Medal>
      ),
    },
  ]

  return (
    <section ref={sectionRef} className={`awards${inView ? ' is-in' : ''}`} aria-labelledby="awards-title">
      <Backdrop />
      <div className="awards-inner">
        <svg className="awards-star" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="awards-star-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#d4af37" stopOpacity="0.2" />
              <stop offset="1" stopColor="#d4af37" stopOpacity="0.03" />
            </linearGradient>
          </defs>
          <path d={starPath(100, 106, 98, 40)} fill="url(#awards-star-fill)" />
        </svg>
        <Microphone />

        <header className="awards-header">
          <p className="awards-eyebrow">
            <span>{t('accomplishments.title')}</span>
          </p>
          <h2 id="awards-title" className="awards-title">
            <Title text={t('accomplishments.palmares_distinctions')} />
          </h2>
          <p className="awards-subtitle">{t('accomplishments.subtitle')}</p>
        </header>

        <ul className="awards-grid">
          {awards.map((award, index) => (
            <li key={index} className="award-card" style={{ '--card': index } as CSSProperties}>
              {award.medal}
              <h3 className="award-title">{award.title}</h3>
              <p className="award-detail">{award.detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
