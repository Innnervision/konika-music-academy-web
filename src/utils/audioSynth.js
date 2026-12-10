// Pure WebAudio Synthesized Conservatory Instrument Engine
// Digital Tanpura · Interactive Tabla (Dha/Dhin/Na/Tin/Ge/Te) · Virtual Harmonium · Spatial Audio

class ConservatoryAudioSynth {
  constructor() {
    this.ctx = null
    this.master = null
    this.panner = null
    this.analyser = null
    this.tanpuraNodes = null
    this.tanpuraOn = false
    this.tonicSa = 277.18
    this.pausedByVisibility = false
    this._bindVisibilityGuard()
  }

  // P0 Zero-Background-Audio Guard: immediately suspend WebAudio when tab is hidden/minimized
  _bindVisibilityGuard() {
    if (typeof document === 'undefined' || typeof window === 'undefined') return
    const suspendAll = () => {
      if (this.ctx && this.ctx.state === 'running') {
        this.pausedByVisibility = true
        this.ctx.suspend().catch(() => {})
      }
    }
    const resumeIfNeeded = () => {
      if (this.pausedByVisibility && this.ctx && this.ctx.state === 'suspended' && this.tanpuraOn) {
        this.pausedByVisibility = false
        this.ctx.resume().catch(() => {})
      }
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) suspendAll()
      else resumeIfNeeded()
    })
    window.addEventListener('pagehide', () => {
      this.stopTanpura()
      suspendAll()
    })
  }

  ensureContext() {
    if (typeof window === 'undefined') return null
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    if (!this.ctx) {
      this.ctx = new AC()
      this.master = this.ctx.createGain()
      this.master.gain.value = 0.55

      this.analyser = this.ctx.createAnalyser()
      this.analyser.fftSize = 256

      if (typeof this.ctx.createStereoPanner === 'function') {
        this.panner = this.ctx.createStereoPanner()
        this.panner.pan.value = 0
        this.master.connect(this.panner)
        this.panner.connect(this.analyser)
      } else {
        this.master.connect(this.analyser)
      }
      this.analyser.connect(this.ctx.destination)
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  setSpatialPan(panValue) {
    if (this.panner && this.ctx) {
      this.panner.pan.setValueAtTime(Math.max(-1, Math.min(1, panValue)), this.ctx.currentTime)
    }
  }

  getAudioEnergy() {
    if (!this.analyser) return 0
    const data = new Uint8Array(this.analyser.frequencyBinCount)
    this.analyser.getByteFrequencyData(data)
    let sum = 0
    for (let i = 0; i < data.length; i++) sum += data[i]
    return sum / (data.length * 255)
  }

  // Digital Tanpura (Pa - Sa - Sa - Low Sa with warm jawari filter)
  startTanpura(saFreq = this.tonicSa) {
    const ctx = this.ensureContext()
    if (!ctx) return false
    this.stopTanpura()
    this.tonicSa = saFreq

    const now = ctx.currentTime
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(1150, now)
    filter.Q.value = 2.2

    const droneGain = ctx.createGain()
    droneGain.gain.setValueAtTime(0.0001, now)
    droneGain.gain.linearRampToValueAtTime(0.2, now + 1.1)

    filter.connect(droneGain)
    droneGain.connect(this.master)

    const strings = [
      { freq: saFreq * 0.5, type: 'sawtooth', amp: 0.34 },
      { freq: saFreq, type: 'triangle', amp: 0.42 },
      { freq: saFreq * 1.0025, type: 'sine', amp: 0.24 }, // gentle jawari shimmer
      { freq: saFreq * 1.4983, type: 'triangle', amp: 0.28 }, // Pancham (Pa)
    ]

    const oscs = strings.map((s) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = s.type
      o.frequency.setValueAtTime(s.freq, now)
      g.gain.value = s.amp
      o.connect(g)
      g.connect(filter)
      o.start(now)
      return o
    })

    this.tanpuraNodes = { oscs, droneGain, filter }
    this.tanpuraOn = true
    return true
  }

  stopTanpura() {
    if (!this.tanpuraNodes || !this.ctx) return
    const now = this.ctx.currentTime
    try {
      this.tanpuraNodes.droneGain.gain.cancelScheduledValues(now)
      this.tanpuraNodes.droneGain.gain.setValueAtTime(this.tanpuraNodes.droneGain.gain.value, now)
      this.tanpuraNodes.droneGain.gain.linearRampToValueAtTime(0.0001, now + 0.35)
      this.tanpuraNodes.oscs.forEach((o) => o.stop(now + 0.4))
    } catch {
      // already stopped
    }
    this.tanpuraNodes = null
    this.tanpuraOn = false
  }

  toggleTanpura(saFreq = this.tonicSa) {
    if (this.tanpuraOn) {
      this.stopTanpura()
      return false
    }
    return this.startTanpura(saFreq)
  }

  // Virtual Harmonium double-reed tone
  playHarmoniumNote(freq, duration = 0.85) {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(1900, now)

    const env = ctx.createGain()
    env.gain.setValueAtTime(0.001, now)
    env.gain.linearRampToValueAtTime(0.28, now + 0.04)
    env.gain.setValueAtTime(0.24, now + duration * 0.72)
    env.gain.exponentialRampToValueAtTime(0.0008, now + duration)

    filter.connect(env)
    env.connect(this.master)

    ;[1, 1.003, 2].forEach((mult, idx) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = idx === 0 ? 'sawtooth' : 'triangle'
      o.frequency.setValueAtTime(freq * mult, now)
      g.gain.value = idx === 2 ? 0.14 : 0.38
      o.connect(g)
      g.connect(filter)
      o.start(now)
      o.stop(now + duration + 0.05)
    })
  }

  // Synthesized Classical Tabla strokes (Bayan + Dayan)
  playTablaBol(bol = 'Dha', tonicSa = this.tonicSa) {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    const b = String(bol).toLowerCase()

    const playBayan = (pitch = 108, slide = 86, dur = 0.32) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'sine'
      o.frequency.setValueAtTime(pitch, now)
      o.frequency.exponentialRampToValueAtTime(slide, now + dur)
      g.gain.setValueAtTime(0.45, now)
      g.gain.exponentialRampToValueAtTime(0.001, now + dur)
      o.connect(g)
      g.connect(this.master)
      o.start(now)
      o.stop(now + dur + 0.03)
    }

    const playDayan = (freq = tonicSa, dur = 0.24, bright = true) => {
      const o = ctx.createOscillator()
      const o2 = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'triangle'
      o2.type = 'sine'
      o.frequency.setValueAtTime(freq, now)
      o2.frequency.setValueAtTime(freq * (bright ? 2.02 : 1.5), now)
      g.gain.setValueAtTime(0.32, now)
      g.gain.exponentialRampToValueAtTime(0.001, now + dur)
      o.connect(g)
      o2.connect(g)
      g.connect(this.master)
      o.start(now)
      o2.start(now)
      o.stop(now + dur + 0.03)
      o2.stop(now + dur + 0.03)
    }

    const playDryStroke = () => {
      const len = Math.floor(ctx.sampleRate * 0.05)
      const buf = ctx.createBuffer(1, len, ctx.sampleRate)
      const ch = buf.getChannelData(0)
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.3))
      const src = ctx.createBufferSource()
      src.buffer = buf
      const filt = ctx.createBiquadFilter()
      filt.type = 'bandpass'
      filt.frequency.value = 1100
      const g = ctx.createGain()
      g.gain.value = 0.35
      src.connect(filt)
      filt.connect(g)
      g.connect(this.master)
      src.start(now)
    }

    if (b === 'dha') {
      playBayan(118, 88, 0.34)
      playDayan(tonicSa, 0.26, true)
    } else if (b === 'dhin') {
      playBayan(112, 82, 0.38)
      playDayan(tonicSa * 0.99, 0.3, false)
    } else if (b === 'ge' || b === 'ghe') {
      playBayan(125, 92, 0.3)
    } else if (b === 'na' || b === 'ta') {
      playDayan(tonicSa * 1.01, 0.2, true)
    } else if (b === 'tin' || b === 'tun') {
      playDayan(tonicSa * 1.12, 0.28, false)
    } else {
      playDryStroke()
    }
  }

  // Sacred Veena / Temple Bell chime for cinematic intro & sanctum
  playVeenaChime(saFreq = this.tonicSa) {
    const ctx = this.ensureContext()
    if (!ctx) return
    const ratios = [1, 1.2599, 1.4983, 2]
    ratios.forEach((r, idx) => {
      const now = ctx.currentTime + idx * 0.16
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'triangle'
      o.frequency.setValueAtTime(saFreq * r, now)
      g.gain.setValueAtTime(0.001, now)
      g.gain.exponentialRampToValueAtTime(0.18, now + 0.025)
      g.gain.exponentialRampToValueAtTime(0.0005, now + 1.8)
      o.connect(g)
      g.connect(this.master)
      o.start(now)
      o.stop(now + 1.85)
    })
  }
}

export const audioSynth = new ConservatoryAudioSynth()
