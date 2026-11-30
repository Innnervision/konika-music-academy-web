import { useRef, useMemo, useState, useEffect, Suspense } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Stars, Sparkles, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { GRAPHICS_TIERS } from '../utils/graphicsTier'
import { audioSynth } from '../utils/audioSynth'

// ─── GLSL: DIVINE PEARL-GOLD & LOTUS-PINK VOLUMETRIC RAYS ────────────────────
const V_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const AURA_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uEnergy;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv - 0.5;
    float r = length(p);
    float ang = atan(p.y, p.x);

    float rays = sin(ang * 14.0 + uTime * 0.35) * 0.5 + 0.5;
    float rays2 = cos(ang * 8.0 - uTime * 0.22) * 0.5 + 0.5;
    float shimmer = mix(rays, rays2, 0.5);

    float core = exp(-r * 3.8);
    float halo = exp(-r * 1.9) * (0.55 + 0.45 * shimmer) * (1.0 + uEnergy * 0.8);
    float alpha = clamp((core * 0.8 + halo * 0.52) * smoothstep(0.52, 0.06, r), 0.0, 1.0);

    vec3 pearlGold = vec3(1.0, 0.94, 0.72);
    vec3 lotusPink = vec3(0.95, 0.46, 0.72);
    vec3 royalViolet = vec3(0.56, 0.25, 0.88);
    vec3 col = mix(royalViolet, lotusPink, smoothstep(0.45, 0.18, r));
    col = mix(col, pearlGold, clamp(core * 1.4, 0.0, 1.0));

    gl_FragColor = vec4(col, alpha * 0.65);
  }
`

const DIYA_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  varying vec2 vUv;
  void main() {
    vec2 p = vec2((vUv.x - 0.5) * 2.0, vUv.y);
    float taper = mix(0.88, 0.08, smoothstep(0.18, 1.0, p.y));
    float d = abs(p.x) / max(taper, 0.05);
    float mask = (1.0 - smoothstep(0.42, 1.0, d)) * smoothstep(0.0, 0.16, p.y) * (1.0 - smoothstep(0.75, 1.0, p.y));
    float flick = 0.88 + 0.12 * sin(uTime * 11.5 + uSeed);
    vec3 col = mix(vec3(1.0, 0.88, 0.36), vec3(1.0, 0.42, 0.08), smoothstep(0.35, 0.92, p.y));
    gl_FragColor = vec4(col * 1.65 * flick, mask * 0.95);
  }
`

const SMOKE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  void main() {
    float curl = sin(vUv.y * 5.2 - uTime * 0.75 + uSeed) * 0.13 * vUv.y;
    float w = mix(0.05, 0.42, vUv.y);
    float plume = 1.0 - smoothstep(w * 0.25, w, abs(vUv.x - 0.5 + curl));
    float n = noise(vec2(vUv.x * 4.2 + uSeed, vUv.y * 5.0 - uTime * 0.6));
    float fade = smoothstep(0.0, 0.2, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
    vec3 col = mix(vec3(0.95, 0.82, 0.98), vec3(1.0, 0.92, 0.74), 1.0 - vUv.y);
    gl_FragColor = vec4(col, plume * n * fade * 0.34);
  }
`

const SKYBOX_360_VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const SKYBOX_360_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uEnergy;
  varying vec3 vDir;
  float hash3(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  void main() {
    vec3 d = normalize(vDir);
    float phi = atan(d.z, d.x);
    float elev = d.y;

    vec3 deepPurple = vec3(0.09, 0.03, 0.19);
    vec3 lotusGlow = vec3(0.42, 0.12, 0.34);
    vec3 pearlGold = vec3(0.48, 0.33, 0.14);

    vec3 col = mix(pearlGold, lotusGlow, smoothstep(-0.18, 0.32, elev));
    col = mix(col, deepPurple, smoothstep(0.28, 0.9, elev));

    float lotusDome = sin(phi * 16.0 + uTime * 0.2) * cos(elev * 12.0 - uTime * 0.14);
    float goldRings = smoothstep(0.87, 0.98, abs(sin(elev * 16.0 + uTime * 0.12)));
    col += vec3(1.0, 0.85, 0.45) * max(0.0, lotusDome) * (0.1 + uEnergy * 0.15) * smoothstep(-0.2, 0.75, elev);
    col += vec3(0.98, 0.56, 0.78) * goldRings * 0.09 * smoothstep(0.1, 0.9, elev);

    vec3 cell = floor(d * 92.0);
    float s = hash3(cell);
    float star = step(0.988, s) * (0.65 + 0.35 * sin(uTime * 2.8 + s * 45.0));
    col += vec3(1.0, 0.96, 0.84) * star;
    gl_FragColor = vec4(col, 1.0);
  }
`

function SaraswatiSkybox360() {
  const meshRef = useRef()
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uEnergy: { value: 0 } }), [])
  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.elapsedTime
    uniforms.uEnergy.value = THREE.MathUtils.lerp(uniforms.uEnergy.value, audioSynth.getAudioEnergy(), 0.15)
    if (meshRef.current) meshRef.current.rotation.y = clock.elapsedTime * 0.025
  })
  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[34, 48, 32]} />
      <shaderMaterial vertexShader={SKYBOX_360_VERT} fragmentShader={SKYBOX_360_FRAG} uniforms={uniforms} side={THREE.BackSide} depthWrite={false} />
    </mesh>
  )
}

