import { useState, useRef, useEffect } from 'react'
import {
  TONIC_SCALES,
  RAGAS,
  detectPitchYin,
  analyzeFrequencyToSwara,
  classifyVocalRange,
  computeVocalStability,
  evaluateSwaraInRaga,
  generateRiyazRecommendation,
} from '../utils/musicTheory'

const STORAGE_KEY = 'kma_ai_guru_progress_v1'

const GURU_COPY = {
  en: {
    eyebrow: 'AI SINGING GURU · REAL-TIME YIN PITCH, SWARA, RAGA & STABILITY ANALYSIS',
    title: 'AI Vocal Guru & Live Swara Pitch Analyzer',
    lead: '100% browser-local YIN pitch detection with real-time Raga Swara validation, vocal stability scoring, and Bengali, Hindi, and English Riyaz coaching. Microphone activates only when you click Enable.',
    enableMic: '🎙️ Enable Microphone & Analyze Voice',
    stopMic: '⏹️ Stop Microphone',
    startDemo: '✨ Safe Demo Analysis (No Mic)',
    stopDemo: '⏹️ Stop Demo',
    logProgress: '💾 Log Riyaz Progress',
    tonicLabel: 'Tonic Sa:',
    micOff: 'Microphone is OFF. Click below to grant explicit permission.',
    micLive: 'Live YIN Pitch Detection Active — Sing sustained Sa, Re, Ga, Pa...',
    micUnavailable: 'Microphone API unavailable in this browser. Try Safe Demo Mode below.',
    micDenied: 'Microphone permission declined. You can use Safe Demo Mode anytime.',
    inRaga: '✓ Valid Raga Swara',
    outOfRaga: '⚠ Outside Raga Scale',
    stabilityLabel: 'VOCAL STABILITY',
  },
  bn: {
    eyebrow: 'এআই সিংগিং গুরু · রিয়েল-টাইম সুর, রাগ ও কণ্ঠ স্থিরতা বিশ্লেষণ',
    title: 'এআই ভোকাল গুরু ও লাইভ স্বর-সুর বিশ্লেষক',
    lead: '১০০% ব্রাউজার-লোকাল YIN সুর বিশ্লেষণ — রিয়েল-টাইম রাগ-স্বর যাচাই, কণ্ঠ স্থিরতা স্কোর এবং বাংলা, হিন্দি ও ইংরেজিতে রেওয়াজ নির্দেশনা। মাইক্রোফোন কেবল আপনার অনুমতিতে চালু হবে।',
    enableMic: '🎙️ মাইক্রোফোন চালু করে সুর যাচাই করুন',
    stopMic: '⏹️ মাইক্রোফোন বন্ধ করুন',
    startDemo: '✨ সেফ ডেমো বিশ্লেষণ (মাইক ছাড়া)',
    stopDemo: '⏹️ ডেমো বন্ধ করুন',
    logProgress: '💾 রেওয়াজ অগ্রগতি সংরক্ষণ করুন',
    tonicLabel: 'স্কেল (সা):',
    micOff: 'মাইক্রোফোন বন্ধ আছে। চালু করতে নিচের বোতামে ক্লিক করুন।',
    micLive: 'লাইভ YIN সুর বিশ্লেষণ চালু — স্থিরভাবে সা, রে, গা, পা গান...',
    micUnavailable: 'এই ব্রাউজারে মাইক্রোফোন সাপোর্ট নেই। নিচে সেফ ডেমো ব্যবহার করুন।',
    micDenied: 'মাইক্রোফোন অনুমতি পাওয়া যায়নি। আপনি যেকোনো সময় সেফ ডেমো ব্যবহার করতে পারেন।',
    inRaga: '✓ রাগের শুদ্ধ স্বর',
    outOfRaga: '⚠ রাগের বাইরের স্বর',
    stabilityLabel: 'কণ্ঠ স্থিরতা',
  },
  hi: {
    eyebrow: 'एआई सिंगिंग गुरु · रियल-टाइम सुर, राग व स्वर स्थिरता विश्लेषण',
    title: 'एआई वोकल गुरु एवं लाइव स्वर-सुर विश्लेषक',
    lead: '100% ब्राउज़र-लोकल YIN पिच विश्लेषण — रियल-टाइम राग स्वर जाँच, स्वर स्थिरता स्कोर और हिंदी, बंगाली व अंग्रेज़ी में रियाज़ मार्गदर्शन। माइक्रोफ़ोन केवल आपकी अनुमति से चालू होगा।',
    enableMic: '🎙️ माइक्रोफ़ोन चालू कर स्वर जाँचें',
    stopMic: '⏹️ माइक्रोफ़ोन बंद करें',
    startDemo: '✨ सेफ डेमो विश्लेषण (बिना माइक)',
    stopDemo: '⏹️ डेमो बंद करें',
    logProgress: '💾 रियाज़ प्रगति सहेजें',
    tonicLabel: 'स्केल (सा):',
    micOff: 'माइक्रोफ़ोन बंद है। चालू करने के लिए नीचे क्लिक करें।',
    micLive: 'लाइव YIN सुर विश्लेषण सक्रिय — स्थिर सा, रे, ग, प गाएँ...',
    micUnavailable: 'इस ब्राउज़र में माइक्रोफ़ोन उपलब्ध नहीं है। नीचे सेफ डेमो आज़माएँ।',
    micDenied: 'माइक्रोफ़ोन की अनुमति नहीं मिली। आप कभी भी सेफ डेमो उपयोग कर सकते हैं।',
    inRaga: '✓ राग का मान्य स्वर',
    outOfRaga: '⚠ राग से बाहर का स्वर',
    stabilityLabel: 'स्वर स्थिरता',
  },
}

