// Indian Classical Music Theory, Real-Time Pitch Detection (Autocorrelation DSP),
// Swara/Taal/Laya Analysis, Vocal Range Assessment & Multilingual AI Riyaz Guidance.

export const TONIC_SCALES = [
  { id: 'C', label: 'C (Safed 1 · 261.6 Hz)', freq: 261.63 },
  { id: 'C#', label: 'C# (Kali 1 · 277.2 Hz · Female/Youth)', freq: 277.18 },
  { id: 'D', label: 'D (Safed 2 · 293.7 Hz)', freq: 293.66 },
  { id: 'D#', label: 'D# (Kali 2 · 311.1 Hz)', freq: 311.13 },
  { id: 'E', label: 'E (Safed 3 · 329.6 Hz)', freq: 329.63 },
  { id: 'F', label: 'F (Safed 4 · 349.2 Hz)', freq: 349.23 },
  { id: 'G', label: 'G (Safed 5 · 392.0 Hz)', freq: 392.0 },
  { id: 'A', label: 'A (Safed 6 · 440.0 Hz)', freq: 440.0 },
]

export const SWARAS_12 = [
  { semitone: 0, code: 'S', en: 'Sa', bn: 'সা', hi: 'सा', full: 'Shadja', isWhite: true },
  { semitone: 1, code: 'r', en: 're', bn: 'কোমল রে', hi: 'कोमल रे', full: 'Komal Rishabh', isWhite: false },
  { semitone: 2, code: 'R', en: 'Re', bn: 'রে', hi: 'रे', full: 'Shuddha Rishabh', isWhite: true },
  { semitone: 3, code: 'g', en: 'ga', bn: 'কোমল গা', hi: 'कोमल ग', full: 'Komal Gandhar', isWhite: false },
  { semitone: 4, code: 'G', en: 'Ga', bn: 'গা', hi: 'ग', full: 'Shuddha Gandhar', isWhite: true },
  { semitone: 5, code: 'm', en: 'Ma', bn: 'মা', hi: 'म', full: 'Shuddha Madhyam', isWhite: true },
  { semitone: 6, code: 'M', en: 'Ma#', bn: 'তীব্র মা', hi: 'तीव्र म', full: 'Tivra Madhyam', isWhite: false },
  { semitone: 7, code: 'P', en: 'Pa', bn: 'পা', hi: 'प', full: 'Pancham', isWhite: true },
  { semitone: 8, code: 'd', en: 'dha', bn: 'কোমল ধা', hi: 'कोमल ध', full: 'Komal Dhaivat', isWhite: false },
  { semitone: 9, code: 'D', en: 'Dha', bn: 'ধা', hi: 'ध', full: 'Shuddha Dhaivat', isWhite: true },
  { semitone: 10, code: 'n', en: 'ni', bn: 'কোমল নি', hi: 'कोमल नि', full: 'Komal Nishad', isWhite: false },
  { semitone: 11, code: 'N', en: 'Ni', bn: 'নি', hi: 'नि', full: 'Shuddha Nishad', isWhite: true },
]