function DivineAura() {
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uEnergy: { value: 0 } }), [])
  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.elapsedTime
    uniforms.uEnergy.value = THREE.MathUtils.lerp(uniforms.uEnergy.value, audioSynth.getAudioEnergy(), 0.15)
  })
  return (
    <mesh position={[0, 1.2, -4.5]}>
      <planeGeometry args={[11, 11]} />
      <shaderMaterial
        vertexShader={V_SHADER}
        fragmentShader={AURA_FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  )
}

function MarblePillar({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, -1.75, 0]}>
        <boxGeometry args={[1.0, 0.5, 1.0]} />
        <meshStandardMaterial color="#e8dff2" roughness={0.35} metalness={0.12} />
      </mesh>
      <mesh position={[0, 0.75, 0]}>
        <cylinderGeometry args={[0.32, 0.38, 4.5, 14]} />
        <meshStandardMaterial color="#f5effb" roughness={0.28} metalness={0.1} />
      </mesh>
      {[-0.85, 0.7, 2.25].map((y, idx) => (
        <mesh key={idx} position={[0, y, 0]}>
          <torusGeometry args={[0.37, 0.045, 8, 24]} />
          <meshStandardMaterial color="#eab308" metalness={0.85} roughness={0.24} />
        </mesh>
      ))}
      <mesh position={[0, 3.1, 0]}>
        <boxGeometry args={[1.06, 0.4, 1.06]} />
        <meshStandardMaterial color="#e5d7f5" roughness={0.32} metalness={0.14} />
      </mesh>
    </group>
  )
}

function SacredVeenaSculpture() {
  const groupRef = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const e = audioSynth.getAudioEnergy()
    if (groupRef.current) {
      groupRef.current.position.y = -0.78 + Math.sin(t * 1.4) * 0.08
      groupRef.current.rotation.y = Math.sin(t * 0.45) * 0.22
      groupRef.current.scale.setScalar(1 + e * 0.14)
    }
  })
  return (
    <group ref={groupRef} position={[2.6, -0.78, -0.6]} rotation={[0.15, -0.45, 0.35]}>
      {/* Main resonator tumba */}
      <mesh position={[0, -0.5, 0]}>
        <sphereGeometry args={[0.42, 20, 20]} />
        <meshPhysicalMaterial color="#b45309" metalness={0.45} roughness={0.22} clearcoat={0.9} />
      </mesh>
      {/* Golden carved neck (dandi) */}
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.065, 0.085, 1.85, 12]} />
        <meshStandardMaterial color="#f5c842" metalness={0.82} roughness={0.24} />
      </mesh>
      {/* Secondary gourd */}
      <mesh position={[0, 1.1, -0.22]}>
        <sphereGeometry args={[0.22, 16, 16]} />
        <meshStandardMaterial color="#d97706" metalness={0.55} roughness={0.28} />
      </mesh>
      {/* Glowing strings */}
      {[-0.03, 0, 0.03].map((x, idx) => (
        <mesh key={idx} position={[x, 0.45, 0.08]}>
          <cylinderGeometry args={[0.006, 0.006, 1.75, 6]} />
          <meshBasicMaterial color="#fef08a" />
        </mesh>
      ))}
    </group>
  )
}

