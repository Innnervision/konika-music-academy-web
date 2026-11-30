import { useRef, useMemo, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { audioSynth } from '../utils/audioSynth'

// Full-Viewport Persistent 360-Degree Maa Saraswati Celestial Skybox
// Shines across EVERY section of konikamusic.com with Pearl White, Divine Gold, Lotus Pink & Royal Purple geometry.
const V_360 = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const F_360 = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uEnergy;
  varying vec3 vDir;

  float hash3(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  void main() {
    vec3 d = normalize(vDir);
    float phi = atan(d.z, d.x) + uScroll * 2.2;
    float elev = d.y;

    vec3 royalPurple = vec3(0.08, 0.025, 0.16);
    vec3 lotusPink = vec3(0.32, 0.08, 0.27);
    vec3 pearlGold = vec3(0.36, 0.24, 0.10);

    vec3 col = mix(pearlGold, lotusPink, smoothstep(-0.2, 0.32, elev));
    col = mix(col, royalPurple, smoothstep(0.28, 0.9, elev));

    float lotusPattern = sin(phi * 16.0 + uTime * 0.18) * cos(elev * 12.0 - uTime * 0.12);
    float rings = smoothstep(0.88, 0.985, abs(sin(elev * 16.0 + uTime * 0.14)));
    col += vec3(1.0, 0.86, 0.48) * max(0.0, lotusPattern) * (0.09 + uEnergy * 0.16) * smoothstep(-0.2, 0.78, elev);
    col += vec3(0.98, 0.56, 0.78) * rings * 0.085 * smoothstep(0.1, 0.92, elev);

    vec3 cell = floor(d * 94.0);
    float h = hash3(cell);
    float star = step(0.988, h) * (0.62 + 0.38 * sin(uTime * 2.6 + h * 45.0));
    col += vec3(1.0, 0.96, 0.88) * star;

    gl_FragColor = vec4(col, 1.0);
  }
`

function SaraswatiSphere() {
  const ref = useRef()
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uScroll: { value: 0 }, uEnergy: { value: 0 } }), [])
  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.elapsedTime
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    uniforms.uScroll.value = window.scrollY / maxScroll
    uniforms.uEnergy.value = THREE.MathUtils.lerp(uniforms.uEnergy.value, audioSynth.getAudioEnergy(), 0.15)
    if (ref.current) {
      ref.current.rotation.y = clock.elapsedTime * 0.03 + uniforms.uScroll.value * Math.PI * 1.5
      ref.current.rotation.x = Math.sin(clock.elapsedTime * 0.07) * 0.05
    }
  })
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[30, 42, 28]} />
      <shaderMaterial vertexShader={V_360} fragmentShader={F_360} uniforms={uniforms} side={THREE.BackSide} depthWrite={false} />
    </mesh>
  )
}

export default function PersistentSkybox360({ enabled = true }) {
  if (!enabled) return null
  return (
    <div aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
      <Canvas camera={{ position: [0, 0, 0.1], fov: 62 }} dpr={[1, 1.5]} gl={{ antialias: false, powerPreference: 'high-performance' }}>
        <Suspense fallback={null}>
          <SaraswatiSphere />
        </Suspense>
      </Canvas>
    </div>
  )
}
