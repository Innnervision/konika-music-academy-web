import { useState, useRef, useEffect } from 'react'
import {
  TONIC_SCALES,
  RAGAS,
  detectPitchAutocorrelation,
  analyzeFrequencyToSwara,
  classifyVocalRange,
  generateRiyazRecommendation,
} from '../utils/musicTheory'

const STORAGE_KEY = 'kma_ai_guru_progress_v1'

const GOAL_TO_COURSE = [
  { id: 'classical', label: 'Classical Raga & Voice Culture', course: 'Hindustani Classical Vocal (₹1,600/mo)' },
  { id: 'rabindra', label: 'Rabindra Sangeet & Nazrul Geeti', course: 'Rabindra Sangeet & Nazrul Geeti (₹1,500/mo)' },
  { id: 'instrument', label: 'Harmonium / Keyboard / Guitar', course: 'Harmonium / Keyboard / Guitar (₹1,800/mo)' },
  { id: 'kids', label: 'Young Musicians (Ages 6–14)', course: 'Young Musicians Foundation — Ages 6–14 (₹1,200/mo)' },
  { id: 'coaching', label: '1-on-1 Audition / Recital', course: '1-on-1 Recital / Audition Mentorship' },
]

export default function AiSingingGuru({ lang, tonicSa, onChangeTonic, ragaId, bpm, onSessionLogged, onRecommendCourse }) {
  const [goalId, setGoalId] = useState('classical')
  const [micActive, setMicActive] = useState(false)
  const [demoActive, setDemoActive] = useState(false)
  const [statusMsg, setStatusMsg] = useState('Microphone is OFF. Click below to grant explicit permission.')
  const [reading, setReading] = useState(null)
  const [rangeStats, setRangeStats] = useState({ minHz: null, maxHz: null })
  const [samples, setSamples] = useState([])
  const [savedHistory, setSavedHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    } catch {
      return []
    }
  })

  const streamRef = useRef(null)
  const ctxRef = useRef(null)
  const rafRef = useRef(null)
  const demoTimerRef = useRef(null)
  const canvasRef = useRef(null)
  const historyPtsRef = useRef([])

  const stopAll = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    if (demoTimerRef.current) clearInterval(demoTimerRef.current)
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop())
      streamRef.current = null
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {})
      ctxRef.current = null
    }
    setMicActive(false)
    setDemoActive(false)
  }

  useEffect(() => () => stopAll(), [])

  const pushReading = (info) => {
    if (!info) return
    setReading(info)
    setRangeStats((prev) => ({
      minHz: prev.minHz ? Math.min(prev.minHz, info.freq) : info.freq,
      maxHz: prev.maxHz ? Math.max(prev.maxHz, info.freq) : info.freq,
    }))
    setSamples((prev) => [...prev.slice(-49), { acc: info.accuracy, cents: info.cents }])

    historyPtsRef.current = [...historyPtsRef.current.slice(-110), info]
    const canvas = canvasRef.current
    if (canvas) {
      const ctx = canvas.getContext('2d')
      const w = canvas.width
      const h = canvas.height
      ctx.clearRect(0, 0, w, h)
      // Center perfect-pitch line
      ctx.strokeStyle = 'rgba(245,200,66,0.35)'
      ctx.beginPath()
      ctx.moveTo(0, h / 2)
      ctx.lineTo(w, h / 2)
      ctx.stroke()

      ctx.strokeStyle = '#f472b6'
      ctx.lineWidth = 2.2
      ctx.beginPath()
      historyPtsRef.current.forEach((pt, idx) => {
        const x = (idx / 110) * w
        const y = Math.max(8, Math.min(h - 8, h / 2 - (pt.cents / 50) * (h * 0.4)))
        if (idx === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      })
      ctx.stroke()
    }
  }

  const startMicrophone = async () => {
    stopAll()
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatusMsg('Microphone API unavailable in this browser. Try Demo Mode below.')
      return
    }
    try {
      setStatusMsg('Requesting explicit microphone permission...')
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const AC = window.AudioContext || window.webkitAudioContext
      const ctx = new AC()
      ctxRef.current = ctx
      const source = ctx.createMediaStreamSource(stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 2048
      source.connect(analyser)
      const buf = new Float32Array(analyser.fftSize)

      setMicActive(true)
      setStatusMsg('Live Pitch Detection Active — Sing sustained Sa, Re, Ga, Pa...')

      const loop = () => {
        analyser.getFloatTimeDomainData(buf)
        const freq = detectPitchAutocorrelation(buf, ctx.sampleRate)
        if (freq > 0) {
          const info = analyzeFrequencyToSwara(freq, tonicSa)
          pushReading(info)
        }
        rafRef.current = requestAnimationFrame(loop)
      }
      loop()
    } catch {
      setStatusMsg('Microphone permission declined. You can use Safe Demo Mode anytime.')
    }
  }

  const startDemoSweep = () => {
    stopAll()
    const raga = RAGAS.find((r) => r.id === ragaId) || RAGAS[0]
    const seq = [...raga.arohana, ...raga.avarohana]
    let idx = 0
    setDemoActive(true)
    setStatusMsg(`Simulating ${raga.name} Swara pitch contour (No microphone required)...`)
    demoTimerRef.current = setInterval(() => {
      const semi = seq[idx % seq.length]
      const drift = (Math.random() - 0.5) * 0.14
      const freq = tonicSa * Math.pow(2, (semi + drift) / 12)
      pushReading(analyzeFrequencyToSwara(freq, tonicSa))
      idx += 1
    }, 320)
  }

  const avgAccuracy = samples.length
    ? Math.round(samples.reduce((s, x) => s + x.acc, 0) / samples.length)
    : 0
  const avgCents = samples.length
    ? Math.round(samples.reduce((s, x) => s + x.cents, 0) / samples.length)
    : 0

  const vocalRange = classifyVocalRange(rangeStats.minHz, rangeStats.maxHz)
  const coachingText = generateRiyazRecommendation({
    avgAccuracy: avgAccuracy || 86,
    avgCents,
    ragaId,
    bpm,
    lang,
  })

  const saveSession = () => {
    const entry = {
      date: new Date().toLocaleDateString(),
      raga: (RAGAS.find((r) => r.id === ragaId) || RAGAS[0]).name,
      accuracy: avgAccuracy || 85,
      range: vocalRange.category,
    }
    const next = [entry, ...savedHistory].slice(0, 6)
    setSavedHistory(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // storage full/unavailable
    }
    onSessionLogged?.(entry)
  }

  return (
    <section id="ai-guru" className="kma-section">
      <div className="kma-wrap">
        <p className="kma-eyebrow">AI SINGING GURU · REAL-TIME PITCH, SWARA, TAAL &amp; LAYA ANALYSIS</p>
        <h2 className="kma-h2">AI Vocal Guru &amp; Live Swara Pitch Analyzer</h2>
        <p className="kma-lead">
          100% browser-local real-time autocorrelation pitch analysis with Bengali, Hindi, and English Riyaz recommendations. Microphone activates <strong>only</strong> when you click Enable.
        </p>

        <div className="kma-card" style={{ marginBottom: 18 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              {!micActive ? (
                <button type="button" className="kma-btn kma-btn-gold" onClick={startMicrophone}>
                  🎙️ Enable Microphone &amp; Analyze Voice
                </button>
              ) : (
                <button type="button" className="kma-btn kma-btn-pink" onClick={stopAll}>
                  ⏹️ Stop Microphone
                </button>
              )}
              {!demoActive ? (
                <button type="button" className="kma-btn kma-btn-ghost" onClick={startDemoSweep}>
                  ✨ Safe Demo Analysis (No Mic)
                </button>
              ) : (
                <button type="button" className="kma-btn kma-btn-ghost" onClick={stopAll}>
                  ⏹️ Stop Demo
                </button>
              )}
              <button type="button" className="kma-chip" onClick={saveSession}>
                💾 Log Riyaz Progress
              </button>
            </div>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', color: 'var(--kma-accent)', fontWeight: 700 }}>
              Tonic Sa:
              <select
                value={tonicSa}
                onChange={(e) => onChangeTonic(Number(e.target.value))}
                className="kma-select-inline"
              >
                {TONIC_SCALES.map((s) => (
                  <option key={s.id} value={s.freq}>{s.label}</option>
                ))}
              </select>
            </label>
          </div>

          <p style={{ fontSize: '0.84rem', color: 'var(--kma-eyebrow)', marginBottom: 14, fontWeight: 600 }} role="status">{statusMsg}</p>

          <div className="kma-grid-4">
            <div className="kma-metric">
              <div className="kma-metric-label">DETECTED SWARA</div>
              <div className="kma-metric-val">
                {reading ? `${reading.swara.en} (${lang === 'bn' ? reading.swara.bn : lang === 'hi' ? reading.swara.hi : reading.swara.full})` : '—'}
              </div>
              <div className="kma-metric-sub">{reading ? reading.octaveLabel : 'Awaiting voice'}</div>
            </div>
            <div className="kma-metric">
              <div className="kma-metric-label">PITCH &amp; DEVIATION</div>
              <div className="kma-metric-val">{reading ? `${reading.freq} Hz` : '—'}</div>
              <div className="kma-metric-sub">
                {reading ? `${reading.cents > 0 ? '+' : ''}${reading.cents} cents ${reading.inTune ? '✓ In Tune' : ''}` : '±0 cents target'}
              </div>
            </div>
            <div className="kma-metric">
              <div className="kma-metric-label">SINGING ACCURACY</div>
              <div className="kma-metric-val">{samples.length ? `${avgAccuracy}%` : '—'}</div>
              <div className="kma-metric-sub">Laya Target: {bpm} BPM</div>
            </div>
            <div className="kma-metric">
              <div className="kma-metric-label">VOCAL RANGE</div>
              <div className="kma-metric-val" style={{ fontSize: '0.96rem' }}>{vocalRange.category}</div>
              <div className="kma-metric-sub">
                {vocalRange.spanSemitones ? `${vocalRange.minHz}–${vocalRange.maxHz} Hz (${vocalRange.spanSemitones} st)` : 'Sing low to high'}
              </div>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            width={680}
            height={88}
            aria-label="Live vocal pitch stability graph"
            style={{ width: '100%', height: 88, borderRadius: 12, background: 'rgba(12,5,22,0.85)', border: '1px solid rgba(245,200,66,0.22)', marginTop: 14 }}
          />

          <div style={{ marginTop: 14, padding: 14, borderRadius: 12, background: 'var(--kma-surface-soft)', border: '1px solid var(--kma-border-soft)' }}>
            <strong style={{ color: 'var(--kma-accent)', fontSize: '0.86rem' }}>🪷 Personalized AI Riyaz Recommendation ({lang.toUpperCase()}):</strong>
            <p style={{ color: 'var(--kma-text)', fontSize: '0.9rem', marginTop: 6, lineHeight: 1.65 }}>{coachingText}</p>
          </div>

          {/* 60-Second Instant Swara Diagnostic & 7-Day Riyaz Plan (INST-SHIVA2-KONIKA-SWARA-20261202-02) */}
          <div style={{ marginTop: 14, padding: 16, borderRadius: 14, background: 'var(--kma-surface-soft)', border: '1px solid var(--kma-border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.16em', color: 'var(--kma-eyebrow)', textTransform: 'uppercase' }}>
                  🎯 60-SECOND SWARA DIAGNOSTIC · 100% LOCAL · ZERO SIGNUP
                </div>
                <strong style={{ color: 'var(--kma-text)', fontSize: '1rem' }}>
                  Your Instant 7-Day Personalized Riyaz Blueprint
                </strong>
              </div>
              <a
                href="#enrol"
                className="kma-btn kma-btn-gold"
                style={{ minHeight: 40, padding: '8px 16px', fontSize: '0.82rem' }}
                onClick={() => {
                  const matched = GOAL_TO_COURSE.find((g) => g.id === goalId) || GOAL_TO_COURSE[0]
                  onRecommendCourse?.(matched.course)
                }}
              >
                🎼 Book Trial: {(GOAL_TO_COURSE.find((g) => g.id === goalId) || GOAL_TO_COURSE[0]).course.split(' (')[0]}
              </a>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }} role="group" aria-label="Select your learning goal for course recommendation">
              {GOAL_TO_COURSE.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className={`kma-chip ${goalId === g.id ? 'active' : ''}`}
                  aria-pressed={goalId === g.id}
                  onClick={() => {
                    setGoalId(g.id)
                    onRecommendCourse?.(g.course)
                  }}
                >
                  {g.label}
                </button>
              ))}
            </div>
            <div className="kma-grid-3" style={{ gap: 10 }}>
              <div className="kma-metric">
                <div className="kma-metric-label">RECOMMENDED TONIC (SA)</div>
                <div className="kma-metric-val">{Math.round(tonicSa)} Hz</div>
                <div className="kma-metric-sub">{vocalRange.category} · Adjust in Tonic Sa above</div>
              </div>
              <div className="kma-metric">
                <div className="kma-metric-label">DAYS 1–3 · SHRUTI LOCK</div>
                <div className="kma-metric-val" style={{ fontSize: '0.95rem' }}>10m Kharj &amp; Sa–Pa–Sa</div>
                <div className="kma-metric-sub">Hold steady Shadja within ±10 cents</div>
              </div>
              <div className="kma-metric">
                <div className="kma-metric-label">DAYS 4–7 · RAGA &amp; LAYA</div>
                <div className="kma-metric-val" style={{ fontSize: '0.95rem' }}>Alankar @ {bpm} BPM</div>
                <div className="kma-metric-sub">Gradual speed build + live teacher review</div>
              </div>
            </div>
          </div>

          {savedHistory.length > 0 && (
            <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {savedHistory.map((h, i) => (
                <span key={i} className="kma-chip" style={{ fontSize: '0.72rem' }}>
                  ✓ {h.date} · {h.raga.split(' ')[1]} · {h.accuracy}%
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