function SacredDiya({ position, seed = 0, withLight = false }) {
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uSeed: { value: seed } }), [seed])
  const lRef = useRef()
  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.elapsedTime
    if (lRef.current) lRef.current.intensity = 1.6 + Math.sin(clock.elapsedTime * 8.5 + seed) * 0.25
  })
  return (
    <group position={position}>
      <mesh position={[0, 0.07, 0]}>
        <cylinderGeometry args={[0.24, 0.12, 0.13, 16]} />
        <meshStandardMaterial color="#d49b27" metalness={0.82} roughness={0.26} />
      </mesh>
      <mesh position={[0, 0.34, 0]}>
        <planeGeometry args={[0.22, 0.4]} />
        <shaderMaterial
          vertexShader={V_SHADER}
          fragmentShader={DIYA_FRAG}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      {withLight && <pointLight ref={lRef} position={[0, 0.45, 0.1]} color="#ffb347" distance={8} decay={2} />}
    </group>
  )
}

function LotusPetals({ count = 30 }) {
  const ref = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const data = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: (Math.random() - 0.5) * 14,
        y: Math.random() * 7 - 1.5,
        z: (Math.random() - 0.5) * 7 - 1.0,
        speed: 0.2 + Math.random() * 0.3,
        phase: i * 0.65,
        scale: 0.075 + Math.random() * 0.06,
      })),
    [count]
  )
  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = clock.elapsedTime
    const boost = 1 + audioSynth.getAudioEnergy() * 1.8
    for (let i = 0; i < data.length; i++) {
      const p = data[i]
      const y = ((p.y - t * p.speed * boost + 5.5) % 7.5) - 1.8
      const x = p.x + Math.sin(t * 0.8 + p.phase) * 0.5
      dummy.position.set(x, y, p.z)
      dummy.rotation.set(t * 0.7 + p.phase, t * 0.5, Math.cos(t + p.phase))
      dummy.scale.set(p.scale * 1.45, p.scale * 0.75, p.scale)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    }
    ref.current.instanceMatrix.needsUpdate = true
  })
  if (count <= 0) return null
  return (
    <instancedMesh ref={ref} args={[null, null, count]}>
      <circleGeometry args={[1, 6]} />
      <meshStandardMaterial color="#f472b6" emissive="#be185d" emissiveIntensity={0.35} side={THREE.DoubleSide} />
    </instancedMesh>
  )
}

function IncensePlume({ position, seed = 1 }) {
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uSeed: { value: seed } }), [seed])
  useFrame(({ clock }) => { uniforms.uTime.value = clock.elapsedTime })
  return (
    <mesh position={position}>
      <planeGeometry args={[2.2, 5.0]} />
      <shaderMaterial vertexShader={V_SHADER} fragmentShader={SMOKE_FRAG} uniforms={uniforms} transparent depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  )
}

function SaraswatiBackdrop() {
  const tex = useMemo(() => {
    const t = new THREE.TextureLoader().load('/assets/saraswati-sanctuary.jpg')
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [])
  return (
    <mesh position={[0, 1.05, -4.3]}>
      <planeGeometry args={[12.8, 7.2]} />
      <meshStandardMaterial map={tex} emissive="#2b123f" emissiveIntensity={0.2} roughness={0.5} />
    </mesh>
  )
}

function CameraMotion({ mouseRef }) {
  const { camera } = useThree()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const tx = (mouseRef.current.x || 0) * 0.55 + Math.sin(t * 0.24) * 0.12
    const ty = 0.85 + (mouseRef.current.y || 0) * 0.25 + Math.cos(t * 0.18) * 0.05
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, tx, 0.04)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, ty, 0.04)
    camera.lookAt(0, 0.9, -4.3)
  })
  return null
}

