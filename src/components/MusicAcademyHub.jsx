import { useState, useEffect } from 'react'

const COURSES = [
  { tag: 'VOCAL FOUNDATION & RAGA', name: 'Hindustani Classical Vocal', fee: '₹1,600 / month ($28 Intl) · 2 classes/wk', desc: 'Voice culture (Akar & Alankar), Shruti accuracy, Yaman/Bhairav/Bihag Bandishes, Taans, and graded diploma preparation.', batch: 'Tue & Fri (6:30 PM IST) / Sun Morning' },
  { tag: 'BENGALI HERITAGE', name: 'Rabindra Sangeet & Nazrul Geeti', fee: '₹1,500 / month ($25 Intl) · 2 classes/wk', desc: 'Authentic Swaralipi notation reading, Sahitya bhava (poetic diction), Prem/Puja/Prakriti parjay repertoire, and Dadra/Teora/Jhaptal mastery.', batch: 'Wed & Sat (7:00 PM IST)' },
  { tag: 'INSTRUMENTAL & ACCOMPANIMENT', name: 'Harmonium, Keyboard & Acoustic Guitar', fee: '₹1,800 / month ($30 Intl) · 2 classes/wk', desc: 'Fingering agility, chord harmony, staff & Sargam notation, self-accompaniment for vocalists, and ensemble performance readiness.', batch: 'Thu & Sun (5:30 PM IST)' },
  { tag: 'AGES 6–14 · PARENT-FRIENDLY', name: 'Young Musicians Foundation', fee: '₹1,200 / month ($22 Intl) · 2 classes/wk', desc: 'Joyful ear training, Sargam games, patriotic & seasonal songs, rhythm clapping, and stage confidence in a safe, moderated classroom.', batch: 'Sat & Sun (10:30 AM IST)' },
  { tag: '1-ON-1 MENTORSHIP', name: 'Individual Audition & Recital Coaching', fee: '₹3,200 / 4 private sessions ($55 Intl)', desc: 'Personalized vocal diagnostics, microphone technique, stage repertoire curation, and studio recording preparation.', batch: 'Flexible appointment slots' },
  { tag: 'CULTURAL & CORPORATE', name: 'Live Recitals, Workshops & Partnerships', fee: 'Custom Engagement', desc: 'Classical & Rabindra Sangeet recitals, institutional music-education partnerships, cultural festival curation, and corporate wellness workshops.', batch: 'On-request scheduling' },
]

const PATHWAYS = [
  { level: 'Level 1 · Beginner (Prarambhik)', focus: 'Shruti Alignment, Breath Control, 7 Shuddha Swaras, Dadra & Keherwa Taal, Basic Alankars.' },
  { level: 'Level 2 · Intermediate (Madhyama)', focus: 'Raga Yaman, Bhairav & Bhupali Bandish, Komal/Tivra Swaras, Swaralipi Reading, Teentaal & Jhaptal.' },
  { level: 'Level 3 · Advanced (Visharad & Stage)', focus: 'Vilambit & Drut Khayal Vistaar, Rabindra Sangeet Parjay Mastery, Meend/Gamak, Live Recital Readiness.' },
]

const DEFAULT_LESSONS = [
  { id: 'l1', title: '10-Min Morning Kharj & Sa-Pa-Sa Tanpura Sadhana', done: true },
  { id: 'l2', title: 'Raga Yaman Arohana & Avarohana (Teentaal 96 BPM)', done: false },
  { id: 'l3', title: 'Rabindra Sangeet Dadra Taal (6 Matra) Articulation', done: false },
  { id: 'l4', title: 'Harmonium Finger Agility — 5-Swara Alankar Drill', done: false },
]

const DASH_KEY = 'kma_student_dashboard_v1'

const APPROVED_PROGRAMMES = [
  'Hindustani Classical Vocal (₹1,600/mo)',
  'Rabindra Sangeet & Nazrul Geeti (₹1,500/mo)',
  'Harmonium / Keyboard / Guitar (₹1,800/mo)',
  'Young Musicians Foundation — Ages 6–14 (₹1,200/mo)',
  '1-on-1 Recital / Audition Mentorship',
  'Executive / Cultural Partnership',
]

