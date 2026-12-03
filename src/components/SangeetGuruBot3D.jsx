import { useRef, useState, useEffect, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { audioSynth } from '../utils/audioSynth'

function SangeetLotusVeenaSculpture({ active = false, listening = false }) {
  const coreRef = useRef()
  const petalsRef = useRef()
  const wave1Ref = useRef()
  const wave2Ref = useRef()

  useFrame(({ clock }) => {
    if (document.hidden) return
    const t = clock.elapsedTime
    const speed = listening ? 2.2 : active ? 1.35 : 0.7
    if (coreRef.current) {
      coreRef.current.rotation.y = t * speed
      coreRef.current.position.y = Math.sin(t * 2.0) * 0.08
    }
    if (petalsRef.current) {
      petalsRef.current.rotation.y = -t * speed * 0.55
      petalsRef.current.rotation.z = Math.sin(t * 0.8) * 0.14
    }
    if (wave1Ref.current) {
      wave1Ref.current.rotation.x = Math.PI / 2.6 + Math.sin(t * 0.9) * 0.15
      wave1Ref.current.rotation.z = t * speed * 0.9
    }
    if (wave2Ref.current) {
      wave2Ref.current.rotation.y = t * speed * 0.7
      wave2Ref.current.rotation.x = -Math.PI / 3
    }
  })

  const petalAngles = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i / 8) * Math.PI * 2)

  return (
    <group>
      {/* Radiant Pearl-Gold Swara Core */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.52, 1]} />
        <meshPhysicalMaterial
          color={listening ? '#f472b6' : '#fde68a'}
          emissive={listening ? '#db2777' : '#d97706'}
          emissiveIntensity={0.75}
          metalness={0.55}
          roughness={0.18}
          clearcoat={1}
        />
      </mesh>

      {/* 8 Sculptural Acoustic Lotus Petals */}
      <group ref={petalsRef}>
        {petalAngles.map((ang, i) => (
          <mesh
            key={i}
            position={[Math.cos(ang) * 0.86, -0.08, Math.sin(ang) * 0.86]}
            rotation={[0.35, -ang, 0.25]}
          >
            <coneGeometry args={[0.22, 0.65, 5]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#f9a8d4' : '#e8c777'}
              emissive={i % 2 === 0 ? '#be185d' : '#92400e'}
              emissiveIntensity={0.35}
              metalness={0.65}
              roughness={0.26}
            />
          </mesh>
        ))}
      </group>

      {/* Harmonic Swara Frequency Rings */}
      <mesh ref={wave1Ref}>
        <torusGeometry args={[1.32, 0.04, 12, 48]} />
        <meshStandardMaterial color="#e8c777" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh ref={wave2Ref}>
        <torusGeometry args={[1.54, 0.03, 12, 48]} />
        <meshStandardMaterial color="#f472b6" emissive="#be185d" emissiveIntensity={0.45} metalness={0.7} roughness={0.25} />
      </mesh>
    </group>
  )
}

function SangeetAvatar3D({ size = 70, active = false, listening = false }) {
  return (
    <div style={{ width: size, height: size, pointerEvents: 'none', flexShrink: 0 }} aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0.15, 4.15], fov: 42 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.9} color="#fff8eb" />
        <directionalLight position={[3, 4, 5]} intensity={1.45} color="#fde68a" />
        <pointLight position={[-3, -1, 3]} intensity={1.1} color="#f472b6" />
        <Suspense fallback={null}>
          <SangeetLotusVeenaSculpture active={active} listening={listening} />
        </Suspense>
      </Canvas>
    </div>
  )
}