export const RAGAS = [
  {
    id: 'yaman',
    name: 'Raga Yaman (Kalyan Thaat)',
    bnName: 'রাগ ইমন',
    hiName: 'राग यमन',
    prahar: 'First Quarter of Night (6 PM – 9 PM)',
    rasa: 'Serene Devotion & Grace (Shanta / Bhakti)',
    vadi: 'Ga',
    samvadi: 'Ni',
    taal: 'teentaal',
    arohana: [0, 2, 4, 6, 7, 9, 11, 12],
    avarohana: [12, 11, 9, 7, 6, 4, 2, 0],
    tip: 'Emphasize Tivra Ma (Ma#) gently while gliding from Ni to Re and resting warmly on Ga.',
  },
  {
    id: 'bhairav',
    name: 'Raga Bhairav (Bhairav Thaat)',
    bnName: 'রাগ ভৈরব',
    hiName: 'राग भैरव',
    prahar: 'Early Morning / Dawn (4 AM – 7 AM)',
    rasa: 'Majestic Reverence & Stillness',
    vadi: 'dha (Komal)',
    samvadi: 're (Komal)',
    taal: 'ektaal',
    arohana: [0, 1, 4, 5, 7, 8, 11, 12],
    avarohana: [12, 11, 8, 7, 5, 4, 1, 0],
    tip: 'Apply subtle Andolan (slow oscillation) on Komal Re and Komal Dha for authentic Bhairav depth.',
  },
  {
    id: 'bhupali',
    name: 'Raga Bhupali (Audav Pentatonic)',
    bnName: 'রাগ ভূপালী',
    hiName: 'राग भूपाली',
    prahar: 'Evening (6 PM – 9 PM)',
    rasa: 'Pure Joy & Peaceful Clarity',
    vadi: 'Ga',
    samvadi: 'Dha',
    taal: 'teentaal',
    arohana: [0, 2, 4, 7, 9, 12],
    avarohana: [12, 9, 7, 4, 2, 0],
    tip: 'Omit Ma and Ni completely; keep smooth Meend glides between Ga-Re-Sa and Dha-Pa-Ga.',
  },
  {
    id: 'desh',
    name: 'Raga Desh (Khamaj Thaat)',
    bnName: 'রাগ দেশ',
    hiName: 'राग देश',
    prahar: 'Late Evening & Monsoon',
    rasa: 'Patriotic Love & Rainy Nostalgia',
    vadi: 'Re',
    samvadi: 'Pa',
    taal: 'keherwa',
    arohana: [0, 2, 5, 7, 11, 12],
    avarohana: [12, 10, 9, 7, 5, 4, 2, 0],
    tip: 'Use Shuddha Ni in Arohana and Komal Ni in Avarohana — beloved in Rabindra Sangeet.',
  },
  {
    id: 'kafi',
    name: 'Raga Kafi (Kafi Thaat)',
    bnName: 'রাগ কাফি',
    hiName: 'राग काफी',
    prahar: 'Late Night / Spring (Hori)',
    rasa: 'Playful Devotion & Romantic Warmth',
    vadi: 'Pa',
    samvadi: 'Sa',
    taal: 'dadra',
    arohana: [0, 2, 3, 5, 7, 9, 10, 12],
    avarohana: [12, 10, 9, 7, 5, 3, 2, 0],
    tip: 'Keep Komal Ga and Komal Ni sweet and expressive; ideal for Thumri, Dadra, and Bhajan.',
  },
  {
    id: 'darbari',
    name: 'Raga Darbari Kanada (Asavari Thaat)',
    bnName: 'রাগ দরবারী কানাড়া',
    hiName: 'राग दरबारी कान्हड़ा',
    prahar: 'Midnight (12 AM – 3 AM)',
    rasa: 'Deep Contemplation & Gravity',
    vadi: 'Re',
    samvadi: 'Pa',
    taal: 'jhaptal',
    arohana: [0, 2, 3, 5, 7, 8, 10, 12],
    avarohana: [12, 10, 8, 7, 5, 3, 2, 0],
    tip: 'Focus on slow Mandra Saptak (lower octave) Vilambit movement and grave Komal Ga oscillation.',
  },
]

export const TAALS = [
  {
    id: 'teentaal',
    name: 'Teentaal (16 Matra · 4+4+4+4)',
    beats: 16,
    defaultBpm: 96,
    vibhag: [0, 4, 8, 12],
    khali: [8],
    bols: ['Dha', 'Dhin', 'Dhin', 'Dha', 'Dha', 'Dhin', 'Dhin', 'Dha', 'Na', 'Tin', 'Tin', 'Ta', 'Te', 'Dhin', 'Dhin', 'Dha'],
  },
  {
    id: 'dadra',
    name: 'Dadra (6 Matra · 3+3 · Rabindra Sangeet)',
    beats: 6,
    defaultBpm: 104,
    vibhag: [0, 3],
    khali: [3],
    bols: ['Dha', 'Dhin', 'Na', 'Dha', 'Tin', 'Na'],
  },
  {
    id: 'keherwa',
    name: 'Keherwa (8 Matra · 4+4 · Bhajan / Folk)',
    beats: 8,
    defaultBpm: 110,
    vibhag: [0, 4],
    khali: [4],
    bols: ['Dha', 'Ge', 'Na', 'Ti', 'Na', 'Ke', 'Dhin', 'Na'],
  },
  {
    id: 'jhaptal',
    name: 'Jhaptal (10 Matra · 2+3+2+3)',
    beats: 10,
    defaultBpm: 92,
    vibhag: [0, 2, 5, 7],
    khali: [5],
    bols: ['Dhin', 'Na', 'Dhin', 'Dhin', 'Na', 'Tin', 'Na', 'Dhin', 'Dhin', 'Na'],
  },
  {
    id: 'rupak',
    name: 'Rupak (7 Matra · 3+2+2)',
    beats: 7,
    defaultBpm: 88,
    vibhag: [0, 3, 5],
    khali: [0],
    bols: ['Tin', 'Tin', 'Na', 'Dhin', 'Na', 'Dhin', 'Na'],
  },
  {
    id: 'ektaal',
    name: 'Ektaal (12 Matra · 2+2+2+2+2+2)',
    beats: 12,
    defaultBpm: 84,
    vibhag: [0, 2, 4, 6, 8, 10],
    khali: [2, 6],
    bols: ['Dhin', 'Dhin', 'Dha', 'Ge', 'Ti', 'Na', 'Ta', 'Te', 'Dha', 'Ge', 'Dhin', 'Na'],
  },
]