const APPROVED_ENQUIRY_TYPES = [
  'Trial Class Booking',
  'Course Enrolment',
  'Cultural / Event Performance',
  'Institutional / Corporate Partnership',
]

const APPROVED_MODES = [
  'Live Online — Bengali (বাংলা)',
  'Live Online — English',
  'Live Online — Hindi (हिन्दी)',
  'Offline Classroom Batch (West Bengal)',
]

export default function MusicAcademyHub({ recentSessions = [], recommendedCourse = '' }) {
  const [lessons, setLessons] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(DASH_KEY) || 'null')
      return Array.isArray(saved) ? saved : DEFAULT_LESSONS
    } catch {
      return DEFAULT_LESSONS
    }
  })

  const [form, setForm] = useState(() => {
    let initialCourse = APPROVED_PROGRAMMES[0]
    try {
      const param = new URLSearchParams(window.location.search).get('course')
      if (param && APPROVED_PROGRAMMES.includes(param)) initialCourse = param
    } catch {
      // ignore URL parsing errors
    }
    return {
      name: '',
      email: '',
      phone: '',
      type: 'Trial Class Booking',
      course: initialCourse,
      mode: 'Live Online — Bengali (বাংলা)',
      notes: '',
      consent: false,
    }
  })
  const [submitState, setSubmitState] = useState('idle') // 'idle' | 'submitting' | 'success' | 'error'
  const [submitMessage, setSubmitMessage] = useState('')

  useEffect(() => {
    if (recommendedCourse && APPROVED_PROGRAMMES.includes(recommendedCourse)) {
      setForm((f) => ({ ...f, course: recommendedCourse }))
    }
  }, [recommendedCourse])

  const toggleLesson = (id) => {
    const next = lessons.map((l) => (l.id === id ? { ...l, done: !l.done } : l))
    setLessons(next)
    try {
      localStorage.setItem(DASH_KEY, JSON.stringify(next))
    } catch {
      // ignore quota error
    }
  }

  const completedCount = lessons.filter((l) => l.done).length
  const progressPct = Math.round((completedCount / lessons.length) * 100)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submitState === 'submitting' || submitState === 'success') return

    const safeType = APPROVED_ENQUIRY_TYPES.includes(form.type) ? form.type : 'Trial Class Booking'
    const safeCourse = APPROVED_PROGRAMMES.includes(form.course) ? form.course : APPROVED_PROGRAMMES[0]
    const safeMode = APPROVED_MODES.includes(form.mode) ? form.mode : APPROVED_MODES[0]

    const body =
      `Namaskar Konika Music Academy,\n\n` +
      `Enquiry Type: ${safeType}\nStudent / Contact: ${form.name}\nEmail: ${form.email}\nPhone / WhatsApp: ${form.phone}\n` +
      `Programme: ${safeCourse}\nMode & Language: ${safeMode}` +
      (form.notes ? `\nDetails: ${form.notes}` : '') +
      `\nGuardian Consent Verified: Yes`

    setSubmitState('submitting')
    setSubmitMessage('Submitting your request...')

    try {
      const r = await fetch('https://universeinvedors.tech/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          subject: `Konika Music Academy — ${safeType} (${safeCourse})`,
          service: 'Konika Music Academy',
          message: body,
        }),
      })
      const d = r.ok ? await r.json().catch(() => null) : null
      if (r.ok && d && d.success) {
        setSubmitState('success')
        setSubmitMessage(
          safeType === 'Trial Class Booking'
            ? 'Free trial request received! Our admissions desk will contact you shortly to confirm your slot.'
            : 'Enquiry received! Our admissions desk will contact you shortly.'
        )
        try {
          if (typeof window.gtag === 'function') {
            const eventName = safeType === 'Trial Class Booking' ? 'trial_booking_submitted' : 'academy_enquiry_submitted'
            window.gtag('event', eventName, {
              enquiry_type: safeType,
              programme: safeCourse,
              learning_mode: safeMode,
            })
          }
        } catch {
          // ignore analytics errors
        }
      } else {
        setSubmitState('error')
        setSubmitMessage('Could not save your request automatically. Please retry or tap WhatsApp Admissions below.')
      }
    } catch {
      setSubmitState('error')
      setSubmitMessage('Network error while submitting. Please retry or tap WhatsApp Admissions below.')
    }
  }

  return (
    <>
      {/* Authentic Artist Profile */}
      <section id="artist" className="kma-section">
        <div className="kma-wrap">
          <p className="kma-eyebrow">PRINCIPAL ARTIST &amp; FOUNDER · VERIFIED PROFILE</p>
          <h2 className="kma-h2">Konika Mukherjee — Artist, Educator &amp; Executive Leader</h2>

          <div className="kma-card kma-artist-grid">
            <img
              src="/assets/assets/images/teacher/konika_photo.jpg"
              alt="Konika Mukherjee — Principal Vocalist & Founder, Konika Music Academy"
              style={{ width: '100%', maxWidth: 250, aspectRatio: '4/5', objectFit: 'cover', objectPosition: 'top center', borderRadius: 16, border: '1px solid rgba(245,200,66,0.45)' }}
            />
            <div>
              <span className="kma-chip" style={{ marginBottom: 10, display: 'inline-block' }}>
                FOUNDER &amp; PRINCIPAL EDUCATOR · CEO, UNIVERSE INVEDORS
              </span>
              <h3 className="kma-h3" style={{ fontSize: '1.35rem', marginBottom: 8 }}>
                Bridging Classical Cultural Heritage, Rabindra Sangeet &amp; Digital Conservatory Education
              </h3>
              <p style={{ color: 'var(--kma-text-muted)', lineHeight: 1.7, marginBottom: 14 }}>
                As Founder &amp; Principal Music Educator of <strong>Konika Music Academy</strong> and Chief Executive Officer of <strong>Universe Invedors</strong>, Konika Mukherjee nurtures vocalists and instrumentalists in Hindustani Classical Khayal, Rabindra Sangeet (Gitabitan tradition), Nazrul Geeti, Harmonium, Keyboard, and Guitar across Kolkata, West Bengal, India, and international online cohorts.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <a className="kma-btn kma-btn-gold" href="https://play.google.com/store/apps/details?id=com.universeinvedors.konikamusicacademy" target="_blank" rel="noopener noreferrer">
                  ▶ Official Google Play App
                </a>
                <a className="kma-btn kma-btn-ghost" href="https://company.universeinvedors.tech/" target="_blank" rel="noopener noreferrer">
                  🏛️ Universe Invedors Leadership
                </a>
                <a className="kma-btn kma-btn-ghost" href="https://wa.me/918918487914?text=Namaskar%20Konika%20Music%20Academy%2C%20I%20would%20like%20to%20connect." target="_blank" rel="noopener noreferrer">
                  💬 Official WhatsApp Desk
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Courses, Learning Pathways & Student Dashboard */}
      <section id="courses" className="kma-section">
        <div className="kma-wrap">
          <p className="kma-eyebrow">STRUCTURED CONSERVATORY · TRANSPARENT FEES · STUDENT DASHBOARD</p>
          <h2 className="kma-h2">Academy Programmes, Pathways &amp; Learning Dashboard</h2>

          {/* Learning Pathways */}
          <div className="kma-grid-3" style={{ marginBottom: 24 }}>
            {PATHWAYS.map((p) => (
              <div key={p.level} className="kma-card">
                <strong style={{ color: 'var(--kma-accent)', fontSize: '0.98rem' }}>{p.level}</strong>
                <p style={{ color: 'var(--kma-text-muted)', fontSize: '0.88rem', marginTop: 6, lineHeight: 1.6 }}>{p.focus}</p>
              </div>
            ))}
          </div>

          {/* Interactive Student Dashboard */}
          <div className="kma-card" style={{ marginBottom: 26, borderColor: 'var(--kma-border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
              <h3 className="kma-h3" style={{ margin: 0 }}>🎓 Student Practice Dashboard (Saved Locally)</h3>
              <span className="kma-chip active">Weekly Riyaz Completion: {progressPct}%</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
              {lessons.map((l) => (
                <label
                  key={l.id}
                  style={{
                    display: 'flex', alignItems: 'flex-start', gap: 10, padding: 12, borderRadius: 12,
                    background: 'var(--kma-surface-soft)',
                    border: `1px solid ${l.done ? 'var(--kma-success)' : 'var(--kma-border-soft)'}`,
                    cursor: 'pointer', color: 'var(--kma-text)', fontSize: '0.86rem',
                  }}
                >
                  <input type="checkbox" checked={l.done} onChange={() => toggleLesson(l.id)} style={{ width: 18, height: 18, marginTop: 2 }} />
                  <span style={{ textDecoration: l.done ? 'line-through' : 'none', opacity: l.done ? 0.78 : 1 }}>{l.title}</span>
                </label>
              ))}
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--kma-eyebrow)', marginTop: 12, fontWeight: 600 }}>
              Teacher Guidance Note: Focus on steady breath support and pure Shadja (Sa) resonance before accelerating Taal BPM.
              {recentSessions.length > 0 ? ` Latest logged pitch session: ${recentSessions[0].accuracy}% accuracy (${recentSessions[0].raga}).` : ''}
            </p>
          </div>

          {/* Transparent Courses Grid (Exact preserved fees) */}
          <div className="kma-grid-3">
            {COURSES.map((c) => (
              <article key={c.name} className="kma-card">
                <span className="kma-chip" style={{ fontSize: '0.7rem', width: 'fit-content' }}>{c.tag}</span>
                <h3 className="kma-h3" style={{ marginTop: 8 }}>{c.name}</h3>
                <div style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--kma-accent)', margin: '4px 0 8px' }}>{c.fee}</div>
                <p style={{ color: 'var(--kma-text-muted)', fontSize: '0.88rem', lineHeight: 1.6, flex: 1 }}>{c.desc}</p>
                <p style={{ color: 'var(--kma-eyebrow)', fontSize: '0.82rem', marginTop: 10, fontWeight: 600 }}>Batches: {c.batch}</p>
              </article>
            ))}
          </div>

          {/* Dedicated Indexable Programme Guides (EN + Bengali) */}
          <div className="kma-card" style={{ marginTop: 22 }}>
            <h3 className="kma-h3" style={{ marginBottom: 10 }}>Detailed Programme Guides &amp; Schedules</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <a className="kma-btn kma-btn-ghost" href="/online-music-classes/">Online Music Classes</a>
              <a className="kma-btn kma-btn-ghost" href="/online-hindustani-classical-singing-classes/">Online Hindustani Classical Singing Classes</a>
              <a className="kma-btn kma-btn-ghost" href="/online-rabindra-sangeet-classes/">Online Rabindra Sangeet Classes</a>
              <a className="kma-btn kma-btn-ghost" href="/bn/online-ganer-class/" lang="bn">অনলাইন গানের ক্লাস</a>
              <a className="kma-btn kma-btn-ghost" href="/bn/online-rabindra-sangeet-class/" lang="bn">অনলাইন রবীন্দ্রসঙ্গীত ক্লাস</a>
            </div>
          </div>
        </div>
      </section>

      {/* Admissions & Trial Class Booking */}
      <section id="enrol" className="kma-section">
        <div className="kma-wrap">
          <p className="kma-eyebrow">ONLINE &amp; OFFLINE CLASS BOOKING · PARENT-SAFE ADMISSIONS</p>
          <h2 className="kma-h2">Book a Trial Class or Student Admission</h2>
          <form
            className="kma-card"
            data-testid="trial-form"
            onFocus={() => {
              if (!window.__kmaTrialFormStarted) {
                window.__kmaTrialFormStarted = true
                try {
                  if (typeof window.gtag === 'function') {
                    window.gtag('event', 'trial_form_started', { enquiry_type: form.type })
                  }
                } catch {
                  // ignore analytics errors
                }
              }
            }}
            onSubmit={handleSubmit}
          >
            <div className="kma-grid-3">
              <label className="kma-field">
                Student / Contact Name *
                <input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g., Rituparna Sen" />
              </label>
              <label className="kma-field">
                Email Address *
                <input type="email" required value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="e.g., parent@example.com" />
              </label>
              <label className="kma-field">
                Phone / WhatsApp Number *
                <input type="tel" required value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="e.g., +91 98300 00000" />
              </label>
              <label className="kma-field">
                Enquiry Type
                <select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
                  <option value="Trial Class Booking">Book Introductory Trial Class</option>
                  <option value="Course Enrolment">Direct Course Enrolment</option>
                  <option value="Cultural / Event Performance">Cultural Recital / Event Invitation</option>
                  <option value="Institutional / Corporate Partnership">Institutional / Executive Partnership</option>
                </select>
              </label>
              <label className="kma-field">
                Preferred Programme
                <select value={form.course} onChange={(e) => setForm((f) => ({ ...f, course: e.target.value }))}>
                  <option>Hindustani Classical Vocal (₹1,600/mo)</option>
                  <option>Rabindra Sangeet &amp; Nazrul Geeti (₹1,500/mo)</option>
                  <option>Harmonium / Keyboard / Guitar (₹1,800/mo)</option>
                  <option>Young Musicians Foundation — Ages 6–14 (₹1,200/mo)</option>
                  <option>1-on-1 Recital / Audition Mentorship</option>
                  <option>Executive / Cultural Partnership</option>
                </select>
              </label>
              <label className="kma-field">
                Learning Mode &amp; Language
                <select value={form.mode} onChange={(e) => setForm((f) => ({ ...f, mode: e.target.value }))}>
                  <option>Live Online — Bengali (বাংলা)</option>
                  <option>Live Online — English</option>
                  <option>Live Online — Hindi (हिन्दी)</option>
                  <option>Offline Classroom Batch (West Bengal)</option>
                </select>
              </label>
            </div>
            <label className="kma-field" style={{ marginTop: 12 }}>
              Musical Background, Age Group &amp; Preferred Days
              <textarea rows={3} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} placeholder="Prior musical training (if any), age group, preferred batch days..." />
            </label>
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginTop: 12, fontSize: '0.86rem', color: 'var(--kma-text)', cursor: 'pointer' }}>
              <input type="checkbox" required checked={form.consent} onChange={(e) => setForm((f) => ({ ...f, consent: e.target.checked }))} style={{ width: 18, height: 18, marginTop: 2 }} />
              <span>I confirm that if this enquiry is for a learner under 18 years of age, I am the parent or legal guardian providing consent for trial-class communication.</span>
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 16 }}>
              <button
                type="submit"
                data-testid="trial-submit"
                disabled={submitState === 'submitting' || submitState === 'success'}
                aria-busy={submitState === 'submitting'}
                className="kma-btn kma-btn-gold"
              >
                {submitState === 'submitting' ? 'Submitting...' : submitState === 'success' ? 'Request Received ✓' : 'Request My Free Trial'}
              </button>
              <a className="kma-btn kma-btn-ghost" href="https://wa.me/918918487914?text=Namaskar%20Konika%20Music%20Academy%2C%20I%20would%20like%20to%20book%20a%20trial%20music%20class." target="_blank" rel="noopener noreferrer">
                💬 WhatsApp Admissions
              </a>
              <a className="kma-btn kma-btn-ghost" href="mailto:contact@universeinvedors.tech?subject=Konika%20Music%20Academy%20Enquiry">
                ✉️ Email Admissions Desk
              </a>
            </div>
            {submitState === 'success' && (
              <p role="status" data-testid="trial-success" style={{ color: 'var(--kma-success)', marginTop: 10, fontSize: '0.88rem', fontWeight: 600 }}>
                {submitMessage}
              </p>
            )}
            {submitState === 'submitting' && (
              <p role="status" data-testid="trial-submitting" style={{ color: 'var(--kma-text-muted)', marginTop: 10, fontSize: '0.88rem', fontWeight: 600 }}>
                {submitMessage}
              </p>
            )}
            {submitState === 'error' && (
              <p role="alert" data-testid="trial-error" style={{ color: '#FCA5A5', marginTop: 10, fontSize: '0.88rem', fontWeight: 600 }}>
                {submitMessage}
              </p>
            )}
          </form>
        </div>
      </section>
    </>
  )
}