const COPY = {
  en: {
    eyebrow: 'MAA SARASWATI SANCTUM · PEARL WHITE · DIVINE GOLD · ROYAL PURPLE',
    title: 'KANIKA MUSIC ACADEMY',
    vision: 'Where Music Meets Divinity — Experience, Learn, Perform and Master Music.',
    sub: 'Founded by Konika Mukherjee (Principal Educator & CEO, Universe Invedors) — AI Singing Guru, Virtual Riyaz Studio, 3D Concert Hall, and Classical Conservatory.',
    ctaRiyaz: 'Open Riyaz & AI Guru',
    ctaBook: 'Book Trial Class',
    ctaFlutter: 'Full Classroom App',
    vr: 'Enter VR Sanctum',
    veena: 'Play Sacred Veena',
    skip: 'Enter Sanctum',
  },
  bn: {
    eyebrow: 'মা সরস্বতী মন্দির · শাস্ত্রীয় সংগীত ও আধুনিক AI রেওয়াজ',
    title: 'কণিকা মিউজিক অ্যাকাডেমি',
    vision: 'যেখানে সংগীতের সাথে দেবত্বের মিলন — অনুভব করুন, শিখুন, পরিবেশন করুন ও দক্ষ হোন।',
    sub: 'কণিকা মুখার্জী (প্রতিষ্ঠাতা অধ্যক্ষা ও সিইও, ইউনিভার্স ইনভেডরস) — AI সিংগিং গুরু, ভার্চুয়াল রেওয়াজ স্টুডিও, 3D কনসার্ট হল ও শাস্ত্রীয় সংগীত শিক্ষাকেন্দ্র।',
    ctaRiyaz: 'AI গুরু ও রেওয়াজ স্টুডিও',
    ctaBook: 'ট্রায়াল ক্লাস বুক করুন',
    ctaFlutter: 'ক্লাসরুম অ্যাপ খুলুন',
    vr: 'VR মন্দির দর্শন',
    veena: 'পবিত্র বীণা সুর',
    skip: 'মন্দিরে প্রবেশ করুন',
  },
  hi: {
    eyebrow: 'माँ सरस्वती गर्भगृह · शास्त्रीय संगीत एवं AI रियाज़ मंच',
    title: 'कनिका म्यूज़िक अकादमी',
    vision: 'जहाँ संगीत और दिव्यता का मिलन होता है — अनुभव करें, सीखें, प्रस्तुत करें और पारंगत बनें।',
    sub: 'कनिका मुखर्जी (संस्थापक आचार्या एवं सीईओ, यूनिवर्स इन्वेडर्स) — AI सिंगिंग गुरु, वर्चुअल रियाज़ स्टूडियो, 3D कॉन्सर्ट हॉल और संगीत अकादमी।',
    ctaRiyaz: 'AI गुरु व रियाज़ स्टूडियो',
    ctaBook: 'ट्रायल क्लास बुक करें',
    ctaFlutter: 'क्लासरूम ऐप खोलें',
    vr: 'VR मंदिर दर्शन',
    veena: 'दिव्य वीणा नाद',
    skip: 'गर्भगृह में प्रवेश करें',
  },
}