// YIN Fundamental Frequency Estimator (cumulative mean normalized difference + parabolic interpolation)
// Eliminates octave-jump errors on harmonic-rich Indian classical vocal timbres.
export function detectPitchYin(buffer, sampleRate, threshold = 0.15) {
  const size = buffer.length
  if (size < 64) return { freq: -1, confidence: 0 }

  let rms = 0
  for (let i = 0; i < size; i++) {
    rms += buffer[i] * buffer[i]
  }
  rms = Math.sqrt(rms / size)
  if (rms < 0.012) return { freq: -1, confidence: 0 }

  const half = Math.floor(size / 2)
  const minTau = Math.max(2, Math.floor(sampleRate / 1100))
  const maxTau = Math.min(half - 1, Math.ceil(sampleRate / 65))
  if (maxTau <= minTau) return { freq: -1, confidence: 0 }

  const diff = new Float32Array(maxTau + 1)
  for (let tau = 1; tau <= maxTau; tau++) {
    let sum = 0
    for (let i = 0; i < half; i++) {
      const delta = buffer[i] - buffer[i + tau]
      sum += delta * delta
    }
    diff[tau] = sum
  }

  const cmndf = new Float32Array(maxTau + 1)
  cmndf[0] = 1
  let runningSum = 0
  for (let tau = 1; tau <= maxTau; tau++) {
    runningSum += diff[tau]
    cmndf[tau] = runningSum > 0 ? (diff[tau] * tau) / runningSum : 1
  }

  let tauEstimate = -1
  for (let tau = minTau; tau <= maxTau; tau++) {
    if (cmndf[tau] < threshold) {
      while (tau + 1 <= maxTau && cmndf[tau + 1] < cmndf[tau]) {
        tau++
      }
      tauEstimate = tau
      break
    }
  }

  if (tauEstimate === -1) {
    let minVal = 1
    for (let tau = minTau; tau <= maxTau; tau++) {
      if (cmndf[tau] < minVal) {
        minVal = cmndf[tau]
        tauEstimate = tau
      }
    }
    if (minVal > 0.35 || tauEstimate === -1) return { freq: -1, confidence: 0 }
  }

  let betterTau = tauEstimate
  if (tauEstimate > minTau && tauEstimate < maxTau) {
    const s0 = cmndf[tauEstimate - 1]
    const s1 = cmndf[tauEstimate]
    const s2 = cmndf[tauEstimate + 1]
    const denom = 2 * (2 * s1 - s2 - s0)
    if (Math.abs(denom) > 1e-9) {
      betterTau = tauEstimate + (s2 - s0) / denom
    }
  }

  const freq = sampleRate / betterTau
  if (freq < 65 || freq > 1100) return { freq: -1, confidence: 0 }
  const confidence = Number(Math.max(0, Math.min(1, 1 - cmndf[tauEstimate])).toFixed(3))
  return { freq, confidence }
}

// Backward-compatible pitch detector entry point powered by YIN DSP
export function detectPitchAutocorrelation(buffer, sampleRate) {
  const { freq } = detectPitchYin(buffer, sampleRate)
  return freq
}