export default function AiSingingGuru({ lang, tonicSa, onChangeTonic, ragaId, bpm, onSessionLogged }) {
  const t = GURU_COPY[lang] || GURU_COPY.en
  const [micActive, setMicActive] = useState(false)
  const [demoActive, setDemoActive] = useState(false)
  const [statusMsg, setStatusMsg] = useState(t.micOff)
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

  useEffect(() => {
    const onVis = () => {
      if (document.hidden) stopAll()
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      document.removeEventListener('visibilitychange', onVis)
      stopAll()
    }
  }, [])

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
        const { freq, confidence } = detectPitchYin(buf, ctx.sampleRate)
        if (freq > 0 && confidence >= 0.65) {
          const info = analyzeFrequencyToSwara(freq, tonicSa)
          if (info) pushReading({ ...info, confidence })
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
  const stability = computeVocalStability(samples)
  const ragaCheck = reading ? evaluateSwaraInRaga(reading.swara.semitone, ragaId) : null
  const coachingText = generateRiyazRecommendation({
    avgAccuracy: samples.length > 0 ? avgAccuracy : 0,
    avgCents,
    ragaId,
    bpm,
    lang,
  })

  const saveSession = () => {
    const entry = {
      date: new Date().toLocaleDateString(),
      raga: (RAGAS.find((r) => r.id === ragaId) || RAGAS[0]).name,
      accuracy: samples.length > 0 ? avgAccuracy : 0,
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
        <p className="kma-eyebrow">{t.eyebrow}</p>
        <h2 className="kma-h2">{t.title}</h2>
        <p className="kma-lead">{t.lead}</p>

        <div className="kma-card" style={{ marginBottom: 18 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              {!micActive ? (
                <button type="button" className="kma-btn kma-btn-gold" onClick={startMicrophone}>
                  {t.enableMic}
                </button>
              ) : (
                <button type="button" className="kma-btn kma-btn-pink" onClick={stopAll}>
                  {t.stopMic}
                </button>
              )}
              {!demoActive ? (
                <button type="button" className="kma-btn kma-btn-ghost" onClick={startDemoSweep}>
                  {t.startDemo}
                </button>
              ) : (
                <button type="button" className="kma-btn kma-btn-ghost" onClick={stopAll}>
                  {t.stopDemo}
                </button>
              )}
              <button type="button" className="kma-chip" onClick={saveSession}>
                {t.logProgress}
              </button>
            </div>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.82rem', color: '#fde68a' }}>
              {t.tonicLabel}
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

          <p style={{ fontSize: '0.82rem', color: '#f9a8d4', marginBottom: 14 }} role="status">{statusMsg}</p>

          <div className="kma-grid-4">
            <div className="kma-metric">
              <div className="kma-metric-label">DETECTED SWARA</div>
              <div className="kma-metric-val">
                {reading ? `${reading.swara.en} (${lang === 'bn' ? reading.swara.bn : lang === 'hi' ? reading.swara.hi : reading.swara.full})` : '—'}
              </div>
              <div className="kma-metric-sub">
                {reading
                  ? `${reading.octaveLabel} · ${ragaCheck?.isAllowed ? t.inRaga : t.outOfRaga}`
                  : 'Awaiting voice'}
              </div>
            </div>
            <div className="kma-metric">
              <div className="kma-metric-label">PITCH &amp; DEVIATION</div>
              <div className="kma-metric-val">{reading ? `${reading.freq} Hz` : '—'}</div>
              <div className="kma-metric-sub">
                {reading ? `${reading.cents > 0 ? '+' : ''}${reading.cents} cents ${reading.inTune ? '✓ In Tune' : ''}` : '±0 cents target'}
              </div>
            </div>
            <div className="kma-metric">
              <div className="kma-metric-label">{t.stabilityLabel}</div>
              <div className="kma-metric-val">{samples.length ? `${avgAccuracy}% · ${stability.stabilityScore}` : '—'}</div>
              <div className="kma-metric-sub">
                {samples.length >= 3 ? `Jitter ±${stability.jitterCents}c · ${bpm} BPM` : `Laya Target: ${bpm} BPM`}
              </div>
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

          <div style={{ marginTop: 14, padding: 14, borderRadius: 12, background: 'rgba(245,200,66,0.08)', border: '1px solid rgba(245,200,66,0.28)' }}>
            <strong style={{ color: '#fde68a', fontSize: '0.84rem' }}>🪷 Personalized AI Riyaz Recommendation ({lang.toUpperCase()}):</strong>
            <p style={{ color: '#fff8ec', fontSize: '0.88rem', marginTop: 6, lineHeight: 1.65 }}>{coachingText}</p>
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
