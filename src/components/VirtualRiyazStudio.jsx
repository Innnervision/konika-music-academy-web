import { useState, useRef, useEffect } from 'react'
import { SWARAS_12, RAGAS, TAALS } from '../utils/musicTheory'
import { audioSynth } from '../utils/audioSynth'

export default function VirtualRiyazStudio({ lang, tonicSa, ragaId, onChangeRaga, bpm, onChangeBpm }) {
  const [tanpuraOn, setTanpuraOn] = useState(false)
  const [taalId, setTaalId] = useState('teentaal')
  const [taalPlaying, setTaalPlaying] = useState(false)
  const [activeBeat, setActiveBeat] = useState(-1)
  const [activeKey, setActiveKey] = useState(-1)
  const [recording, setRecording] = useState(false)
  const [audioUrl, setAudioUrl] = useState('')
  const [recMsg, setRecMsg] = useState('Voice recorder is OFF — uses explicit permission & stays 100% local.')

  const taalTimerRef = useRef(null)
  const mediaRecRef = useRef(null)
  const chunksRef = useRef([])

  const currentTaal = TAALS.find((t) => t.id === taalId) || TAALS[0]
  const currentRaga = RAGAS.find((r) => r.id === ragaId) || RAGAS[0]

  useEffect(() => {
    if (tanpuraOn) {
      audioSynth.startTanpura(tonicSa)
    }
  }, [tonicSa, tanpuraOn])

  useEffect(() => {
    return () => {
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
      clearInterval(taalTimerRef.current)
      taalTimerRef.current = null
      setTaalPlaying(false)
      setActiveBeat(-1)
      return
    }
    let idx = 0
    const playStep = () => {
      const bol = currentTaal.bols[idx % currentTaal.beats]
      setActiveBeat(idx % currentTaal.beats)
      audioSynth.playTablaBol(bol, tonicSa)
      idx += 1
    }
    playStep()
    taalTimerRef.current = setInterval(playStep, Math.round(60000 / Math.max(48, Math.min(180, bpm))))
    setTaalPlaying(true)
  }

  const playHarmoniumKey = (semitone) => {
    const freq = tonicSa * Math.pow(2, semitone / 12)
    audioSynth.playHarmoniumNote(freq, 0.9)
    setActiveKey(semitone)
    setTimeout(() => setActiveKey(-1), 320)
  }

  const playRagaScale = () => {
    const notes = [...currentRaga.arohana, ...currentRaga.avarohana]
    notes.forEach((semi, idx) => {
      setTimeout(() => playHarmoniumKey(semi), idx * 340)
    })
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
        <p className="kma-eyebrow">VIRTUAL RIYAZ STUDIO · TANPURA · TABLA · HARMONIUM · RAGA · RECORDER</p>
        <h2 className="kma-h2">Interactive Conservatory Riyaz Instruments</h2>

        <div className="kma-grid-2">
          {/* Digital Tanpura + Interactive Tabla */}
          <div className="kma-card">
            <h3 className="kma-h3">🪕 Digital Tanpura &amp; 🥁 Classical Tabla</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '10px 0 14px' }}>
              <button type="button" className={`kma-btn ${tanpuraOn ? 'kma-btn-pink' : 'kma-btn-gold'}`} onClick={toggleTanpura}>
                {tanpuraOn ? '⏹️ Stop Tanpura' : '▶ Start Digital Tanpura'}
              </button>
              <button type="button" className={`kma-btn ${taalPlaying ? 'kma-btn-pink' : 'kma-btn-ghost'}`} onClick={toggleTaal}>
                {taalPlaying ? '⏹️ Stop Taal' : '▶ Play Tabla Taal'}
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

          {/* Raga Practice + Voice Recorder */}
          <div className="kma-card">
            <h3 className="kma-h3">🎼 Raga Practice &amp; 🎙️ Local Voice Recorder</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '10px 0 12px' }}>
              <select value={ragaId} onChange={(e) => onChangeRaga(e.target.value)} className="kma-select-inline" aria-label="Select Raga scale for practice">
                {RAGAS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
              <button type="button" className="kma-chip" onClick={playRagaScale}>
                ▶ Play Arohana–Avarohana
              </button>
            </div>
            <div style={{ fontSize: '0.84rem', color: '#e5d7f5', lineHeight: 1.65, marginBottom: 14 }}>
              <div><strong style={{ color: '#fde68a' }}>Prahar:</strong> {currentRaga.prahar} · <strong style={{ color: '#fde68a' }}>Vadi/Samvadi:</strong> {currentRaga.vadi} / {currentRaga.samvadi}</div>
              <div><strong style={{ color: '#fde68a' }}>Rasa:</strong> {currentRaga.rasa}</div>
              <div style={{ marginTop: 4 }}>{currentRaga.tip}</div>
            </div>

            <div style={{ borderTop: '1px solid rgba(245,200,66,0.2)', paddingTop: 12 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                <button type="button" className={`kma-btn ${recording ? 'kma-btn-pink' : 'kma-btn-ghost'}`} onClick={toggleRecording}>
                  {recording ? '⏹️ Stop Recording' : '⏺️ Record Riyaz Locally'}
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
            <h3 className="kma-h3" style={{ margin: 0 }}>🎹 Virtual Harmonium (13-Swara Saptak · Click to Play)</h3>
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
