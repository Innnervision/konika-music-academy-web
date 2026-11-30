import test from 'node:test'
import assert from 'node:assert/strict'
import {
  detectPitchAutocorrelation,
  analyzeFrequencyToSwara,
  classifyVocalRange,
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
  assert.ok(Math.abs(detected - target) < 2.5, `Expected ~${target}Hz, got ${detected}`)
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