const COPY = {
  en: {
    title: 'Swara · 3D Sangeet Guru',
    sub: '24/7 Classical & Rabindra Sangeet AI',
    greet: 'Namaskar! I am Swara, your 3D Sangeet AI Guide at Kanika Music Academy. Ask about Hindustani Vocal, Rabindra Sangeet, Raga Yaman, Riyaz tips, or book a trial class.',
    placeholder: 'Ask about ragas, fees, or trial classes...',
  },
  bn: {
    title: 'স্বরা · 3D সঙ্গীত গুরু',
    sub: '২৪/৭ শাস্ত্রীয় ও রবীন্দ্রসঙ্গীত AI',
    greet: 'নমস্কার! আমি স্বরা — কণিকা মিউজিক একাডেমির 3D AI গাইড। শাস্ত্রীয় সঙ্গীত, রবীন্দ্রসঙ্গীত, রেওয়াজ বা ট্রায়াল ক্লাস সম্পর্কে জিজ্ঞাসা করুন।',
    placeholder: 'রাগ, কোর্স ফি বা ট্রায়াল ক্লাস নিয়ে লিখুন...',
  },
  hi: {
    title: 'स्वरा · 3D संगीत गुरु',
    sub: '24/7 शास्त्रीय एवं रवीन्द्र संगीत AI',
    greet: 'नमस्कार! मैं स्वरा हूँ — कनिका म्यूज़िक अकादमी की 3D संगीत AI गाइड। राग, रियाज़ या ट्रायल क्लास के बारे में पूछें।',
    placeholder: 'राग, फीस या ट्रायल क्लास के बारे में पूछें...',
  },
}