export default function SaraswatiSanctum3D({ lang, capabilities, tierKey, onChangeTier, onLaunchFlutter }) {
  const t = COPY[lang] || COPY.en
  const preset = GRAPHICS_TIERS[tierKey] || GRAPHICS_TIERS.balanced
  const [showIntro, setShowIntro] = useState(!capabilities?.reducedMotion)
  const [skybox360, setSkybox360] = useState(true)
  const [vrMsg, setVrMsg] = useState('')
  const ringPillars = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) => {
      const ang = (i / 8) * Math.PI * 2 + Math.PI / 8
      return [Math.cos(ang) * 7.2, 0, Math.sin(ang) * 7.2 - 1.0]
    })
  }, [])
  const mouseRef = useRef({ x: 0, y: 0 })
  const glRef = useRef(null)

  useEffect(() => {
    if (!showIntro) return
    const id = setTimeout(() => setShowIntro(false), 2300)
    return () => clearTimeout(id)
  }, [showIntro])

  const enterVR = async () => {
    if (!navigator.xr) {
      setVrMsg('Interactive 3D Maa Saraswati Sanctum active — connect a WebXR VR headset (Meta Quest) for immersive VR.')
      return
    }
    try {
      const ok = await navigator.xr.isSessionSupported('immersive-vr')
      if (!ok) {
        setVrMsg('WebXR immersive-vr requires a VR headset browser (e.g., Meta Quest Browser).')
        return
      }
      const session = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] })
      glRef.current?.xr?.setSession(session)
      setVrMsg('Immersive VR Temple Session Active')
    } catch {
      setVrMsg('Could not initialize WebXR VR session on this device.')
    }
  }

  return (
    <section
      id="top"
      onMouseMove={(e) => {
        mouseRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2
        mouseRef.current.y = -(e.clientY / window.innerHeight - 0.5) * 2
      }}
      style={{ position: 'relative', minHeight: '94vh', overflow: 'hidden', background: '#12071f', display: 'flex', flexDirection: 'column' }}
    >
      {showIntro && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 120,
            background: 'radial-gradient(circle at 50% 42%, #2e104d 0%, #0d0517 75%)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            padding: 24, textAlign: 'center',
          }}
        >
          <img
            src="/assets/saraswati-sanctuary.jpg"
            alt="Maa Saraswati Sacred Temple"
            style={{ width: 'min(440px, 86vw)', borderRadius: 20, border: '1px solid rgba(245,200,66,0.55)', boxShadow: '0 0 60px rgba(244,114,182,0.35)', marginBottom: 18 }}
          />
          <p style={{ color: '#fde68a', fontFamily: 'Cormorant Garamond, serif', fontSize: '1.35rem', marginBottom: 14 }}>
            ॐ ऐं सरस्वत्यै नमः · {t.vision}
          </p>
          <button
            type="button"
            onClick={() => { audioSynth.playVeenaChime(); setShowIntro(false) }}
            style={{ padding: '10px 24px', borderRadius: 999, border: '1px solid #f5c842', background: 'rgba(245,200,66,0.18)', color: '#fff8e7', fontWeight: 700, cursor: 'pointer' }}
          >
            ✨ {t.skip} →
          </button>
        </div>
      )}

      {/* 3D Canvas or Lite Fallback */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        {preset.enable3D ? (
          <Canvas
            camera={{ position: [0, 0.85, 4.7], fov: 48 }}
            dpr={preset.dpr}
            gl={{ antialias: preset.antialias, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15 }}
            onCreated={({ gl }) => { gl.xr.enabled = true; glRef.current = gl }}
          >
            <color attach="background" args={['#12071f']} />
            <fog attach="fog" args={['#1a0a2e', 9, 38]} />
            <ambientLight intensity={0.55} color="#fde8ff" />
            <directionalLight position={[0, 6, 4]} intensity={1.15} color="#fde68a" />
            <pointLight position={[0, 2.8, -2.2]} intensity={2.4} color="#f5c842" distance={16} decay={2} />
            <Suspense fallback={null}>
              <SaraswatiSkybox360 />
              <Stars radius={30} depth={22} count={preset.particles * 7} factor={2.5} saturation={0.5} fade speed={0.35} />
              <SaraswatiBackdrop />
              <DivineAura />
              {ringPillars.map((pos, idx) => (
                <MarblePillar key={idx} position={pos} />
              ))}
              <SacredVeenaSculpture />
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.02, -0.5]}>
                <circleGeometry args={[18, 48]} />
                <meshPhysicalMaterial color="#1f1133" metalness={0.32} roughness={0.14} clearcoat={0.95} clearcoatRoughness={0.12} />
              </mesh>
              <SacredDiya position={[-2.9, -2.0, 0.5]} seed={0.5} withLight />
              <SacredDiya position={[2.9, -2.0, 0.5]} seed={2.2} withLight />
              <SacredDiya position={[-1.5, -2.0, -1.5]} seed={3.7} />
              <SacredDiya position={[1.5, -2.0, -1.5]} seed={5.1} />
              <SacredDiya position={[0, -2.0, 4.6]} seed={6.4} />
              {preset.smoke >= 1 && <IncensePlume position={[-2.8, 0.25, 0.1]} seed={1.1} />}
              {preset.smoke >= 2 && <IncensePlume position={[2.8, 0.25, 0.1]} seed={2.9} />}
              <LotusPetals count={preset.petals} />
              {preset.particles > 0 && <Sparkles count={preset.particles} scale={[14, 7, 14]} size={2.2} speed={0.35} opacity={0.82} color="#fde68a" />}
              {skybox360 ? (
                <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.55} maxPolarAngle={Math.PI * 0.62} minPolarAngle={Math.PI * 0.28} />
              ) : (
                <CameraMotion mouseRef={mouseRef} />
              )}
            </Suspense>
          </Canvas>
        ) : (
          <div
            style={{
              width: '100%', height: '100%',
              backgroundImage: 'url(/assets/saraswati-sanctuary.jpg)',
              backgroundSize: 'cover', backgroundPosition: 'center 30%', filter: 'brightness(0.7)',
            }}
          />
        )}
      </div>

      <div
        aria-hidden="true"
        style={{
          position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none',
          background: 'linear-gradient(180deg, rgba(18,7,31,0.72) 0%, rgba(18,7,31,0.22) 38%, rgba(18,7,31,0.78) 76%, rgba(18,7,31,0.98) 100%)',
        }}
      />

      {/* Top Controls Bar */}
      <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, padding: '18px 16px 6px' }}>
        <button type="button" className="kma-chip" onClick={() => audioSynth.playVeenaChime()}>
          🪕 {t.veena}
        </button>
        <select aria-label="Graphics Quality" value={tierKey} onChange={(e) => onChangeTier(e.target.value)} className="kma-chip">
          {Object.entries(GRAPHICS_TIERS).map(([k, v]) => (
            <option key={k} value={k} style={{ background: '#1a0a2e', color: '#fff8e7' }}>⚡ {v.label}</option>
          ))}
        </select>
        <button type="button" className={`kma-chip ${skybox360 ? 'active' : ''}`} onClick={() => setSkybox360((v) => !v)}>
          🌐 {skybox360 ? '360° Skybox: Active (Drag)' : '360° Skybox: Fixed'}
        </button>
        <button type="button" className="kma-chip" onClick={enterVR}>
          🥽 {t.vr}
        </button>
        <span className="kma-chip" style={{ opacity: 0.85 }}>
          {capabilities?.webgpu ? 'WebGL2 · WebGPU Ready' : capabilities?.webgl2 ? 'WebGL2 Active' : 'Lite Fallback'}
        </span>
      </div>
      {vrMsg && <p role="status" style={{ position: 'relative', zIndex: 10, textAlign: 'center', fontSize: '0.78rem', color: '#f9a8d4', padding: '0 16px' }}>{vrMsg}</p>}

      {/* Sanctum Hero Overlay */}
      <div
        style={{
          position: 'relative', zIndex: 10, flex: 1,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end',
          textAlign: 'center', padding: 'clamp(150px, 24vh, 260px) 20px 44px',
        }}
      >
        <p style={{ fontSize: '0.74rem', letterSpacing: '0.24em', color: '#f9a8d4', fontWeight: 700, marginBottom: 8 }}>{t.eyebrow}</p>
        <h1 style={{ fontFamily: 'Cormorant Garamond, Georgia, serif', fontSize: 'clamp(2.2rem, 5.5vw, 4.4rem)', fontWeight: 700, lineHeight: 1.08, color: '#fffdf7', textShadow: '0 4px 24px rgba(18,7,31,0.9)', marginBottom: 10 }}>
          {t.title}
        </h1>
        <p style={{ fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic', fontSize: 'clamp(1.15rem, 2.4vw, 1.65rem)', color: '#fde68a', maxWidth: 760, marginBottom: 10, textShadow: '0 2px 16px rgba(0,0,0,0.85)' }}>
          {t.vision}
        </p>
        <p style={{ maxWidth: 720, color: 'rgba(255,248,236,0.86)', fontSize: '0.96rem', marginBottom: 24, lineHeight: 1.65 }}>{t.sub}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
          <a href="#ai-guru" className="kma-btn kma-btn-gold">🎙️ {t.ctaRiyaz}</a>
          <a href="#enrol" className="kma-btn kma-btn-pink">🎼 {t.ctaBook}</a>
          <button type="button" className="kma-btn kma-btn-ghost" onClick={onLaunchFlutter}>🎹 {t.ctaFlutter}</button>
        </div>
      </div>
    </section>
  )
}
