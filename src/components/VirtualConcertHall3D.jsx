import { useState, useRef, useMemo, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { GRAPHICS_TIERS } from '../utils/graphicsTier'
import { audioSynth } from '../utils/audioSynth'

const LIGHTING_MOODS = {
  morning: { name: 'Golden Morning Raag', spot: '#fde68a', rim: '#f472b6', bg: '#160a24' },
  royal: { name: 'Royal Purple Evening', spot: '#c084fc', rim: '#f5c842', bg: '#110620' },
  lotus: { name: 'Lotus Pink Spotlight', spot: '#f472b6', rim: '#fff1f2', bg: '#1c0821' },
  diya: { name: 'Devotional Candlelight', spot: '#fb923c', rim: '#fde047', bg: '#190b06' },
}

function StageSpectrumBars({ color }) {
  const group = useRef()
  const bars = useMemo(() => Array.from({ length: 16 }, (_, i) => i - 7.5), [])

  useFrame(({ clock }) => {
    if (!group.current) return
    const t = clock.elapsedTime
    const e = audioSynth.getAudioEnergy()
    group.current.children.forEach((mesh, i) => {
      const wave = 0.35 + Math.abs(Math.sin(t * 3.2 + i * 0.45)) * (0.65 + e * 3.2)
      mesh.scale.y = wave
      mesh.position.y = wave * 0.45 - 0.55
    })
  })

  return (
    <group ref={group} position={[0, 0.2, -2.5]}>
      {bars.map((x, idx) => (
        <mesh key={idx} position={[x * 0.42, 0, 0]}>
          <boxGeometry args={[0.2, 0.9, 0.2]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.85} roughness={0.25} />
        </mesh>
      ))}
    </group>
  )
}

function AuditoriumStage({ mood }) {
  return (
    <>
      <color attach="background" args={[mood.bg]} />
      <ambientLight intensity={0.45} color="#fff7ed" />
      <spotLight position={[0, 5.5, 3.5]} angle={0.55} penumbra={0.65} intensity={3.2} color={mood.spot} />
      <pointLight position={[-3.5, 2.5, -1.5]} intensity={1.8} color={mood.rim} />
      <pointLight position={[3.5, 2.5, -1.5]} intensity={1.8} color={mood.rim} />

      {/* Polished classical teak & gold auditorium stage */}
      <mesh position={[0, -1.05, -0.5]}>
        <boxGeometry args={[9.5, 0.4, 5.8]} />
        <meshPhysicalMaterial color="#2b1738" metalness={0.35} roughness={0.2} clearcoat={0.9} />
      </mesh>
      {/* Golden proscenium arch */}
      <mesh position={[0, 1.35, -3.2]}>
        <torusGeometry args={[3.9, 0.14, 12, 48, Math.PI]} />
        <meshStandardMaterial color="#f5c842" metalness={0.85} roughness={0.22} />
      </mesh>
      {/* Stage Pillars */}
      {[-3.9, 3.9].map((x, i) => (
        <mesh key={i} position={[x, 0.4, -3.2]}>
          <cylinderGeometry args={[0.22, 0.26, 3.2, 12]} />
          <meshStandardMaterial color="#f5effb" roughness={0.3} metalness={0.12} />
        </mesh>
      ))}
      {/* Acoustic velvet seating tiers */}
      {[-1.5, -2.3].map((z, row) => (
        <mesh key={row} position={[0, -1.45 - row * 0.2, 2.8 - z]}>
          <boxGeometry args={[10.5, 0.35, 0.7]} />
          <meshStandardMaterial color="#4c1d57" roughness={0.85} />
        </mesh>
      ))}
      <StageSpectrumBars color={mood.spot} />
    </>
  )
}

export default function VirtualConcertHall3D({ tierKey, onLaunchFlutter }) {
  const [moodKey, setMoodKey] = useState('royal')
  const [pan, setPan] = useState(0)
  const mood = LIGHTING_MOODS[moodKey]
  const preset = GRAPHICS_TIERS[tierKey] || GRAPHICS_TIERS.balanced

  const updatePan = (val) => {
    setPan(val)
    audioSynth.setSpatialPan(val)
  }

  return (
    <section id="concert-hall" className="kma-section">
      <div className="kma-wrap">
        <p className="kma-eyebrow">ULTRA-REALISTIC 3D MUSICAL AUDITORIUM · SPATIAL AUDIO · VR READY</p>
        <h2 className="kma-h2">Virtual Classical Concert Hall</h2>
        <p className="kma-lead">
          Experience interactive auditorium lighting, stereo spatial audio stage positioning, and authorized Konika Mukherjee classical &amp; Rabindra Sangeet recitals.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14, alignItems: 'center' }}>
          {Object.entries(LIGHTING_MOODS).map(([k, v]) => (
            <button
              key={k}
              type="button"
              onClick={() => setMoodKey(k)}
              className={`kma-chip ${moodKey === k ? 'active' : ''}`}
            >
              💡 {v.name}
            </button>
          ))}
          <button
            type="button"
            className="kma-chip"
            onClick={() => audioSynth.playVeenaChime()}
          >
            🎵 Soundcheck Stage
          </button>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', color: '#fde68a' }}>
            Spatial Pan:
            <input
              type="range"
              min="-1"
              max="1"
              step="0.1"
              value={pan}
              onChange={(e) => updatePan(Number(e.target.value))}
              style={{ width: 110 }}
            />
          </label>
        </div>

        <div
          style={{
            height: 360,
            borderRadius: 20,
            overflow: 'hidden',
            border: '1px solid rgba(245,200,66,0.32)',
            background: mood.bg,
            position: 'relative',
            marginBottom: 20,
          }}
        >
          {preset.enable3D ? (
            <Canvas camera={{ position: [0, 0.9, 6.4], fov: 46 }} dpr={preset.dpr}>
              <Suspense fallback={null}>
                <AuditoriumStage mood={mood} />
                <OrbitControls enableZoom={false} maxPolarAngle={Math.PI / 2} minPolarAngle={Math.PI / 4} />
              </Suspense>
            </Canvas>
          ) : (
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fde68a', padding: 20, textAlign: 'center' }}>
              Lite/Calm Mode Active — Switch to Balanced/Ultra 3D to orbit the Virtual Concert Auditorium.
            </div>
          )}
        </div>

        {/* Authorized Recital Showcase Gallery */}
        <div className="kma-grid-3">
          <figure className="kma-card" style={{ padding: 0, overflow: 'hidden' }}>
            <img src="/assets/assets/gallery/bridal_singer.jpg" alt="Konika Mukherjee Classical & Cultural Vocal Performance" loading="lazy" style={{ width: '100%', height: 220, objectFit: 'cover', objectPosition: 'top center' }} />
            <figcaption style={{ padding: 14 }}>
              <strong style={{ color: '#fde68a' }}>Traditional Vocal Recital</strong>
              <p style={{ fontSize: '0.84rem', color: '#e5d7f5', marginTop: 4 }}>Hindustani Classical Khayal &amp; Rabindra Sangeet stage performance by Konika Mukherjee.</p>
            </figcaption>
          </figure>
          <figure className="kma-card" style={{ padding: 0, overflow: 'hidden' }}>
            <img src="/assets/assets/gallery/gallery_2.jpg" alt="Konika Music Academy Stage & Cultural Heritage" loading="lazy" style={{ width: '100%', height: 220, objectFit: 'cover', objectPosition: 'top center' }} />
            <figcaption style={{ padding: 14 }}>
              <strong style={{ color: '#fde68a' }}>Live Cultural Stage</strong>
              <p style={{ fontSize: '0.84rem', color: '#e5d7f5', marginTop: 4 }}>Bengal musical heritage, Gitabitan repertoire, and devotional recitals.</p>
            </figcaption>
          </figure>
          <figure className="kma-card" style={{ padding: 0, overflow: 'hidden' }}>
            <img src="/assets/assets/gallery/gallery_3.jpg" alt="Konika Music Academy Conservatory Session" loading="lazy" style={{ width: '100%', height: 220, objectFit: 'cover', objectPosition: 'top center' }} />
            <figcaption style={{ padding: 14 }}>
              <strong style={{ color: '#fde68a' }}>Conservatory Mentorship &amp; Live Classroom</strong>
              <p style={{ fontSize: '0.84rem', color: '#e5d7f5', marginTop: 4 }}>
                Guru-Shishya vocal &amp; harmonium sessions.{' '}
                <button type="button" onClick={onLaunchFlutter} style={{ background: 'none', border: 'none', color: '#f9a8d4', textDecoration: 'underline', cursor: 'pointer', padding: 0 }}>
                  Open Interactive Classroom →
                </button>
              </p>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
