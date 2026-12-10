import { useState, useRef, useEffect } from 'react'
import { SWARAS_12, RAGAS, TAALS, generateAlankarDrills } from '../utils/musicTheory'
import { audioSynth } from '../utils/audioSynth'

const RIYAZ_COPY = {
  en: {
    eyebrow: 'VIRTUAL RIYAZ STUDIO · TANPURA · TABLA · HARMONIUM · RAGA · ALANKAR · RECORDER',
    title: 'Interactive Conservatory Riyaz Instruments',
    tanpuraTabla: '🪕 Digital Tanpura & 🥁 Classical Tabla',
    startTanpura: '▶ Start Digital Tanpura',
    stopTanpura: '⏹️ Stop Tanpura',
    playTaal: '▶ Play Tabla Taal',
    stopTaal: '⏹️ Stop Taal',
    ragaTitle: '🎼 Raga Practice, Alankar Drills & 🎙️ Local Voice Recorder',
    playScale: '▶ Play Arohana–Avarohana',
    startRec: '⏺️ Record Riyaz Locally',
    stopRec: '⏹️ Stop Recording',
    harmoniumTitle: '🎹 Virtual Harmonium (13-Swara Saptak · Click to Play)',
  },
  bn: {
    eyebrow: 'ভার্চুয়াল রেওয়াজ স্টুডিও · তানপুরা · তবলা · হারমোনিয়াম · রাগ · অলঙ্কার · রেকর্ডার',
    title: 'ইন্টারেক্টিভ শাস্ত্রীয় রেওয়াজ যন্ত্র',
    tanpuraTabla: '🪕 ডিজিটাল তানপুরা ও 🥁 শাস্ত্রীয় তবলা',
    startTanpura: '▶ তানপুরা চালু করুন',
    stopTanpura: '⏹️ তানপুরা বন্ধ করুন',
    playTaal: '▶ তবলা তাল বাজান',
    stopTaal: '⏹️ তাল বন্ধ করুন',
    ragaTitle: '🎼 রাগ অভ্যাস, অলঙ্কার ও 🎙️ লোকাল ভয়েস রেকর্ডার',
    playScale: '▶ আরোহণ–অবরোহণ শুনুন',
    startRec: '⏺️ লোকাল রেওয়াজ রেকর্ড করুন',
    stopRec: '⏹️ রেকর্ডিং বন্ধ করুন',
    harmoniumTitle: '🎹 ভার্চুয়াল হারমোনিয়াম (১৩-স্বর সপ্তক · ক্লিক করে বাজান)',
  },
  hi: {
    eyebrow: 'वर्चुअल रियाज़ स्टूडियो · तानपुरा · तबला · हारमोनियम · राग · अलंकार · रिकॉर्डर',
    title: 'इंटरैक्टिव शास्त्रीय रियाज़ वाद्ययंत्र',
    tanpuraTabla: '🪕 डिजिटल तानपुरा एवं 🥁 शास्त्रीय तबला',
    startTanpura: '▶ तानपुरा शुरू करें',
    stopTanpura: '⏹️ तानपुरा बंद करें',
    playTaal: '▶ तबला ताल बजाएँ',
    stopTaal: '⏹️ ताल बंद करें',
    ragaTitle: '🎼 राग अभ्यास, अलंकार व 🎙️ लोकल वॉइस रिकॉर्डर',
    playScale: '▶ आरोह–अवरोह सुनें',
    startRec: '⏺️ लोकल रियाज़ रिकॉर्ड करें',
    stopRec: '⏹️ रिकॉर्डिंग रोकें',
    harmoniumTitle: '🎹 वर्चुअल हारमोनियम (13-स्वर सप्तक · क्लिक कर बजाएँ)',
  },
}

