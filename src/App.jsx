import { useState, useMemo, useEffect, lazy, Suspense } from 'react'
import AiSingingGuru from './components/AiSingingGuru'
import VirtualRiyazStudio from './components/VirtualRiyazStudio'
import MusicAcademyHub from './components/MusicAcademyHub'
import StaticConservatoryHero from './components/StaticConservatoryHero'
import { detectGraphicsCapabilities } from './utils/graphicsTier'

const PersistentSkybox360 = lazy(() => import('./components/PersistentSkybox360'))
const SaraswatiSanctum3D = lazy(() => import('./components/SaraswatiSanctum3D'))
const VirtualConcertHall3D = lazy(() => import('./components/VirtualConcertHall3D'))
const SangeetGuruBot3D = lazy(() => import('./components/SangeetGuruBot3D'))

const VALID_THEMES = ['ultra', 'dark', 'light']
const THEME_META = [
  { id: 'ultra', label: 'Ultra', icon: '✨' },
  { id: 'dark', label: 'Dark', icon: '🌙' },
  { id: 'light', label: 'Light', icon: '☀️' },
]

function readInitialTheme() {
  try {
    const attr = document.documentElement.dataset.theme
    if (VALID_THEMES.includes(attr)) return attr
    const saved = window.localStorage?.getItem('kma_theme_v1')
    if (VALID_THEMES.includes(saved)) return saved
  } catch {
    // storage unavailable
  }
  return 'ultra'
}

export default function App() {
  const capabilities = useMemo(() => detectGraphicsCapabilities(), [])
  const [tierKey, setTierKey] = useState(capabilities.recommended)
  const [theme, setTheme] = useState(readInitialTheme)
  const [lang, setLang] = useState('en')
  const [tonicSa, setTonicSa] = useState(277.18)
  const [ragaId, setRagaId] = useState('yaman')
  const [bpm, setBpm] = useState(96)
  const [menuOpen, setMenuOpen] = useState(false)
  const [recentSessions, setRecentSessions] = useState([])
  const [immersive3D, setImmersive3D] = useState(true)
  const [recommendedCourse, setRecommendedCourse] = useState('')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const metaTheme = document.querySelector('meta[name="theme-color"]')
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'light' ? '#FFF8EA' : theme === 'dark' ? '#0B111A' : '#140F20')
    }
    try {
      window.localStorage?.setItem('kma_theme_v1', theme)
    } catch {
      // ignore storage errors
    }
  }, [theme])

  const launchFlutterAcademy = () => {
    const shell = document.getElementById('root')
    if (shell) shell.style.display = 'none'
    const s = document.createElement('script')
    s.src = 'flutter_bootstrap.js'
    s.async = true
    document.body.appendChild(s)
  }

  return (
    <div className="kma-app-root" style={{ position: 'relative' }}>
      {immersive3D && (
        <Suspense fallback={null}>
          <PersistentSkybox360 enabled={tierKey !== 'calm'} theme={theme} />
        </Suspense>
      )}
      <div style={{ position: 'relative', zIndex: 2 }}>
      <header className="kma-nav">
        <div className="kma-wrap kma-nav-inner">
          <a href="#top" className="kma-brand">
            <img src="/assets/assets/images/teacher/konika_logo.png" alt="Konika Music Academy" width="32" height="32" />
            <span>KONIKA MUSIC ACADEMY</span>
          </a>

          <button
            type="button"
            className="kma-menu-toggle"
            aria-label="Toggle Navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            ☰
          </button>

          <nav className={`kma-nav-links ${menuOpen ? 'open' : ''}`} aria-label="Main navigation">
            <a href="/online-music-classes/" onClick={() => setMenuOpen(false)}>Online Classes</a>
            <a href="#ai-guru" onClick={() => setMenuOpen(false)}>AI Guru</a>
            <a href="#riyaz-studio" onClick={() => setMenuOpen(false)}>Riyaz Studio</a>
            <a href="#concert-hall" onClick={() => setMenuOpen(false)}>3D Concert Hall</a>
            <a href="#artist" onClick={() => setMenuOpen(false)}>Artist</a>
            <a href="#courses" onClick={() => setMenuOpen(false)}>Academy</a>
            <a href="#enrol" onClick={() => setMenuOpen(false)}>Book Trial</a>

            <div className="kma-theme-group" role="group" aria-label="Theme mode">
              {THEME_META.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  data-theme-choice={t.id}
                  className={`kma-theme-btn ${theme === t.id ? 'active' : ''}`}
                  aria-pressed={theme === t.id}
                  onClick={() => setTheme(t.id)}
                >
                  {t.icon} {t.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'inline-flex', gap: 5 }} role="group" aria-label="Language">
              {[['en', 'EN'], ['bn', 'বাংলা'], ['hi', 'हिन्दी']].map(([code, label]) => (
                <button
                  key={code}
                  type="button"
                  className={`kma-chip ${lang === code ? 'active' : ''}`}
                  aria-pressed={lang === code}
                  onClick={() => {
                    setLang(code)
                    document.documentElement.lang = code
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </nav>
        </div>
      </header>

      <main>
        {immersive3D ? (
          <Suspense fallback={<StaticConservatoryHero theme={theme} onEnable3D={() => setImmersive3D(true)} />}>
            <SaraswatiSanctum3D
              theme={theme}
              lang={lang}
              capabilities={capabilities}
              tierKey={tierKey}
              onChangeTier={setTierKey}
              onLaunchFlutter={launchFlutterAcademy}
            />
          </Suspense>
        ) : (
          <StaticConservatoryHero theme={theme} onEnable3D={() => setImmersive3D(true)} />
        )}
        <AiSingingGuru
          lang={lang}
          tonicSa={tonicSa}
          onChangeTonic={setTonicSa}
          ragaId={ragaId}
          bpm={bpm}
          onSessionLogged={(entry) => setRecentSessions((prev) => [entry, ...prev])}
          onRecommendCourse={setRecommendedCourse}
        />
        <VirtualRiyazStudio
          lang={lang}
          tonicSa={tonicSa}
          ragaId={ragaId}
          onChangeRaga={setRagaId}
          bpm={bpm}
          onChangeBpm={setBpm}
        />
        {immersive3D && (
          <Suspense fallback={<section style={{ minHeight: 320 }} aria-label="Loading 3D Concert Hall" />}>
            <VirtualConcertHall3D tierKey={tierKey} onLaunchFlutter={launchFlutterAcademy} />
          </Suspense>
        )}
        <MusicAcademyHub recentSessions={recentSessions} recommendedCourse={recommendedCourse} />
      </main>

      <footer className="kma-footer">
        <div className="kma-wrap" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <strong>Konika Music Academy</strong> · Founded by Konika Mukherjee (CEO, Universe Invedors)<br />
            Where Music Meets Divinity — Hindustani Classical · Rabindra Sangeet · Instrumental Conservatory · konikamusic.com
          </div>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
            <a href="https://company.universeinvedors.tech/" target="_blank" rel="noopener noreferrer">Universe Invedors</a>
            <a href="https://play.google.com/store/apps/details?id=com.universeinvedors.konikamusicacademy" target="_blank" rel="noopener noreferrer">Google Play App</a>
            <a href="https://universeinvedors.info/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>
          </div>
        </div>
      </footer>
      {immersive3D && (
        <Suspense fallback={null}>
          <SangeetGuruBot3D lang={lang} />
        </Suspense>
      )}
      </div>
    </div>
  )
}
