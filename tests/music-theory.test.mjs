import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {
  detectPitchAutocorrelation,
  detectPitchYin,
  analyzeFrequencyToSwara,
  classifyVocalRange,
  computeVocalStability,
  evaluateSwaraInRaga,
  generateAlankarDrills,
  generateRiyazRecommendation,
  RAGAS,
  TAALS,
} from '../src/utils/musicTheory.js'

test('detectPitchAutocorrelation detects synthetic 277.18 Hz (C#4 Sa) sine wave accurately', () => {
  const sr = 44100
  const buf = new Float32Array(2048)
  const target = 277.18
  for (let i = 0; i < buf.length; i++) {
    buf[i] = 0.5 * Math.sin((2 * Math.PI * target * i) / sr)
  }
  const detected = detectPitchAutocorrelation(buf, sr)
  assert.ok(Math.abs(detected - target) < 2.0, `Expected ~${target}Hz, got ${detected}`)
})

test('detectPitchYin resists octave errors on harmonic-rich vocal waveforms and rejects silence', () => {
  const sr = 44100
  const buf = new Float32Array(2048)
  const target = 138.59 // Mandra Sa (C#3) with strong 2nd & 3rd harmonics
  for (let i = 0; i < buf.length; i++) {
    buf[i] =
      0.45 * Math.sin((2 * Math.PI * target * i) / sr) +
      0.35 * Math.sin((2 * Math.PI * target * 2 * i) / sr) +
      0.2 * Math.sin((2 * Math.PI * target * 3 * i) / sr)
  }
  const { freq, confidence } = detectPitchYin(buf, sr)
  assert.ok(Math.abs(freq - target) < 2.0, `Expected ~${target}Hz, got ${freq}`)
  assert.ok(confidence >= 0.9, `Expected high confidence >=0.9, got ${confidence}`)

  const silence = new Float32Array(2048)
  const silentRes = detectPitchYin(silence, sr)
  assert.equal(silentRes.freq, -1)
  assert.equal(silentRes.confidence, 0)
})

test('analyzeFrequencyToSwara maps exact Sa and Pa with high accuracy', () => {
  const sa = analyzeFrequencyToSwara(277.18, 277.18)
  assert.equal(sa.swara.en, 'Sa')
  assert.equal(sa.inTune, true)
  assert.ok(sa.accuracy >= 98)

  const pa = analyzeFrequencyToSwara(277.18 * Math.pow(2, 7 / 12), 277.18)
  assert.equal(pa.swara.en, 'Pa')
  assert.equal(pa.inTune, true)
})

test('evaluateSwaraInRaga accurately separates permitted vs varjit Swaras', () => {
  // Raga Yaman uses Tivra Ma (semitone 6), NOT Shuddha Ma (semitone 5)
  assert.equal(evaluateSwaraInRaga(6, 'yaman').isAllowed, true)
  assert.equal(evaluateSwaraInRaga(5, 'yaman').isAllowed, false)
  // Raga Bhairav uses Komal Re (semitone 1)
  assert.equal(evaluateSwaraInRaga(1, 'bhairav').isAllowed, true)
  // Raga Bhupali is pentatonic (omits Ma=5 and Ni=11)
  assert.equal(evaluateSwaraInRaga(4, 'bhupali').isAllowed, true)
  assert.equal(evaluateSwaraInRaga(11, 'bhupali').isAllowed, false)
})

test('computeVocalStability scores steady pitch high and jittery pitch lower', () => {
  const steady = [{ cents: 2 }, { cents: -1 }, { cents: 3 }, { cents: 0 }, { cents: -2 }]
  const shaky = [{ cents: -35 }, { cents: 30 }, { cents: -28 }, { cents: 32 }, { cents: -25 }]
  const s1 = computeVocalStability(steady)
  const s2 = computeVocalStability(shaky)
  assert.ok(s1.stabilityScore >= 90 && s1.steadyRatio === 100)
  assert.ok(s2.stabilityScore < 40 && s2.jitterCents > 20)
})

test('generateAlankarDrills produces localized EN, BN, and HI Sargam exercises', () => {
  const en = generateAlankarDrills('yaman', 'en')
  const bn = generateAlankarDrills('yaman', 'bn')
  const hi = generateAlankarDrills('yaman', 'hi')
  assert.equal(en.length, 3)
  assert.match(en[0].pattern, /Sa.*Ma#.*Ni/)
  assert.match(bn[0].pattern, /সা.*তীব্র মা.*নি/)
  assert.match(hi[0].pattern, /सा.*तीव्र म.*नि/)
})

test('classifyVocalRange and multilingual Riyaz recommendation return valid outputs', () => {
  const range = classifyVocalRange(196, 523.25)
  assert.ok(range.spanSemitones >= 16)
  assert.ok(RAGAS.length >= 6 && TAALS.length >= 6)

  const en = generateRiyazRecommendation({ avgAccuracy: 90, avgCents: 2, ragaId: 'yaman', bpm: 96, lang: 'en' })
  const bn = generateRiyazRecommendation({ avgAccuracy: 70, avgCents: -18, ragaId: 'bhairav', bpm: 68, lang: 'bn' })
  const hi = generateRiyazRecommendation({ avgAccuracy: 72, avgCents: 18, ragaId: 'bhupali', bpm: 130, lang: 'hi' })
  assert.match(en, /Raga Yaman/i)
  assert.match(bn, /তানপুরা/)
  assert.match(hi, /तानपुरा/)
})

test('AdSense policy guard: ads.txt and app-ads.txt use active pub-8759032363251002 and never suspended pub-8436172731596367', () => {
  const root = path.resolve(process.cwd())
  for (const file of ['ads.txt', 'app-ads.txt']) {
    const content = fs.readFileSync(path.join(root, file), 'utf8')
    assert.match(content, /pub-8759032363251002/)
    assert.doesNotMatch(content, /pub-8436172731596367/)
  }
})
