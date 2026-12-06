export default function StaticConservatoryHero({ theme, onEnable3D }) {
  const isLight = theme === 'light'
  return (
    <section
      id="top"
      style={{
        position: 'relative',
        minHeight: '480px',
        padding: '44px 20px 36px',
        display: 'flex',
        alignItems: 'center',
        background: isLight
          ? 'linear-gradient(120deg, #fff8ea 0%, #f6e7c8 100%)'
          : 'radial-gradient(circle at 80% 20%, rgba(245,200,66,0.16), transparent 45%), linear-gradient(135deg, #140f20 0%, #0b111a 100%)',
        borderBottom: isLight ? '1px solid rgba(180,83,9,0.2)' : '1px solid rgba(245,200,66,0.2)',
      }}
    >
      <div className="kma-wrap" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 24, alignItems: 'center', width: '100%' }}>
        <div>
          <span
            style={{
              display: 'inline-block',
              padding: '4px 12px',
              borderRadius: 999,
              fontSize: '0.76rem',
              fontWeight: 700,
              letterSpacing: '0.06em',
              color: isLight ? '#7c2d12' : '#f5c842',
              background: isLight ? 'rgba(180,83,9,0.12)' : 'rgba(245,200,66,0.14)',
              border: isLight ? '1px solid rgba(180,83,9,0.35)' : '1px solid rgba(245,200,66,0.38)',
              marginBottom: 12,
            }}
          >
            KONIKA MUSIC ACADEMY · DIVINE CONSERVATORY
          </span>
          <h1 style={{ margin: '0 0 10px', fontSize: 'clamp(1.9rem, 4vw, 2.85rem)', lineHeight: 1.15, color: isLight ? '#1f160c' : '#fff8e7' }}>
            Discover your voice. Master your music.
          </h1>
          <p style={{ margin: '0 0 18px', fontSize: '1rem', lineHeight: 1.6, color: isLight ? '#3f2e1e' : '#cbd5e1', maxWidth: 620 }}>
            Teacher-led Hindustani Classical, Rabindra Sangeet &amp; Nazrul Geeti, and Instrumental Conservatory classes paired with interactive Swara Diagnostic and Riyaz practice tools.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
            <a
              href="#enrol"
              style={{
                minHeight: 44,
                padding: '11px 20px',
                borderRadius: 12,
                background: 'linear-gradient(135deg, #f5c842, #d97706)',
                color: '#1a0f04',
                fontWeight: 800,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              Book Free Trial
            </a>
            <a
              href="#riyaz-studio"
              style={{
                minHeight: 44,
                padding: '11px 18px',
                borderRadius: 12,
                border: isLight ? '1px solid rgba(124,45,18,0.35)' : '1px solid rgba(245,200,66,0.4)',
                background: isLight ? 'rgba(255,255,255,0.8)' : 'rgba(20,14,34,0.75)',
                color: isLight ? '#1f160c' : '#f8fafc',
                fontWeight: 700,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              Start Riyaz Practice
            </a>
            <button
              type="button"
              onClick={onEnable3D}
              style={{
                minHeight: 44,
                padding: '11px 16px',
                borderRadius: 12,
                border: isLight ? '1px solid rgba(15,23,42,0.22)' : '1px solid rgba(148,163,184,0.35)',
                background: 'transparent',
                color: isLight ? '#334155' : '#cbd5e1',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Explore 3D Sanctum
            </button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: '0.82rem', fontWeight: 600 }}>
            <span style={{ padding: '4px 10px', borderRadius: 999, background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.35)', color: isLight ? '#166534' : '#bbf7d0' }}>Courses from ₹1,200/mo</span>
            <span style={{ padding: '4px 10px', borderRadius: 999, background: 'rgba(56,189,248,0.12)', border: '1px solid rgba(56,189,248,0.35)', color: isLight ? '#075985' : '#bae6fd' }}>1-on-1 Coaching ₹3,200</span>
            <span style={{ padding: '4px 10px', borderRadius: 999, background: 'rgba(245,200,66,0.12)', border: '1px solid rgba(245,200,66,0.35)', color: isLight ? '#92400e' : '#fde68a' }}>EN · বাংলা · हिन्दी</span>
          </div>
        </div>
      </div>
    </section>
  )
}