// Evaluate whether a detected Swara belongs to the active Raga's permitted Swaras
export function evaluateSwaraInRaga(swaraIndex, ragaId) {
  const raga = RAGAS.find((r) => r.id === ragaId) || RAGAS[0]
  const allowed = new Set([...raga.arohana, ...raga.avarohana].map((s) => ((s % 12) + 12) % 12))
  const normalized = ((swaraIndex % 12) + 12) % 12
  const swara = SWARAS_12[normalized]
  const isAllowed = allowed.has(normalized)
  return {
    isAllowed,
    ragaId: raga.id,
    ragaName: raga.name,
    swara,
  }
}

// Compute vocal pitch stability score (0-100) and cents jitter (std-dev) from recent samples
export function computeVocalStability(samples) {
  if (!Array.isArray(samples) || samples.length < 3) {
    return { stabilityScore: 0, jitterCents: 0, steadyRatio: 0 }
  }
  const centsList = samples.map((s) => Number(s.cents) || 0)
  const mean = centsList.reduce((a, b) => a + b, 0) / centsList.length
  const variance = centsList.reduce((acc, c) => acc + (c - mean) * (c - mean), 0) / centsList.length
  const jitterCents = Number(Math.sqrt(variance).toFixed(1))
  const steadyCount = centsList.filter((c) => Math.abs(c) <= 15).length
  const steadyRatio = Math.round((steadyCount / centsList.length) * 100)
  const stabilityScore = Math.max(0, Math.min(100, Math.round(100 - jitterCents * 2.4)))
  return { stabilityScore, jitterCents, steadyRatio }
}

// Generate structured Alankar (Sargam pattern) drills strictly using the active Raga's Arohana
export function generateAlankarDrills(ragaId, lang = 'en') {
  const raga = RAGAS.find((r) => r.id === ragaId) || RAGAS[0]
  const notes = raga.arohana
  const labelFor = (semi) => {
    const sw = SWARAS_12[((semi % 12) + 12) % 12]
    const base = lang === 'bn' ? sw.bn : lang === 'hi' ? sw.hi : sw.en
    return semi >= 12 ? `${base}'` : base
  }
  const makeTriplets = () => {
    const seq = []
    for (let i = 0; i <= notes.length - 3; i++) {
      seq.push(`${labelFor(notes[i])}-${labelFor(notes[i + 1])}-${labelFor(notes[i + 2])}`)
    }
    return seq.join(' · ')
  }
  const makeQuads = () => {
    const seq = []
    for (let i = 0; i <= notes.length - 4; i++) {
      seq.push(`${labelFor(notes[i])}-${labelFor(notes[i + 1])}-${labelFor(notes[i + 2])}-${labelFor(notes[i + 3])}`)
    }
    return seq.join(' · ')
  }
  return [
    {
      id: 'alankar-1',
      title: lang === 'bn' ? 'অলঙ্কার ১ (সরল আরোহণ)' : lang === 'hi' ? 'अलंकार 1 (सरल आरोह)' : 'Alankar 1 (Pure Arohana)',
      pattern: notes.map(labelFor).join(' – '),
    },
    {
      id: 'alankar-2',
      title: lang === 'bn' ? 'অলঙ্কার ২ (ত্রিস্বর গতি)' : lang === 'hi' ? 'अलंकार 2 (त्रिसवर गति)' : 'Alankar 2 (3-Note Triplets)',
      pattern: makeTriplets(),
    },
    {
      id: 'alankar-3',
      title: lang === 'bn' ? 'অলঙ্কার ৩ (চতুঃস্বর বিস্তার)' : lang === 'hi' ? 'अलंकार 3 (चतुःस्वर विस्तार)' : 'Alankar 3 (4-Note Phrases)',
      pattern: makeQuads(),
    },
  ]
}

