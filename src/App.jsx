import { useState, useMemo } from 'react'
import PersistentSkybox360 from './components/PersistentSkybox360'
import SaraswatiSanctum3D from './components/SaraswatiSanctum3D'
import AiSingingGuru from './components/AiSingingGuru'
import VirtualRiyazStudio from './components/VirtualRiyazStudio'
import VirtualConcertHall3D from './components/VirtualConcertHall3D'
import MusicAcademyHub from './components/MusicAcademyHub'
import { detectGraphicsCapabilities } from './utils/graphicsTier'

export default function App() {
  const capabilities = useMemo(() => detectGraphicsCapabilities(), [])
  const [tierKey, setTierKey] = useState(capabilities.recommended)
  const [lang, setLang] = useState('en')
  const [tonicSa, setTonicSa] = useState(277.18)
  const [ragaId, setRagaId] = useState('yaman')
  const [bpm, setBpm] = useState(96)
  const [menuOpen, setMenuOpen] = useState(false)
  const [recentSessions, setRecentSessions] = useState([])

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
      <PersistentSkybox360 enabled={tierKey !== 'calm'} />
      <div style={{ position: 'relative', zIndex: 2 }}>
      <header className="kma-nav">
        <div className="kma-wrap kma-nav-inner">
          <a href="#top" className="kma-brand">
            <img src="/assets/assets/images/teacher/konika_logo.png" alt="Konika Music Academy" width="32" height="32" />
            <span>KANIKA MUSIC ACADEMY</span>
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
            <a href="#ai-guru" onClick={() => setMenuOpen(false)}>AI Guru</a>
            <a href="#riyaz-studio" onClick={() => setMenuOpen(false)}>Riyaz Studio</a>
            <a href="#concert-hall" onClick={() => setMenuOpen(false)}>3D Concert Hall</a>
            <a href="#artist" onClick={() => setMenuOpen(false)}>Artist</a>
            <a href="#courses" onClick={() => setMenuOpen(false)}>Academy</a>
            <a href="#enrol" onClick={() => setMenuOpen(false)}>Book Trial</a>
            <div style={{ display: 'inline-flex', gap: 5 }}>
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
        <SaraswatiSanctum3D
          lang={lang}
          capabilities={capabilities}
          tierKey={tierKey}
          onChangeTier={setTierKey}
          onLaunchFlutter={launchFlutterAcademy}
        />
        <AiSingingGuru
          lang={lang}
          tonicSa={tonicSa}
          onChangeTonic={setTonicSa}
          ragaId={ragaId}
          bpm={bpm}
          onSessionLogged={(entry) => setRecentSessions((prev) => [entry, ...prev])}
        />
        <VirtualRiyazStudio
          lang={lang}
          tonicSa={tonicSa}
          ragaId={ragaId}
          onChangeRaga={setRagaId}
          bpm={bpm}
          onChangeBpm={setBpm}
        />
        <VirtualConcertHall3D tierKey={tierKey} onLaunchFlutter={launchFlutterAcademy} />
        <MusicAcademyHub recentSessions={recentSessions} />
      </main>

      <footer className="kma-footer">
        <div className="kma-wrap" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <strong style={{ color: '#fde68a' }}>Konika Music Academy</strong> · Founded by Konika Mukherjee (CEO, Universe Invedors)<br />
            Where Music Meets Divinity — Hindustani Classical · Rabindra Sangeet · Instrumental Conservatory · konikamusic.com
          </div>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
            <a href="https://company.universeinvedors.tech/" target="_blank" rel="noopener noreferrer">Universe Invedors</a>
            <a href="https://play.google.com/store/apps/details?id=com.universeinvedors.konikamusicacademy" target="_blank" rel="noopener noreferrer">Google Play App</a>
            <a href="https://universeinvedors.info/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>
          </div>
        </div>
      </footer>
      </div>
    </div>
  )
}