export default function VirtualRiyazStudio({ lang, tonicSa, ragaId, onChangeRaga, bpm, onChangeBpm }) {
  const t = RIYAZ_COPY[lang] || RIYAZ_COPY.en
  const [tanpuraOn, setTanpuraOn] = useState(false)
  const [taalId, setTaalId] = useState('teentaal')
  const [taalPlaying, setTaalPlaying] = useState(false)
  const [activeBeat, setActiveBeat] = useState(-1)
  const [activeKey, setActiveKey] = useState(-1)
  const [recording, setRecording] = useState(false)
  const [audioUrl, setAudioUrl] = useState('')
  const [recMsg, setRecMsg] = useState('Voice recorder is OFF — uses explicit permission & stays 100% local.')

  const taalTimerRef = useRef(null)
  const scaleTimersRef = useRef([])
  const mediaRecRef = useRef(null)
  const chunksRef = useRef([])

  const currentTaal = TAALS.find((tl) => tl.id === taalId) || TAALS[0]
  const currentRaga = RAGAS.find((r) => r.id === ragaId) || RAGAS[0]
  const alankars = generateAlankarDrills(ragaId, lang)

  const clearScaleTimers = () => {
    scaleTimersRef.current.forEach((id) => clearTimeout(id))
    scaleTimersRef.current = []
  }

  useEffect(() => {
    if (tanpuraOn) {
      audioSynth.startTanpura(tonicSa)
    }
  }, [tonicSa, tanpuraOn])

  // Live BPM/Taal rescheduling + P0 Zero-Background-Audio visibility pause
  useEffect(() => {
    if (!taalPlaying) return
    let idx = 0
    const playStep = () => {
      const bol = currentTaal.bols[idx % currentTaal.beats]
      setActiveBeat(idx % currentTaal.beats)
      audioSynth.playTablaBol(bol, tonicSa)
      idx += 1
    }
    playStep()
    taalTimerRef.current = setInterval(playStep, Math.round(60000 / Math.max(48, Math.min(180, bpm))))
    return () => {
      if (taalTimerRef.current) {
        clearInterval(taalTimerRef.current)
        taalTimerRef.current = null
      }
    }
  }, [taalPlaying, bpm, currentTaal, tonicSa])

  useEffect(() => {
    const onVis = () => {
      if (document.hidden) {
        clearScaleTimers()
        if (taalTimerRef.current) {
          clearInterval(taalTimerRef.current)
          taalTimerRef.current = null
        }
        setTaalPlaying(false)
        setActiveBeat(-1)
      }
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      document.removeEventListener('visibilitychange', onVis)
      clearScaleTimers()
      if (taalTimerRef.current) clearInterval(taalTimerRef.current)
      audioSynth.stopTanpura()
    }
  }, [])

  const toggleTanpura = () => {
    const on = audioSynth.toggleTanpura(tonicSa)
    setTanpuraOn(on)
  }

  const toggleTaal = () => {
    if (taalPlaying) {
      setTaalPlaying(false)
      setActiveBeat(-1)
      return
    }
    setTaalPlaying(true)
  }

  const playHarmoniumKey = (semitone) => {
    const freq = tonicSa * Math.pow(2, semitone / 12)
    audioSynth.playHarmoniumNote(freq, 0.9)
    setActiveKey(semitone)
    setTimeout(() => setActiveKey(-1), 320)
  }

  const playRagaScale = () => {
    clearScaleTimers()
    const notes = [...currentRaga.arohana, ...currentRaga.avarohana]
    scaleTimersRef.current = notes.map((semi, idx) =>
      setTimeout(() => playHarmoniumKey(semi), idx * 340),
    )
  }

  const toggleRecording = async () => {
    if (recording && mediaRecRef.current) {
      mediaRecRef.current.stop()
      setRecording(false)
      setRecMsg('Recording complete — play back or download locally below.')
      return
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setRecMsg('Browser voice recording unsupported here.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      chunksRef.current = []
      const mr = new MediaRecorder(stream)
      mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data) }
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        if (audioUrl) URL.revokeObjectURL(audioUrl)
        setAudioUrl(URL.createObjectURL(blob))
        stream.getTracks().forEach((tr) => tr.stop())
      }
      mediaRecRef.current = mr
      mr.start()
      setRecording(true)
      setRecMsg('Recording locally in browser... click Stop when finished.')
    } catch {
      setRecMsg('Microphone permission declined — recording not started.')
    }
  }

  const harmoniumKeys = [...SWARAS_12, { semitone: 12, code: "S'", en: "Sa'", bn: "সা'", hi: "सा'", isWhite: true }]

  return (
    <section id="riyaz-studio" className="kma-section">
      <div className="kma-wrap">
        <p className="kma-eyebrow">{t.eyebrow}</p>
        <h2 className="kma-h2">{t.title}</h2>

        <div className="kma-grid-2">
          {/* Digital Tanpura + Interactive Tabla */}
          <div className="kma-card">
            <h3 className="kma-h3">{t.tanpuraTabla}</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '10px 0 14px' }}>
              <button type="button" className={`kma-btn ${tanpuraOn ? 'kma-btn-pink' : 'kma-btn-gold'}`} onClick={toggleTanpura}>
                {tanpuraOn ? t.stopTanpura : t.startTanpura}
              </button>
              <button type="button" className={`kma-btn ${taalPlaying ? 'kma-btn-pink' : 'kma-btn-ghost'}`} onClick={toggleTaal}>
                {taalPlaying ? t.stopTaal : t.playTaal}
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 12 }}>
              <select value={taalId} onChange={(e) => { setTaalId(e.target.value); if (taalPlaying) toggleTaal() }} className="kma-select-inline" aria-label="Select Taal rhythm pattern">
                {TAALS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <label style={{ fontSize: '0.82rem', color: '#fde68a', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                Laya ({bpm} BPM):
                <input type="range" min="48" max="180" value={bpm} onChange={(e) => onChangeBpm(Number(e.target.value))} style={{ width: 110 }} />
              </label>
            </div>

            {/* Live Taal Bol Matrix */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
              {currentTaal.bols.map((bol, idx) => {
                const isSam = idx === 0
                const isKhali = currentTaal.khali.includes(idx)
                const isOn = idx === activeBeat
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => audioSynth.playTablaBol(bol, tonicSa)}
                    style={{
                      minWidth: 48, padding: '6px 8px', borderRadius: 10, cursor: 'pointer',
                      border: `1px solid ${isOn ? '#fde68a' : isSam ? '#f472b6' : 'rgba(245,200,66,0.28)'}`,
                      background: isOn ? '#f5c842' : 'rgba(255,255,255,0.04)',
                      color: isOn ? '#12071f' : '#fff8ec',
                      fontSize: '0.76rem', fontWeight: 700,
                    }}
                  >
                    <div>{bol}</div>
                    <small style={{ opacity: 0.72, fontSize: '0.62rem' }}>{isSam ? 'X' : isKhali ? '0' : idx + 1}</small>
                  </button>
                )
              })}
            </div>

            {/* Manual Tabla Pads */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {['Dha', 'Dhin', 'Na', 'Tin', 'Ge', 'Te'].map((pad) => (
                <button key={pad} type="button" className="kma-chip" onClick={() => audioSynth.playTablaBol(pad, tonicSa)}>
                  🥁 {pad}
                </button>
              ))}
            </div>
          </div>

          {/* Raga Practice + Alankar Drills + Voice Recorder */}
          <div className="kma-card">
            <h3 className="kma-h3">{t.ragaTitle}</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '10px 0 12px' }}>
              <select value={ragaId} onChange={(e) => onChangeRaga(e.target.value)} className="kma-select-inline" aria-label="Select Raga scale for practice">
                {RAGAS.map((r) => <option key={r.id} value={r.id}>{lang === 'bn' ? `${r.bnName} (${r.name})` : lang === 'hi' ? `${r.hiName} (${r.name})` : r.name}</option>)}
              </select>
              <button type="button" className="kma-chip" onClick={playRagaScale}>
                {t.playScale}
              </button>
            </div>
            <div style={{ fontSize: '0.84rem', color: '#e5d7f5', lineHeight: 1.65, marginBottom: 10 }}>
              <div><strong style={{ color: '#fde68a' }}>Prahar:</strong> {currentRaga.prahar} · <strong style={{ color: '#fde68a' }}>Vadi/Samvadi:</strong> {currentRaga.vadi} / {currentRaga.samvadi}</div>
              <div><strong style={{ color: '#fde68a' }}>Rasa:</strong> {currentRaga.rasa}</div>
              <div style={{ marginTop: 4 }}>{currentRaga.tip}</div>
            </div>
            <div style={{ display: 'grid', gap: 6, marginBottom: 12, padding: 10, borderRadius: 10, background: 'rgba(245,200,66,0.06)', border: '1px solid rgba(245,200,66,0.2)' }}>
              {alankars.map((al) => (
                <div key={al.id} style={{ fontSize: '0.76rem', color: '#fff8ec' }}>
                  <strong style={{ color: '#fde68a' }}>{al.title}:</strong> {al.pattern}
                </div>
              ))}
            </div>

            <div style={{ borderTop: '1px solid rgba(245,200,66,0.2)', paddingTop: 12 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                <button type="button" className={`kma-btn ${recording ? 'kma-btn-pink' : 'kma-btn-ghost'}`} onClick={toggleRecording}>
                  {recording ? t.stopRec : t.startRec}
                </button>
                {audioUrl && (
                  <a href={audioUrl} download="kanika-riyaz-recording.webm" className="kma-chip" style={{ textDecoration: 'none' }}>
                    ⬇️ Download Audio
                  </a>
                )}
              </div>
              <p style={{ fontSize: '0.76rem', color: '#f9a8d4', marginTop: 6 }}>{recMsg}</p>
              {audioUrl && <audio controls src={audioUrl} style={{ width: '100%', marginTop: 8 }} />}
            </div>
          </div>
        </div>

        {/* Full 13-Key Virtual Harmonium */}
        <div className="kma-card" style={{ marginTop: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            <h3 className="kma-h3" style={{ margin: 0 }}>{t.harmoniumTitle}</h3>
            <span style={{ fontSize: '0.78rem', color: '#fde68a' }}>
              Active Raga Notes Highlighted in Gold ({currentRaga.name})
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(64px, 1fr))', gap: 6 }}>
            {harmoniumKeys.map((k) => {
              const inRaga = currentRaga.arohana.includes(k.semitone) || currentRaga.avarohana.includes(k.semitone)
              const pressed = activeKey === k.semitone
              return (
                <button
                  key={k.semitone}
                  type="button"
                  onClick={() => playHarmoniumKey(k.semitone)}
                  style={{
                    minHeight: 74, borderRadius: 10, cursor: 'pointer', padding: '8px 4px',
                    border: `1px solid ${pressed ? '#fff' : inRaga ? '#f5c842' : 'rgba(255,255,255,0.16)'}`,
                    background: pressed
                      ? '#f472b6'
                      : k.isWhite
                      ? 'linear-gradient(180deg, #fffdf7, #f3e8ff)'
                      : 'linear-gradient(180deg, #2d1348, #140724)',
                    color: pressed ? '#fff' : k.isWhite ? '#1e0b36' : '#fde68a',
                    fontWeight: 700, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2,
                  }}
                >
                  <span style={{ fontSize: '0.92rem' }}>{k.en}</span>
                  <small style={{ fontSize: '0.68rem', opacity: 0.85 }}>{lang === 'bn' ? k.bn : lang === 'hi' ? k.hi : k.code}</small>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