export function analyzeFrequencyToSwara(freq, tonicSa = 277.18) {
  if (!freq || freq < 65 || freq > 1100) return null
  const semitonesFromSa = 12 * Math.log2(freq / tonicSa)
  const nearestSemitone = Math.round(semitonesFromSa)
  const cents = Math.round((semitonesFromSa - nearestSemitone) * 100)
  const swaraIndex = ((nearestSemitone % 12) + 12) % 12
  const octaveOffset = Math.floor(nearestSemitone / 12)

  let octaveLabel = 'Madhya Saptak'
  if (octaveOffset < 0) octaveLabel = 'Mandra Saptak'
  else if (octaveOffset >= 1) octaveLabel = 'Taar Saptak'

  const accuracy = Math.max(0, Math.min(100, Math.round(100 - Math.abs(cents) * 2)))
  const swara = SWARAS_12[swaraIndex]

  return {
    freq: Number(freq.toFixed(1)),
    swara,
    cents,
    octaveOffset,
    octaveLabel,
    accuracy,
    inTune: Math.abs(cents) <= 15,
  }
}

export function classifyVocalRange(minHz, maxHz) {
  if (!minHz || !maxHz || maxHz <= minHz) {
    return { category: 'Sing a few notes to measure range', spanSemitones: 0 }
  }
  const spanSemitones = Math.round(12 * Math.log2(maxHz / minHz))
  const mid = (minHz + maxHz) / 2
  let category = 'Mezzo / Balanced Vocal'
  if (mid < 175) category = 'Mandra / Deep Baritone-Bass'
  else if (mid < 245) category = 'Tenor / Rich Madhya Male'
  else if (mid < 340) category = 'Alto / Warm Female Classical'
  else category = 'Soprano / Bright Taar Vocal'
  return {
    category,
    spanSemitones,
    minHz: Number(minHz.toFixed(1)),
    maxHz: Number(maxHz.toFixed(1)),
  }
}

export function generateRiyazRecommendation({ avgAccuracy, avgCents, ragaId, bpm, lang = 'en' }) {
  const raga = RAGAS.find((r) => r.id === ragaId) || RAGAS[0]
  const layaLabel = bpm < 75 ? 'Vilambit Laya (Slow)' : bpm <= 115 ? 'Madhya Laya (Medium)' : 'Drut Laya (Fast)'

  if (lang === 'bn') {
    if (avgAccuracy >= 85) {
      return `চমৎকার সুর-স্থিরতা (${avgAccuracy}%)! ${raga.bnName}-এ ${layaLabel}-এ আকার ও অলঙ্কার রেওয়াজ চালিয়ে যান। (${raga.tip})`
    }
    const dir = avgCents > 10 ? 'সুর সামান্য চড়া (sharp) লাগছে' : avgCents < -10 ? 'সুর সামান্য নিচু (flat) লাগছে' : 'সুর আরও স্থির করতে হবে'
    return `গড় নির্ভুলতা ${avgAccuracy}% — ${dir}। তানপুরার সাথে ১০ মিনিট স্থায়ী "সা—পা—সা" খার্জ রেওয়াজ করুন এবং ${raga.bnName}-এর আরোহণ-অবরোহণ ধীরে অভ্যাস করুন।`
  }

  if (lang === 'hi') {
    if (avgAccuracy >= 85) {
      return `उत्कृष्ट सुर सटीकता (${avgAccuracy}%)! ${raga.hiName} में ${layaLabel} के साथ अलंकार और आकार रियाज़ जारी रखें। (${raga.tip})`
    }
    const dir = avgCents > 10 ? 'स्वर थोड़ा चढ़ा (sharp) लग रहा है' : avgCents < -10 ? 'स्वर थोड़ा उतरा (flat) लग रहा है' : 'स्वर को और स्थिर करें'
    return `औसत सटीकता ${avgAccuracy}% — ${dir}। तानपुरा के साथ 10 मिनट मंद्र और मध्य षड्ज (सा) का दीर्घ रियाज़ करें, फिर ${raga.hiName} का आरोह-अवरोह धीमी लय में गाएं।`
  }

  if (avgAccuracy >= 85) {
    return `Excellent Shruti stability (${avgAccuracy}% accuracy) in ${layaLabel}! Ready to deepen ${raga.name} with Alankars and smooth Meend. Tip: ${raga.tip}`
  }
  const dir = avgCents > 10 ? 'slightly sharp (+cents)' : avgCents < -10 ? 'slightly flat (-cents)' : 'wavering in pitch'
  return `Average accuracy ${avgAccuracy}% — voice is ${dir}. Practice 10 minutes of sustained Shadja (Sa) & Pancham (Pa) with the Digital Tanpura in ${layaLabel}, then revisit ${raga.name} slowly.`
}