export default function SangeetGuruBot3D({ lang = 'en' }) {
  const t = COPY[lang] || COPY.en
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [listening, setListening] = useState(false)
  const [hiddenInBooking, setHiddenInBooking] = useState(false)
  const [messages, setMessages] = useState([{ role: 'assistant', text: t.greet }])
  const recognitionRef = useRef(null)

  useEffect(() => {
    const target = document.querySelector('[data-testid="trial-form"], #enrol')
    if (!target || typeof IntersectionObserver === 'undefined') return
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting)
        setHiddenInBooking(visible)
        if (visible) {
          setOpen(false)
          try {
            recognitionRef.current?.stop()
          } catch {
            // ignore speech stop errors
          }
          setListening(false)
        }
      },
      { threshold: 0 }
    )
    obs.observe(target)
    return () => obs.disconnect()
  }, [])

  const replyFor = (q) => {
    const l = q.toLowerCase()
    if (l.includes('fee') || l.includes('cost') || l.includes('price') || q.includes('ফি')) {
      return 'Courses start at ₹1,200/mo (Young Musicians), ₹1,500/mo (Rabindra Sangeet), ₹1,600/mo (Hindustani Classical), and ₹1,800/mo (Harmonium/Keyboard/Guitar). Scroll to Book Trial below for an introductory session!'
    }
    if (l.includes('raga') || l.includes('yaman') || l.includes('riyaz') || q.includes('রাগ') || q.includes('রেওয়াজ')) {
      return 'For steady Riyaz, begin with 10 minutes of Shadja (Sa) resonance in our Virtual Riyaz Studio above, then practice Raga Yaman Arohana (N R G M# D N S) at 96 BPM with the AI Pitch Guru.'
    }
    if (l.includes('trial') || l.includes('book') || l.includes('join') || q.includes('ট্রায়াল')) {
      return 'You can book an introductory trial class in the Admissions form below or message Konika Music Academy directly on WhatsApp (+91 89184 87914).'
    }
    return 'Explore our 3D Maa Saraswati Sanctum, test your pitch live in AI Singing Guru, or book a live trial class with Konika Mukherjee below!'
  }

  const sendMessage = (e) => {
    e?.preventDefault()
    const q = input.trim()
    if (!q || loading) return
    setInput('')
    setLoading(true)
    setMessages((prev) => [...prev, { role: 'user', text: q }])
    setTimeout(() => {
      setMessages((prev) => [...prev, { role: 'assistant', text: replyFor(q) }])
      setLoading(false)
    }, 260)
  }

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) {
      setOpen(true)
      return
    }
    const rec = new SR()
    recognitionRef.current = rec
    rec.lang = lang === 'bn' ? 'bn-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN'
    setListening(true)
    rec.onresult = (ev) => {
      const txt = (ev.results?.[0]?.[0]?.transcript || '').trim()
      if (txt) {
        setOpen(true)
        setMessages((prev) => [...prev, { role: 'user', text: txt }, { role: 'assistant', text: replyFor(txt) }])
      }
    }
    rec.onend = () => setListening(false)
    rec.onerror = () => setListening(false)
    rec.start()
  }

  return (
    <div style={{ position: 'fixed', right: 18, bottom: 18, zIndex: 95, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
      {open && (
        <div
          style={{
            width: 'min(360px, calc(100vw - 32px))',
            borderRadius: 20,
            border: '1px solid var(--kma-border)',
            background: 'var(--kma-surface-strong)',
            color: 'var(--kma-text)',
            boxShadow: 'var(--kma-shadow)',
            overflow: 'hidden',
            backdropFilter: 'blur(16px)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderBottom: '1px solid var(--kma-border-soft)', background: 'var(--kma-surface-soft)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <SangeetAvatar3D size={44} active={open || loading} listening={listening} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--kma-accent)' }}>{t.title}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--kma-text-muted)' }}>{t.sub}</div>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close 3D Sangeet Guru" style={{ background: 'transparent', border: 0, color: 'var(--kma-accent)', fontSize: '1.1rem', cursor: 'pointer', padding: 6 }}>
              ✕
            </button>
          </div>

          <div style={{ maxHeight: 230, overflowY: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {messages.map((m, i) => (
              <div
                key={i}
                style={{
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '88%',
                  padding: '9px 12px',
                  borderRadius: 12,
                  fontSize: '0.84rem',
                  lineHeight: 1.48,
                  background: m.role === 'user' ? 'var(--kma-cta-bg)' : 'var(--kma-surface-soft)',
                  color: m.role === 'user' ? 'var(--kma-cta-text)' : 'var(--kma-text)',
                  border: '1px solid var(--kma-border-soft)',
                }}
              >
                {m.text}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 6, padding: '0 14px 10px' }}>
            <button type="button" className="kma-chip" style={{ flex: 1 }} onClick={() => { audioSynth.playVeenaChime(); document.getElementById('ai-guru')?.scrollIntoView({ behavior: 'smooth' }); setOpen(false) }}>
              🎙️ AI Pitch Guru
            </button>
            <button type="button" className="kma-chip active" style={{ flex: 1 }} onClick={() => { document.getElementById('enrol')?.scrollIntoView({ behavior: 'smooth' }); setOpen(false) }}>
              🎼 Book Trial
            </button>
          </div>

          <form onSubmit={sendMessage} style={{ display: 'flex', gap: 8, padding: '10px 14px 14px', borderTop: '1px solid var(--kma-border-soft)' }}>
            <button type="button" onClick={startVoice} aria-label="Voice Command" className="kma-chip" style={{ padding: '0 10px' }}>
              {listening ? '🔴' : '🎙️'}
            </button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.placeholder}
              style={{ flex: 1, minHeight: 40, padding: '8px 12px', borderRadius: 10, border: '1px solid var(--kma-border)', background: 'var(--kma-input-bg)', color: 'var(--kma-text)', fontSize: '0.84rem' }}
            />
            <button type="submit" className="kma-chip active">Send</button>
          </form>
        </div>
      )}

      {!hiddenInBooking && (
        <button
          type="button"
          data-testid="guru-launcher"
          onClick={() => { audioSynth.playVeenaChime(); setOpen((v) => !v) }}
          aria-label="Open 3D Sangeet Guru Bot"
          title="Swara — 3D Sangeet Guru AI"
          style={{
            width: 74,
            height: 74,
            borderRadius: '50%',
            border: '2px solid var(--kma-accent)',
            background: 'var(--kma-surface-strong)',
            boxShadow: 'var(--kma-shadow)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 0,
            overflow: 'hidden',
          }}
        >
          <SangeetAvatar3D size={72} active={open || loading} listening={listening} />
        </button>
      )}
    </div>
  )
}
